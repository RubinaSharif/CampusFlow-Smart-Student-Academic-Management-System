const SUPABASE_URL = "https://fixnrgdjeaabonftauer.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_H5JYZs2PvrvzJkndkgfCRQ_bUzdfqUx";

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
console.log("Supabase connected sucessfully!");