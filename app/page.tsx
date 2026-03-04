import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { WEB_ROUTES } from "@/constants/routes";

export default async function Home() {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect(WEB_ROUTES.GAME);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow">
        <h1 className="mb-4 text-2xl font-semibold text-zinc-900">
          Startup Simulation
        </h1>
        <p className="mb-6 text-sm text-zinc-600">
          Sign in to continue your company, or create a new account to start a
          fresh simulation.
        </p>
        <div className="space-y-3">
          <a
            href={WEB_ROUTES.AUTH_SIGN_IN}
            className="flex w-full items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Sign in
          </a>
          <a
            href={WEB_ROUTES.AUTH_SIGN_UP}
            className="flex w-full items-center justify-center rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 hover:border-zinc-400 hover:bg-zinc-50"
          >
            Create account
          </a>
        </div>
      </div>
    </div>
  );
}
