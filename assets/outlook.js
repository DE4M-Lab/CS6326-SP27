// Outlook feed: posts and personal pages, visible to signed-in members of the class only.
(function () {
  var app = window.CS6326, sb = app.sb, WEEKS = 16;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function initials(n) { return (n || "?").split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase(); }

  var gate = $("gate"), feed = $("feed"), list = $("posts"), profileBox = $("profile");
  var state = { type: "all", week: "", by: new URLSearchParams(location.search).get("by") || "", me: null, staff: false };

  if (!app.configured) {
    gate.hidden = false;
    $("gate-text").textContent = "The Outlook feed is not active yet. It opens at the start of the semester.";
    $("gate-link").hidden = true;
    return;
  }

  sb.auth.getSession().then(function (r) {
    var session = r.data.session;
    if (!session) { gate.hidden = false; return; }
    state.me = session.user.id;
    if (state.by === "me") state.by = state.me;
    feed.hidden = false;
    setup();
    render();
  });

  function setup() {
    var weekSel = $("f-week"), form = $("composer");
    for (var w = 1; w <= WEEKS; w++) {
      weekSel.appendChild(new Option("Week " + w, String(w)));
      form.elements.week.appendChild(new Option("Week " + w, String(w)));
    }
    weekSel.addEventListener("change", function () { state.week = weekSel.value; render(); });
    document.querySelectorAll(".chip[data-type]").forEach(function (c) {
      c.addEventListener("click", function () {
        state.type = c.getAttribute("data-type");
        document.querySelectorAll(".chip[data-type]").forEach(function (x) { x.classList.toggle("is-on", x === c); });
        render();
      });
    });
    var paperFields = $("paper-fields"), msg = $("composer-msg");
    $("new-post").addEventListener("click", function () { form.hidden = !form.hidden; if (!form.hidden) form.elements.title.focus(); });
    $("cancel-post").addEventListener("click", function () { form.hidden = true; });
    form.elements.type.addEventListener("change", function () { paperFields.hidden = form.elements.type.value !== "paper"; });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = form.elements, paper = f.type.value === "paper";
      if (!safeUrl(f.url.value.trim())) { msg.textContent = "The link must start with http:// or https://"; return; }
      msg.textContent = "Posting…";
      sb.from("posts").insert({ type: f.type.value, week: Number(f.week.value), title: f.title.value.trim(), url: f.url.value.trim(),
        authors: paper ? f.authors.value.trim() : "", venue: paper ? f.venue.value.trim() : "", body: f.body.value.trim(),
        tags: f.tags.value.split(",").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 6) })
      .then(function (r) {
        if (r.error) { msg.textContent = app.explain(r.error); return; }
        msg.textContent = ""; form.reset(); paperFields.hidden = true; form.hidden = true; render();
      });
    });
    $("sign-out").addEventListener("click", function () { sb.auth.signOut().then(function () { location.href = "signin.html"; }); });
    $("my-page").href = "feed.html?by=me";
  }

  function renderProfile() {
    profileBox.textContent = "";
    $("feed-title").textContent = "Outlook feed";
    $("feed-intro").hidden = !!state.by;
    if (!state.by) return Promise.resolve();
    return sb.from("profiles").select("id, display_name, bio, link").eq("id", state.by).maybeSingle().then(function (r) {
      var p = r.data;
      if (!p) { profileBox.appendChild(el("p", "todo", "This page does not exist.")); return; }
      $("feed-title").textContent = p.display_name;
      var box = el("div", "profile"), info = el("div");
      box.appendChild(el("div", "avatar", initials(p.display_name)));
      info.appendChild(el("p", "", p.bio || (p.id === state.me ? "Add a short bio so classmates know what you are interested in." : "")));
      if (safeUrl(p.link)) { var l = el("a", "", p.link); l.href = p.link; l.target = "_blank"; l.rel = "noopener"; var lp = el("p"); lp.appendChild(l); info.appendChild(lp); }
      var back = el("a", "", "Back to the whole class"); back.href = "feed.html"; info.appendChild(back);
      box.appendChild(info); profileBox.appendChild(box);
      if (p.id === state.me) profileBox.appendChild(editor(p));
    });
  }

  function editor(p) {
    var wrap = el("details", "edit"), sum = el("summary", "", "Edit my page"), form = el("form", "form");
    function field(label, name, value, tag) {
      var lab = el("label", "", label), input = document.createElement(tag || "input");
      input.name = name; input.value = value || ""; lab.appendChild(input); form.appendChild(lab); return input;
    }
    var name = field("Display name", "name", p.display_name); name.required = true; name.maxLength = 80;
    var bio = field("Bio", "bio", p.bio, "textarea"); bio.maxLength = 600;
    var link = field("Link (your website or portfolio)", "link", p.link); link.type = "url"; link.placeholder = "https://";
    var actions = el("div", "form__actions"), save = el("button", "btn", "Save"), msg = el("span", "form__msg");
    save.type = "submit"; actions.appendChild(save); actions.appendChild(msg); form.appendChild(actions);
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (link.value.trim() && !safeUrl(link.value.trim())) { msg.textContent = "The link must start with http:// or https://"; return; }
      msg.textContent = "Saving…";
      sb.from("profiles").update({ display_name: name.value.trim(), bio: bio.value.trim(), link: link.value.trim(), updated_at: new Date().toISOString() })
        .eq("id", state.me).then(function (r) { if (r.error) msg.textContent = app.explain(r.error); else render(); });
    });
    wrap.appendChild(sum); wrap.appendChild(form); return wrap;
  }

  function render() {
    renderProfile();
    var q = sb.from("posts").select("id, author, type, week, title, url, authors, venue, body, tags, created_at, profiles(display_name)").order("created_at", { ascending: false }).limit(300);
    if (state.type !== "all") q = q.eq("type", state.type);
    if (state.week) q = q.eq("week", Number(state.week));
    if (state.by) q = q.eq("author", state.by);
    q.then(function (r) {
      list.textContent = "";
      if (r.error) { list.appendChild(el("p", "todo", app.explain(r.error))); return; }
      if (!r.data.length) { list.appendChild(el("p", "todo", "No posts here yet.")); return; }
      r.data.forEach(function (p) {
        var card = el("article", "post"), meta = el("div", "post__meta");
        meta.appendChild(el("span", "post__type post__type--" + p.type, p.type === "paper" ? "Paper" : "Find"));
        meta.appendChild(el("span", "", "Week " + p.week));
        var who = el("a", "post__author", (p.profiles && p.profiles.display_name) || "Unknown"); who.href = "feed.html?by=" + encodeURIComponent(p.author);
        meta.appendChild(who);
        meta.appendChild(el("span", "", new Date(p.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })));
        if (p.author === state.me) {
          var del = el("button", "post__del", "Delete"); del.type = "button";
          del.addEventListener("click", function () {
            if (!confirm("Delete this post?")) return;
            sb.from("posts").delete().eq("id", p.id).then(function (d) { if (d.error) alert(app.explain(d.error)); else render(); });
          });
          meta.appendChild(del);
        }
        card.appendChild(meta);
        var h = el("h3"), url = safeUrl(p.url);
        if (url) { var a = el("a", "", p.title); a.href = url; a.target = "_blank"; a.rel = "noopener"; h.appendChild(a); } else h.textContent = p.title;
        card.appendChild(h);
        if (p.type === "paper" && (p.authors || p.venue)) card.appendChild(el("p", "post__cite", [p.authors, p.venue].filter(Boolean).join(" · ")));
        card.appendChild(el("p", "post__body", p.body));
        if (p.tags && p.tags.length) { var t = el("div", "post__tags"); p.tags.forEach(function (x) { t.appendChild(el("span", "", x)); }); card.appendChild(t); }
        list.appendChild(card);
      });
    });
  }
})();
