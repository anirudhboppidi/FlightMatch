import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zlydskyqkzhrzdghtewr.supabase.co';
const supabaseAnonKey = 'sb_publishable_mj69f9kn1dvBSlKEv_pOfA_pFbVSU-G';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
