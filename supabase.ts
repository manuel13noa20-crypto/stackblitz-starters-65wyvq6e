import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gzvshlvwpmmtjnryblet.supabase.co';

const supabaseKey = 'sb_publishable_EARmTGaoNX2pT6tSuAxkFw_M_1TpU3J';

export const supabase = createClient(supabaseUrl, supabaseKey);
