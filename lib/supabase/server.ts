import { cookies } from "next/headers";
import { createServerClient } from "@supabase/auth-helpers-nextjs";

export const createServerSupabaseClient = async () => {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    {
      cookies: {
        getAll() {
          const all = cookieStore.getAll();
          return all.map((cookie) => ({
            name: cookie.name,
            value: cookie.value,
          }));
        },
      },
    },
  );
};


