import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const memoryTable = import.meta.env.VITE_SUPABASE_MEMORY_TABLE || 'memories';
export const imageBucket = import.meta.env.VITE_SUPABASE_IMAGE_BUCKET || 'memory-images';

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = hasSupabaseConfig
  ? createClient(supabaseUrl, supabaseAnonKey, {
      realtime: {
        params: {
          eventsPerSecond: 4,
        },
      },
    })
  : null;
