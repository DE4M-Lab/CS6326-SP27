// Sign in and registration.
(function () {
  var app = window.CS6326, sb = app.sb;
  var notice = document.getElementById("auth-notice"), panels = document.getElementById("auth-panels");
  if (!app.configured) { notice.hidden = false; panels.hidden = true; return; }

  function show(which) {
    document.querySelectorAll("[data-tab]").forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-tab") === which); });
    document.getElementById("signin-form").hidden = which !== "signin";
    document.getElementById("register-form").hidden = which !== "register";
  }
  document.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-tab")); }); });

  sb.auth.getSession().then(function (r) { if (r.data.session) location.replace("feed.html"); });

  function wire(id, run) {
    var form = document.getElementById(id), msg = form.querySelector(".form__msg"), btn = form.querySelector("button[type=submit]");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      msg.textContent = "Working…"; btn.disabled = true;
      run(form.elements).then(function (r) {
        btn.disabled = false;
        if (r.error) { msg.textContent = app.explain(r.error); return; }
        if (!r.data.session) { msg.textContent = "Account created. Check your email to confirm it, then sign in."; return; }
        location.href = "feed.html";
      });
    });
  }
  wire("signin-form", function (f) {
    return sb.auth.signInWithPassword({ email: f.email.value.trim().toLowerCase(), password: f.password.value });
  });
  wire("register-form", function (f) {
    return sb.auth.signUp({ email: f.email.value.trim().toLowerCase(), password: f.password.value,
      options: { data: { display_name: f.name.value.trim(), join_code: f.code.value.trim() } } });
  });
})();
