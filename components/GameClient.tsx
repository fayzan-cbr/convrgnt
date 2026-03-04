"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { GameState, TurnMetrics } from "@/lib/simulation";
import type { TurnSummary } from "@/types/game";
import DecisionPanel, { type DecisionInput } from "@/components/DecisionPanel";
import Dashboard from "@/components/Dashboard";
import OfficeView from "@/components/OfficeView";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { API_ROUTES, WEB_ROUTES } from "@/constants/routes";

type Props = {
  initialGame: GameState;
  initialRecentTurns: TurnSummary[];
  initialCumulativeProfit: number;
};

export default function GameClient({
  initialGame,
  initialRecentTurns,
  initialCumulativeProfit,
}: Props) {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();

  const [game, setGame] = useState<GameState>(initialGame);
  const [recentTurns, setRecentTurns] =
    useState<TurnSummary[]>(initialRecentTurns);
  const [metrics, setMetrics] = useState<TurnMetrics | null>(null);
  const [cumulativeProfit, setCumulativeProfit] = useState(
    initialCumulativeProfit,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace(WEB_ROUTES.HOME);
  };

  const handleAdvance = async (input: DecisionInput) => {
    if (game.status !== "active") return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(API_ROUTES.ADVANCE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        setError("Unable to advance the quarter. Please try again.");
        return;
      }

      const data = await response.json();

      setGame(data.game);
      setMetrics(data.metrics);
      setRecentTurns(data.recentTurns);
      setCumulativeProfit(data.cumulativeProfit);
    } catch {
      setError("Unable to advance the quarter. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <header className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-zinc-900">
            Your startup this quarter
          </h1>
          <p className="text-sm text-zinc-600">
            Y{game.year} Q{game.quarter} | {game.engineers} engineers,{" "}
            {game.salesStaff} sales | Cash: $
            {game.cash.toLocaleString("en-US", {
              maximumFractionDigits: 0,
            })}
          </p>
          {game.status !== "active" && (
            <p className="text-sm font-medium text-zinc-900">
              {game.status === "won"
                ? "You reached year 10 with positive cash. Congratulations!"
                : "Cash reached zero. The company has gone bankrupt."}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-md cursor-pointer border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          Log out
        </button>
      </header>

      <section className="grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)]">
        <DecisionPanel
          game={game}
          disabled={submitting || game.status !== "active"}
          onSubmit={handleAdvance}
        />

        <Dashboard
          game={game}
          metrics={metrics}
          recentTurns={recentTurns}
          cumulativeProfit={cumulativeProfit}
        />
      </section>

      <OfficeView recentTurns={recentTurns} />

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
