import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// IMPORTANT: This file is SERVER-ONLY.
// Never import this file from client components.
// This client bypasses Row Level Security — only use when you've already
// validated access via other means (e.g., password check for public pages).

export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
