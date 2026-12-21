// Reading feed: roundtable bids, comments, discussion questions, additional papers and notes.
// Visible to signed-in members of the class only (enforced by the database, see backend/schema-reading.sql).
(function () {
  var app = window.CS6326, sb = app.sb;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }

  var TOPICS = { r1: "R1 · Electronics & Fabrication", r2: "R2 · AI" };
  var KINDS = { comment: "Comment", question: "Question", paper: "Paper", notes: "Notes" };
  // The seed papers, in the same order as readings.html (oldest first within each topic).
  var SEEDS = {
    r1: ["RevoMaker (2015)", "CurveBoards (2020)", "MorphingCircuit (2020)", "VirtualWire (2021)", "ModElec (2022)"],
    r2: ["Assembly-aware Design of Printable Electromechanical Devices (2018)", "ProtoDreamer (2024)", "A11yShape (2025)",
         "Not Seeing the Whole Picture (2026)", "Treellis (2026)"]
  };
  var BODY_LABEL = {
    comment: "Comment",
    question: "Discussion question",
    paper: "Short introduction: what the paper does and how it extends the topic",
    notes: "Roundtable notes: new insights or opinions, a summary of the discussion, and what was learned"
  };

  var gate = $("gate"), feed = $("feed"), list = $("posts");
  var state = { kind: "all", topic: "", me: null };

  if (!app.configured) {
    gate.hidden = false;
    $("gate-text").textContent = "The reading feed is not active yet. It opens at the start of the semester.";
    $("gate-link").hidden = true;
    return;
  }

  sb.auth.getSession().then(function (r) {
    var session = r.data.session;
    if (!session) { gate.hidden = false; return; }
    state.me = session.user.id;
    feed.hidden = false;
    setup();
    loadBids();
    render();
  });

  function setup() {
    var form = $("composer"), f = form.elements, msg = $("composer-msg");

    function fillSeeds() {
      f.seed.textContent = "";
      SEEDS[f.topic.value].forEach(function (name, i) { f.seed.appendChild(new Option((i + 1) + ". " + name, String(i + 1))); });
    }
    function syncForm() {
      var kind = f.kind.value, paper = kind === "paper";
      $("seed-row").hidden = paper || kind === "notes";
      $("title-row").hidden = !paper; $("url-row").hidden = !paper; $("paper-fields").hidden = !paper;
      f.title.required = paper; f.url.required = paper;
      $("body-label").textContent = BODY_LABEL[kind];
    }
    fillSeeds(); syncForm();
    f.topic.addEventListener("change", fillSeeds);
    f.kind.addEventListener("change", syncForm);

    $("new-post").addEventListener("click", function () { form.hidden = !form.hidden; if (!form.hidden) f.body.focus(); });
    $("cancel-post").addEventListener("click", function () { form.hidden = true; });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var kind = f.kind.value, paper = kind === "paper", seeded = kind === "comment" || kind === "question";
      if (paper && !safeUrl(f.url.value.trim())) { msg.textContent = "The link must start with http:// or https://"; return; }
      msg.textContent = "Posting…";
      sb.from("reading_posts").insert({
        kind: kind, topic: f.topic.value, seed: seeded ? Number(f.seed.value) : null,
        title: paper ? f.title.value.trim() : "", url: paper ? f.url.value.trim() : "",
        authors: paper ? f.authors.value.trim() : "", venue: paper ? f.venue.value.trim() : "",
        body: f.body.value.trim()
      }).then(function (r) {
        if (r.error) { msg.textContent = app.explain(r.error); return; }
        msg.textContent = ""; form.reset(); fillSeeds(); syncForm(); form.hidden = true; render();
      });
    });

    var topicSel = $("f-topic");
    topicSel.addEventListener("change", function () { state.topic = topicSel.value; render(); });
    document.querySelectorAll(".chip[data-kind]").forEach(function (c) {
      c.addEventListener("click", function () {
        state.kind = c.getAttribute("data-kind");
        document.querySelectorAll(".chip[data-kind]").forEach(function (x) { x.classList.toggle("is-on", x === c); });
        render();
      });
    });
    $("sign-out").addEventListener("click", function () { sb.auth.signOut().then(function () { location.href = "signin.html"; }); });

    // Roundtable bid: one per student. Saving replaces the earlier bid; "No bid yet" withdraws it.
    $("bid-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var topic = $("bid-topic").value, bmsg = $("bid-msg");
      bmsg.textContent = "Saving…";
      sb.from("reading_posts").delete().eq("kind", "bid").eq("author", state.me).then(function (d) {
        if (d.error) { bmsg.textContent = app.explain(d.error); return; }
        if (!topic) { bmsg.textContent = "Bid withdrawn."; loadBids(); return; }
        sb.from("reading_posts").insert({ kind: "bid", topic: topic }).then(function (r) {
          bmsg.textContent = r.error ? app.explain(r.error) : "Bid saved.";
          loadBids();
        });
      });
    });
  }

  function loadBids() {
    sb.from("reading_posts").select("author, topic, profiles(display_name)").eq("kind", "bid").order("created_at").then(function (r) {
      var box = $("panelists"); box.textContent = "";
      if (r.error) { box.appendChild(el("p", "todo", app.explain(r.error))); return; }
      var mine = "";
      ["r1", "r2"].forEach(function (t) {
        var names = r.data.filter(function (b) { return b.topic === t; }).map(function (b) {
          if (b.author === state.me) mine = t;
          return (b.profiles && b.profiles.display_name) || "Unknown";
        });
        var p = el("p"), strong = el("strong", "", (t === "r1" ? "Roundtable 1 panelists (" : "Roundtable 2 panelists (") + names.length + "): ");
        p.appendChild(strong);
        p.appendChild(document.createTextNode(names.length ? names.join(", ") : "none yet"));
        box.appendChild(p);
      });
      $("bid-topic").value = mine;
    });
  }

  function render() {
    var q = sb.from("reading_posts")
      .select("id, author, kind, topic, seed, title, url, authors, venue, body, created_at, profiles(display_name)")
      .neq("kind", "bid").order("created_at", { ascending: false }).limit(300);
    if (state.kind !== "all") q = q.eq("kind", state.kind);
    if (state.topic) q = q.eq("topic", state.topic);
    q.then(function (r) {
      list.textContent = "";
      if (r.error) { list.appendChild(el("p", "todo", app.explain(r.error))); return; }
      if (!r.data.length) { list.appendChild(el("p", "todo", "No posts here yet.")); return; }
      r.data.forEach(function (p) {
        var card = el("article", "post"), meta = el("div", "post__meta");
        meta.appendChild(el("span", "post__type post__type--" + (p.kind === "paper" ? "paper" : "find"), KINDS[p.kind] || p.kind));
        meta.appendChild(el("span", "", TOPICS[p.topic] || p.topic));
        var who = el("a", "post__author", (p.profiles && p.profiles.display_name) || "Unknown"); who.href = "feed.html?by=" + encodeURIComponent(p.author);
        meta.appendChild(who);
        meta.appendChild(el("span", "", new Date(p.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })));
        if (p.author === state.me) {
          var del = el("button", "post__del", "Delete"); del.type = "button";
          del.addEventListener("click", function () {
            if (!confirm("Delete this post?")) return;
            sb.from("reading_posts").delete().eq("id", p.id).then(function (d) { if (d.error) alert(app.explain(d.error)); else render(); });
          });
          meta.appendChild(del);
        }
        card.appendChild(meta);

        var h = el("h3");
        if (p.kind === "paper") {
          var url = safeUrl(p.url);
          if (url) { var a = el("a", "", p.title); a.href = url; a.target = "_blank"; a.rel = "noopener"; h.appendChild(a); } else h.textContent = p.title;
        } else if (p.seed && SEEDS[p.topic] && SEEDS[p.topic][p.seed - 1]) {
          h.textContent = "On " + SEEDS[p.topic][p.seed - 1];
        } else {
          h.textContent = "Roundtable notes · " + (TOPICS[p.topic] || "");
        }
        card.appendChild(h);
        if (p.kind === "paper" && (p.authors || p.venue)) card.appendChild(el("p", "post__cite", [p.authors, p.venue].filter(Boolean).join(" · ")));
        card.appendChild(el("p", "post__body", p.body));
        list.appendChild(card);
      });
    });
  }
})();
