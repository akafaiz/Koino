import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create a mock client for build time when env vars are not available
function createMockClient(): SupabaseClient {
  return createClient(
    "https://mock.supabase.co",
    "mock-anon-key",
    {
      auth: { persistSession: false },
      global: { fetch: () => Promise.resolve(new Response(null, { status: 400 })) },
    }
  );
}

export const supabase: SupabaseClient = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockClient();