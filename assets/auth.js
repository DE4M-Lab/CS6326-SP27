// Shared backend client. Loaded after config.js and vendor/supabase.js.
(function () {
  var cfg = window.CS6326_CONFIG || {};
  var ok = !!(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase);
  window.CS6326 = {
    configured: ok,
    sb: ok ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null,
    // Turns database and auth errors into a sentence a student can act on.
    explain: function (err) {
      var m = (err && err.message) || "Something went wrong.";
      if (/Invalid login credentials/i.test(m)) return "The email or password is not correct.";
      if (/already registered/i.test(m)) return "This email already has an account. Use Sign in instead.";
      if (/Database error saving new user/i.test(m)) return "Registration was refused. Check that you used your roster email and the class code from Canvas.";
      if (/at least \d+ characters/i.test(m)) return m;
      return m;
    }
  };
})();
