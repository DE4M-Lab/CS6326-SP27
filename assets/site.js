// CS 6326 course site: sidebar navigation, search, and "this week" on the schedule.
// To add a page: add it to NAV below (and to INDEX if it should be searchable).
(function () {
  var NAV = [
    { label: "Course" },
    { title: "Home", href: "index.html" },
    { title: "Schedule", href: "schedule.html" },
    { title: "Syllabus", href: "syllabus.html", children: [
      ["Course information", "#info"], ["Makerspace", "#makerspace"], ["Grading", "#grading"], ["Course policies", "#policies"],
      ["Late work", "#late"], ["University policies", "#university"]] },
    { label: "Modules" },
    { title: "Outlook", href: "outlook.html" },
    { title: "Outlook feed", href: "feed.html" },
    { title: "Lectures", href: "lectures.html" },
    { title: "Guest lectures", href: "guests.html" },
    { title: "Project", href: "project.html", children: [
      ["P1: Topic Selection & Pitch", "#p1"], ["P2: Literature Review", "#p2"], ["P3: Interaction & Function Defining", "#p3"],
      ["P4: Tinkering & Fabrication", "#p4"], ["P5: User Evaluation", "#p5"], ["P6: Paper Manuscript", "#p6"], ["P7: Final Showcase", "#p7"]] },
    { title: "Activities", href: "activities.html", children: [
      ["A1: Circuit Prototyping", "#a1"], ["A2: 3D Printing + Laser Cutting", "#a2"]] },
    { title: "Readings", href: "readings.html", children: [
      ["R1: Prototyping with Electronics & Fabrication", "#r1"], ["R2: Prototyping with AI", "#r2"]] },
    { label: "More" },
    { title: "Resources", href: "resources.html" }
  ];
  // Extra search entries: [title, where, href, keywords]
  var INDEX = [
    ["Grading scale", "Syllabus", "syllabus.html#grading", "grades letter percent credit distribution"],
    ["Class attendance", "Syllabus", "syllabus.html#attendance", "absence absent proof medical"],
    ["Regrades", "Syllabus", "syllabus.html#regrade", "regrade request ta"],
    ["Academic integrity", "Syllabus", "syllabus.html#university", "plagiarism turnitin cheating"],
    ["Textbook", "Resources", "resources.html#textbook", "book hornbaek kristensson oulasvirta reading"],
    ["Hardware and materials", "Resources", "resources.html#kit", "arduino kit 3d printing pcb cost buy"],
    ["Teaching team", "Home", "index.html#staff", "instructor liang he ta office hours student hours email"],
    ["Guest: Dr. Zeyu Yan", "Guest lectures", "guests.html", "georgia tech fabrication circuit"],
    ["Guest: Dr. Tingyu Cheng", "Guest lectures", "guests.html", "notre dame material fabrication"],
    ["Guest: Dr. Yiyue Luo", "Guest lectures", "guests.html", "washington wearable"],
    ["Guest: Dr. Te-Yen Wu", "Guest lectures", "guests.html", "florida state sensing"],
    ["Agentic making", "Lectures", "lectures.html#u4", "ai agents"],
    ["User evaluation", "Lectures", "lectures.html#u5", "study evaluation"],
    ["Circuit prototyping", "Lectures", "lectures.html#u2", "arduino pcb kicad electronics"],
    ["Digital fabrication", "Lectures", "lectures.html#u3", "3d printing laser cutting"],
    ["Makerspace", "Syllabus", "syllabus.html#makerspace", "ecsw 1.160 project workshop comet card access equipment"]
  ];

  var page = document.body.getAttribute("data-page") + ".html";
  var nav = document.getElementById("nav");
  var ul = document.createElement("ul");
  var entries = [];
  NAV.forEach(function (item) {
    var li = document.createElement("li");
    if (item.label) { li.className = "nav__label"; li.textContent = item.label; ul.appendChild(li); return; }
    var a = document.createElement("a");
    a.href = item.href; a.textContent = item.title;
    entries.push([item.title, "", item.href, ""]);
    if (item.href === page) { a.className = "is-active"; a.setAttribute("aria-current", "page"); li.className = "is-open"; }
    li.appendChild(a);
    if (item.children) {
      var sub = document.createElement("ul");
      item.children.forEach(function (c) {
        var sli = document.createElement("li"), sa = document.createElement("a");
        sa.href = item.href + c[1]; sa.textContent = c[0];
        sli.appendChild(sa); sub.appendChild(sli);
        entries.push([c[0], item.title, item.href + c[1], ""]);
      });
      li.appendChild(sub);
    }
    ul.appendChild(li);
  });
  nav.appendChild(ul);
  entries = entries.concat(INDEX);

  // Theme switch (remembers the choice in this browser)
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var root = document.documentElement, cur = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    var next = cur === "dark" ? "light" : "dark";
    if (next === "light") root.setAttribute("data-theme", "light"); else root.removeAttribute("data-theme");
    try { localStorage.setItem("cs6326-theme", next); } catch (e) {}
  });

  // Top-right button: "My page" when this browser holds a session, otherwise "Sign in"
  try {
    var signedIn = Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k); });
    var authBtn = document.querySelector('.topbar__actions a.btn');
    if (signedIn && authBtn) { authBtn.textContent = "My page"; authBtn.href = "feed.html?by=me"; }
  } catch (e) {}

  // Mobile menu
  var sidebar = document.getElementById("sidebar"), toggle = document.getElementById("menu-toggle");
  toggle.addEventListener("click", function () {
    toggle.setAttribute("aria-expanded", String(sidebar.classList.toggle("is-open")));
  });

  // Search
  var input = document.getElementById("search"), box = document.getElementById("search-results"), sel = -1;
  function render() {
    var q = input.value.trim().toLowerCase();
    box.textContent = ""; sel = -1;
    if (!q) { box.hidden = true; return; }
    var words = q.split(/\s+/);
    var hits = entries.filter(function (e) {
      var hay = (e[0] + " " + e[1] + " " + e[3]).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    }).slice(0, 8);
    if (!hits.length) { var n = document.createElement("li"); n.className = "none"; n.textContent = "No results"; box.appendChild(n); }
    hits.forEach(function (e) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = e[2]; a.textContent = e[0];
      if (e[1]) { var s = document.createElement("small"); s.textContent = e[1]; a.appendChild(s); }
      li.appendChild(a); box.appendChild(li);
    });
    box.hidden = false;
  }
  input.addEventListener("input", render);
  input.addEventListener("keydown", function (ev) {
    var links = box.querySelectorAll("a");
    if (ev.key === "Escape") { input.value = ""; render(); return; }
    if (!links.length) return;
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      sel = (sel + (ev.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
      links.forEach(function (l, i) { l.classList.toggle("is-sel", i === sel); });
    } else if (ev.key === "Enter") { (links[sel < 0 ? 0 : sel]).click(); }
  });
  document.addEventListener("click", function (ev) { if (!ev.target.closest(".search")) box.hidden = true; });

  // Schedule: mark the current week (each row starts on its first class date)
  var rows = [].slice.call(document.querySelectorAll("#schedule tbody tr[data-start]"));
  if (rows.length) {
    var now = new Date(), current = null;
    rows.forEach(function (r, i) {
      var start = new Date(r.getAttribute("data-start") + "T00:00:00");
      start.setDate(start.getDate() - ((start.getDay() + 6) % 7)); // back to Monday
      var end = new Date(start); end.setDate(end.getDate() + 7);
      if (now >= start && now < end) current = r;
    });
    if (current) current.classList.add("is-current");
  }
})();
