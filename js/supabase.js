
const SUPABASE_URL = "https://mutcurwnmpuiplvmkdqk.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_VuPMB7e4YKPwWbPtg0DE1g_Ut755_vc";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

window.supabaseClient = supabaseClient;
