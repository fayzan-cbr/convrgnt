import {
  createInitialState,
  type GameState,
  type GameStatus,
} from "@/lib/simulation";
import type { SupabaseClient } from "@/types/supabase";
import type { GameRow } from "@/types/game";

export const ensureProfileExists = async (
  supabase: SupabaseClient,
  userId: string,
) => {
  await supabase.from("profiles").upsert({ id: userId }, { onConflict: "id" });
};

export const fetchOrCreateGame = async (
  supabase: SupabaseClient,
  userId: string,
): Promise<GameRow | null> => {
  const { data: games, error } = await supabase
    .from("games")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1);

  if (error) return null;

  const existing = games?.[0];
  if (existing) return existing as GameRow;

  const initial = createInitialState();

  const { data: inserted, error: insertError } = await supabase
    .from("games")
    .insert({
      user_id: userId,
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

  if (insertError || !inserted) return null;

  return inserted as GameRow;
};

export const mapRowToGameState = (row: GameRow): GameState => ({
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

export const updateGameRow = async (
  supabase: SupabaseClient,
  gameId: string,
  state: GameState,
) => {
  const { data, error } = await supabase
    .from("games")
    .update({
      current_year: state.year,
      current_quarter: state.quarter,
      cash: state.cash,
      engineers: state.engineers,
      sales_staff: state.salesStaff,
      salary_pct: state.salaryPct,
      price: state.price,
      product_quality: state.productQuality,
      status: state.status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", gameId)
    .select("*")
    .single();

  if (error || !data) return null;

  return data as GameRow;
};

export const insertTurnRow = async (
  supabase: SupabaseClient,
  gameId: string,
  state: GameState,
  metrics: {
    revenue: number;
    netIncome: number;
    totalPayroll: number;
    salaryPerPerson: number;
    demand: number;
    units: number;
    newHireCost: number;
  },
) => {
  await supabase.from("turns").insert({
    game_id: gameId,
    year: state.year,
    quarter: state.quarter,
    cash: state.cash,
    revenue: metrics.revenue,
    net_income: metrics.netIncome,
    engineers: state.engineers,
    sales_staff: state.salesStaff,
    salary_pct: state.salaryPct,
    price: state.price,
    product_quality: state.productQuality,
  });
};

export const fetchTurnSummary = async (
  supabase: SupabaseClient,
  gameId: string,
) => {
  const { data: recent, error: recentError } = await supabase
    .from("turns")
    .select(
      "year, quarter, cash, revenue, net_income, engineers, sales_staff, salary_pct, price, product_quality",
    )
    .eq("game_id", gameId)
    .order("year", { ascending: false })
    .order("quarter", { ascending: false })
    .limit(4);

  if (recentError) {
    return { recentTurns: [], cumulativeProfit: 0 };
  }

  const recentTurns =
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
    .eq("game_id", gameId);

  const cumulativeProfit =
    allNetIncomes?.reduce((total, row) => total + Number(row.net_income), 0) ??
    0;

  return { recentTurns, cumulativeProfit };
};
