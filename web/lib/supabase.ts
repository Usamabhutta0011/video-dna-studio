import { createClient } from "@supabase/supabase-js";

// Browser-safe client. URL + anon key come from Vercel env vars.
// Never put service-role keys or AI provider keys in frontend code.
export function supabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) throw new Error("Supabase env vars are not set");
  return createClient(url, anon);
}
