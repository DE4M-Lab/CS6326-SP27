// Backend connection for sign-in and the Outlook feed (Supabase).
// Both values are meant to be public: the anon key only allows what the database's
// row-level security rules allow. Never put the service_role key in this file.
window.CS6326_CONFIG = {
  supabaseUrl: "https://womiejapxuzgazgbvlmj.supabase.co",      // e.g. "https://abcdefghijkl.supabase.co"
  supabaseAnonKey: "sb_publishable_ANCsYNpEnMr2HtiuT9VW4g_oXElv0LY"   // the "anon" / "publishable" key from Project Settings > API
};
