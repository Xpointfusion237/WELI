import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = "https://rslzbssccbwuhfttosoi.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_aGQX_nZ8KdV0R524GEFIJQ_JSLeUfP4";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
