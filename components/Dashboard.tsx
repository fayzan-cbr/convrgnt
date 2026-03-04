import type { GameState, TurnMetrics } from "@/lib/simulation";
import type { TurnSummary } from "@/types/game";

type Props = {
  game: GameState;
  metrics: TurnMetrics | null;
  recentTurns: TurnSummary[];
  cumulativeProfit: number;
};

export default function Dashboard({
  game,
  metrics,
  recentTurns,
  cumulativeProfit,
}: Props) {
  const latest = recentTurns[0];

  const displayRevenue =
    metrics?.revenue ?? (latest ? latest.revenue : undefined);
  const displayNetIncome =
    metrics?.netIncome ?? (latest ? latest.netIncome : undefined);

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-zinc-200">
      <h2 className="mb-4 text-lg font-semibold text-zinc-900">
        Company dashboard
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Cash on hand"
          value={game.cash}
          format="currency"
          emphasize
        />
        <Stat
          label="Revenue this quarter"
          value={displayRevenue}
          format="currency"
        />
        <Stat
          label="Net income this quarter"
          value={displayNetIncome}
          format="currency"
        />
        <Stat
          label="Engineers"
          value={game.engineers}
          format="number"
        />
        <Stat
          label="Sales & admin"
          value={game.salesStaff}
          format="number"
        />
        <Stat
          label="Product quality (0–100)"
          value={Math.max(0, Math.min(100, game.productQuality))}
          format="percentageLike"
        />
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-zinc-200 pt-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Cumulative profit
          </p>
          <p className="text-sm font-semibold text-zinc-900">
            {cumulativeProfit >= 0 ? "" : "-"}$
            {Math.abs(cumulativeProfit).toLocaleString("en-US", {
              maximumFractionDigits: 0,
            })}
          </p>
        </div>
        <p className="text-xs text-zinc-500">
          {game.status === "won"
            ? "Win state reached: ten-year cumulative profit shown."
            : `Last ${recentTurns.length} quarters of history shown below.`}
        </p>
      </div>

      <HistoryTable recentTurns={recentTurns} />
    </section>
  );
}

type StatProps = {
  label: string;
  value: number | undefined;
  format: "currency" | "number" | "percentageLike";
  emphasize?: boolean;
};

const Stat = ({ label, value, format, emphasize }: StatProps) => {
  const display =
    value === undefined
      ? "–"
      : format === "currency"
      ? `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
      : format === "percentageLike"
      ? `${value.toFixed(0)}`
      : value.toLocaleString("en-US");

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      <p
        className={`mt-1 text-sm ${
          emphasize ? "font-semibold text-zinc-900" : "text-zinc-900"
        }`}
      >
        {display}
      </p>
    </div>
  );
};

const HistoryTable = ({ recentTurns }: { recentTurns: TurnSummary[] }) => {
  if (!recentTurns.length) {
    return (
      <p className="mt-4 text-xs text-zinc-500">
        History will appear here after you advance the first quarter.
      </p>
    );
  }

  const ordered = [...recentTurns].sort((a, b) => {
    if (a.year === b.year) {
      return a.quarter - b.quarter;
    }
    return a.year - b.year;
  });

  return (
    <div className="mt-4 overflow-hidden rounded-md border border-zinc-200">
      <table className="min-w-full divide-y divide-zinc-200 text-xs">
        <thead className="bg-zinc-50">
          <tr>
            <Th>Quarter</Th>
            <Th>Cash</Th>
            <Th>Revenue</Th>
            <Th>Net income</Th>
            <Th>Headcount</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 bg-white">
          {ordered.map((turn) => {
            const headcount = turn.engineers + turn.salesStaff;
            return (
              <tr key={`${turn.year}-${turn.quarter}`}>
                <Td>
                  Y{turn.year} Q{turn.quarter}
                </Td>
                <Td>
                  $
                  {turn.cash.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })}
                </Td>
                <Td>
                  $
                  {turn.revenue.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })}
                </Td>
                <Td>
                  $
                  {turn.netIncome.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })}
                </Td>
                <Td>{headcount}</Td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const Th = ({ children }: { children: React.ReactNode }) => (
  <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
    {children}
  </th>
);

const Td = ({ children }: { children: React.ReactNode }) => (
  <td className="px-3 py-2 text-[11px] text-zinc-800">{children}</td>
);

