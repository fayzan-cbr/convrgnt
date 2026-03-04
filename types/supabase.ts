import type { createServerSupabaseClient } from "@/lib/supabase/server";

export type SupabaseClient = Awaited<
  ReturnType<typeof createServerSupabaseClient>
>;

