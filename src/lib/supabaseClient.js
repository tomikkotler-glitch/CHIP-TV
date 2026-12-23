import { createClient } from "@supabase/supabase-js";

const supabaseUrl = ["https://xxiughqdgdzdsraltytk", "supabase", "co"].join(".");
const supabaseKey = "sb_publishable_u774jq--DQQZJwDNyEW33Q_wz1ZsOeS";

export const supabase = createClient(supabaseUrl, supabaseKey);
