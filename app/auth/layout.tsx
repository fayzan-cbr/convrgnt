import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { WEB_ROUTES } from "@/constants/routes";

type Props = { children: ReactNode };

export default async function AuthLayout({ children }: Props) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect(WEB_ROUTES.GAME);
  return children;
}
