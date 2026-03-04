import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  createInitialState,
  type GameState,
  type GameStatus,
} from "@/lib/simulation";
import GameClient from "@/components/GameClient";
import { WEB_ROUTES } from "@/constants/routes";
import type { GameRow, TurnSummary } from "@/types/game";

const mapRowToGameState = (row: GameRow): GameState => ({
  year: row.current_year,
  quarter: row.current_quarter,
  cash: Number(row.cash),
  engineers: row.engineers,
  salesStaff: row.sales_staff,
  salaryPct: row.salary_pct,
  price: Number(row.price),
  productQuality: Number(row.product_quality),
  status: row.status as GameStatus,
});

export default async function GamePage() {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(WEB_ROUTES.AUTH_SIGN_IN);
  }

  const { data: games } = await supabase
    .from("games")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1);

  let gameRow = games?.[0];

  if (!gameRow) {
    await supabase
      .from("profiles")
      .upsert({ id: user.id }, { onConflict: "id" });

    const initial = createInitialState();

    const { data: inserted } = await supabase
      .from("games")
      .insert({
        user_id: user.id,
        current_year: initial.year,
        current_quarter: initial.quarter,
        cash: initial.cash,
        engineers: initial.engineers,
        sales_staff: initial.salesStaff,
        salary_pct: initial.salaryPct,
        price: initial.price,
        product_quality: initial.productQuality,
        status: initial.status,
      })
      .select("*")
      .single();

    if (!inserted) {
      redirect(WEB_ROUTES.AUTH_SIGN_IN);
    }

    gameRow = inserted;
  }

  const game = mapRowToGameState(gameRow);

  const { data: recent } = await supabase
    .from("turns")
    .select(
      "year, quarter, cash, revenue, net_income, engineers, sales_staff, salary_pct, price, product_quality"
    )
    .eq("game_id", gameRow.id)
    .order("year", { ascending: false })
    .order("quarter", { ascending: false })
    .limit(4);

  const recentTurns: TurnSummary[] =
    recent?.map((row) => ({
      year: row.year,
      quarter: row.quarter,
      cash: Number(row.cash),
      revenue: Number(row.revenue),
      netIncome: Number(row.net_income),
      engineers: row.engineers,
      salesStaff: row.sales_staff,
      salaryPct: row.salary_pct,
      price: Number(row.price),
      productQuality: Number(row.product_quality),
    })) ?? [];

  const { data: allNetIncomes } = await supabase
    .from("turns")
    .select("net_income")
    .eq("game_id", gameRow.id);

  const cumulativeProfit =
    allNetIncomes?.reduce(
      (total, row) => total + Number(row.net_income),
      0
    ) ?? 0;

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8">
      <GameClient
        initialGame={game}
        initialRecentTurns={recentTurns}
        initialCumulativeProfit={cumulativeProfit}
      />
    </main>
  );
}

