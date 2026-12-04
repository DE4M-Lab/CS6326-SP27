// Outlook feed prototype. Sample posts plus posts saved in this browser only.
// When the backend exists, replace loadPosts() and savePost() with calls to it.
(function () {
  var WEEKS = 16, KEY = "cs6326-demo-posts";
  var PEOPLE = {
    "sample-a": { name: "Sample Student A", bio: "Sample profile. Interested in interactive installations and tangible interfaces.", link: "" },
    "sample-b": { name: "Sample Student B", bio: "Sample profile. Interested in wearables and on-body sensing.", link: "" },
    "you": { name: "You (demo)", bio: "Posts you add in this prototype. They are saved only in this browser.", link: "" }
  };
  var SAMPLES = [
    { by: "sample-a", type: "find", week: 2, title: "Rain Room by Random International", url: "https://www.random-international.com/rain-room-2012",
      body: "Sample post. A room of falling water that stops wherever it senses a person. A good example of an installation where the sensing is invisible and the interaction is the whole experience.", tags: ["installation", "sensing"] },
    { by: "sample-a", type: "paper", week: 2, title: "Tangible Bits: Towards Seamless Interfaces between People, Bits and Atoms", url: "https://doi.org/10.1145/258549.258715",
      authors: "Hiroshi Ishii, Brygg Ullmer", venue: "CHI 1997", body: "Sample post. The paper that framed tangible user interfaces: coupling digital information to everyday physical objects and surfaces.", tags: ["tangible", "classic"] },
    { by: "sample-b", type: "paper", week: 3, title: "Skinput: Appropriating the Body as an Input Surface", url: "https://doi.org/10.1145/1753326.1753394",
      authors: "Chris Harrison, Desney Tan, Dan Morris", venue: "CHI 2010", body: "Sample post. Uses bio-acoustic sensing on the arm to locate finger taps, turning skin into a touch surface.", tags: ["wearable", "sensing"] },
    { by: "sample-b", type: "find", week: 3, title: "teamLab", url: "https://www.teamlab.art/",
      body: "Sample post. Large-scale interactive digital art spaces where projections respond to visitors as they move through the rooms.", tags: ["exhibition", "art"] }
  ];

  function loadPosts() {
    var mine = [];
    try { mine = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
    return mine.concat(SAMPLES);
  }
  function savePost(p) {
    var mine = [];
    try { mine = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
    mine.unshift(p);
    try { localStorage.setItem(KEY, JSON.stringify(mine)); return true; } catch (e) { return false; }
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : ""; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var state = { type: "all", week: "", by: new URLSearchParams(location.search).get("by") || "" };
  var list = document.getElementById("posts"), profile = document.getElementById("profile");

  function render() {
    var posts = loadPosts().filter(function (p) {
      return (state.type === "all" || p.type === state.type) && (!state.week || String(p.week) === state.week) && (!state.by || p.by === state.by);
    }).sort(function (a, b) { return b.week - a.week; });
    profile.textContent = "";
    var person = PEOPLE[state.by];
    document.getElementById("feed-title").textContent = person ? person.name : "Outlook feed";
    document.getElementById("feed-intro").hidden = !!person;
    if (person) {
      var box = el("div", "profile"), av = el("div", "avatar", person.name.replace(/[^A-Z]/g, "").slice(0, 2)), info = el("div");
      info.appendChild(el("p", "", person.bio));
      var back = el("a", "", "Back to the whole class"); back.href = "feed.html"; info.appendChild(back);
      box.appendChild(av); box.appendChild(info); profile.appendChild(box);
    }
    list.textContent = "";
    if (!posts.length) list.appendChild(el("p", "todo", "No posts match these filters."));
    posts.forEach(function (p) {
      var card = el("article", "post"), meta = el("div", "post__meta");
      meta.appendChild(el("span", "post__type post__type--" + p.type, p.type === "paper" ? "Paper" : "Find"));
      meta.appendChild(el("span", "", "Week " + p.week));
      var who = el("a", "post__author", (PEOPLE[p.by] || { name: p.by }).name); who.href = "feed.html?by=" + encodeURIComponent(p.by);
      meta.appendChild(who);
      card.appendChild(meta);
      var h = el("h3"), url = safeUrl(p.url);
      if (url) { var a = el("a", "", p.title); a.href = url; a.target = "_blank"; a.rel = "noopener"; h.appendChild(a); } else h.textContent = p.title;
      card.appendChild(h);
      if (p.type === "paper" && (p.authors || p.venue)) card.appendChild(el("p", "post__cite", [p.authors, p.venue].filter(Boolean).join(" · ")));
      card.appendChild(el("p", "post__body", p.body));
      if (p.tags && p.tags.length) { var t = el("div", "post__tags"); p.tags.forEach(function (x) { t.appendChild(el("span", "", x)); }); card.appendChild(t); }
      list.appendChild(card);
    });
  }

  // Filters
  var weekSel = document.getElementById("f-week"), form = document.getElementById("composer");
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

  // Composer
  var paperFields = document.getElementById("paper-fields"), msg = document.getElementById("composer-msg");
  document.getElementById("new-post").addEventListener("click", function () { form.hidden = !form.hidden; if (!form.hidden) form.elements.title.focus(); });
  document.getElementById("cancel-post").addEventListener("click", function () { form.hidden = true; });
  form.elements.type.addEventListener("change", function () { paperFields.hidden = form.elements.type.value !== "paper"; });
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var f = form.elements;
    if (!safeUrl(f.url.value.trim())) { msg.textContent = "The link must start with http:// or https://"; return; }
    var ok = savePost({ by: "you", type: f.type.value, week: Number(f.week.value), title: f.title.value.trim(), url: f.url.value.trim(),
      authors: f.authors.value.trim(), venue: f.venue.value.trim(), body: f.body.value.trim(),
      tags: f.tags.value.split(",").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 6) });
    msg.textContent = ok ? "" : "Could not save in this browser.";
    if (ok) { form.reset(); paperFields.hidden = true; form.hidden = true; render(); }
  });

  render();
})();
