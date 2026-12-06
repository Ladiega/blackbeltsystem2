import { createClient } from "@supabase/supabase-js";

import { publicEnv } from "@/libs/env";

export const supabase = createClient(
  publicEnv.supabaseUrl,
  publicEnv.supabaseAnonKey,
);
