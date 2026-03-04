import type { GameStatus } from "@/lib/simulation";

export type GameRow = {
  id: string;
  current_year: number;
  current_quarter: number;
  cash: number | string;
  engineers: number;
  sales_staff: number;
  salary_pct: number;
  price: number | string;
  product_quality: number | string;
  status: GameStatus;
};

export type TurnSummary = {
  year: number;
  quarter: number;
  cash: number;
  revenue: number;
  netIncome: number;
  engineers: number;
  salesStaff: number;
  salaryPct: number;
  price: number;
  productQuality: number;
};

