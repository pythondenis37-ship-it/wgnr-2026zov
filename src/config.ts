import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://ixtcskbkjlgvkwjeirvj.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_TBqFhqv_DNbsF5xVhM4wJg_Hk7SntPQ';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
