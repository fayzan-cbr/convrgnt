export type GameStatus = "active" | "won" | "lost";

export interface GameState {
  year: number;
  quarter: number;
  cash: number;
  engineers: number;
  salesStaff: number;
  salaryPct: number;
  price: number;
  productQuality: number;
  status: GameStatus;
}

export interface TurnDecisions {
  price: number;
  newEngineers: number;
  newSales: number;
  salaryPct: number;
}

export interface TurnMetrics {
  salaryPerPerson: number;
  demand: number;
  units: number;
  revenue: number;
  totalPayroll: number;
  netIncome: number;
  newHireCost: number;
}

export interface TurnResult {
  state: GameState;
  metrics: TurnMetrics;
}

export const SIM_CONSTANTS = {
  initialCash: 1_000_000,
  initialEngineers: 4,
  initialSalesStaff: 2,
  initialProductQuality: 50,
  initialSalaryPct: 100,
  initialPrice: 10_000,
  industrySalaryPerQuarter: 30_000,
  qualityPerEngineer: 0.5,
  demandQualityFactor: 10,
  demandPriceFactor: 0.0001,
  unitsPerDemandPerSales: 0.5,
  newHireCostPerPerson: 5_000,
  maxQuality: 100,
  maxYears: 10,
} as const;

export const createInitialState = (): GameState => ({
  year: 1,
  quarter: 1,
  cash: SIM_CONSTANTS.initialCash,
  engineers: SIM_CONSTANTS.initialEngineers,
  salesStaff: SIM_CONSTANTS.initialSalesStaff,
  salaryPct: SIM_CONSTANTS.initialSalaryPct,
  price: SIM_CONSTANTS.initialPrice,
  productQuality: SIM_CONSTANTS.initialProductQuality,
  status: "active",
});

const advancePeriod = (year: number, quarter: number) => {
  let nextYear = year;
  let nextQuarter = quarter + 1;

  if (nextQuarter > 4) {
    nextQuarter = 1;
    nextYear += 1;
  }

  return { year: nextYear, quarter: nextQuarter };
};

export const advanceQuarter = (
  state: GameState,
  decisions: TurnDecisions
): TurnResult => {
  if (state.status !== "active") {
    return { state, metrics: emptyMetrics() };
  }

  const price = Math.max(0, decisions.price);
  const newEngineers = Math.max(0, decisions.newEngineers);
  const newSales = Math.max(0, decisions.newSales);
  const salaryPct = Math.max(0, decisions.salaryPct);

  const salaryPerPerson =
    (salaryPct / 100) * SIM_CONSTANTS.industrySalaryPerQuarter;

  const updatedQuality = Math.min(
    SIM_CONSTANTS.maxQuality,
    state.productQuality + state.engineers * SIM_CONSTANTS.qualityPerEngineer
  );

  const rawDemand =
    updatedQuality * SIM_CONSTANTS.demandQualityFactor -
    price * SIM_CONSTANTS.demandPriceFactor;
  const demand = Math.max(0, rawDemand);

  const units = Math.floor(
    demand * state.salesStaff * SIM_CONSTANTS.unitsPerDemandPerSales
  );

  const revenue = price * units;
  const totalPayroll = salaryPerPerson * (state.engineers + state.salesStaff);
  const netIncome = revenue - totalPayroll;

  const newHireCost =
    (newEngineers + newSales) * SIM_CONSTANTS.newHireCostPerPerson;

  const cashEndOfQuarter = state.cash + netIncome - newHireCost;

  const { year: nextYear, quarter: nextQuarter } = advancePeriod(
    state.year,
    state.quarter
  );

  let status: GameStatus = "active";
  if (cashEndOfQuarter <= 0) {
    status = "lost";
  } else if (nextYear > SIM_CONSTANTS.maxYears) {
    status = "won";
  }

  const nextState: GameState = {
    year: nextYear,
    quarter: nextQuarter,
    cash: cashEndOfQuarter,
    engineers: state.engineers + newEngineers,
    salesStaff: state.salesStaff + newSales,
    salaryPct,
    price,
    productQuality: updatedQuality,
    status,
  };

  const metrics: TurnMetrics = {
    salaryPerPerson,
    demand,
    units,
    revenue,
    totalPayroll,
    netIncome,
    newHireCost,
  };

  return { state: nextState, metrics };
};

const emptyMetrics = (): TurnMetrics => ({
  salaryPerPerson: 0,
  demand: 0,
  units: 0,
  revenue: 0,
  totalPayroll: 0,
  netIncome: 0,
  newHireCost: 0,
});

