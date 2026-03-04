"use client";

import { useState } from "react";
import type { TurnSummary } from "@/types/game";

type Props = {
  recentTurns: TurnSummary[];
};

export default function OfficeView({ recentTurns }: Props) {
  const ordered = [...recentTurns].sort((a, b) => {
    if (a.year === b.year) return a.quarter - b.quarter;
    return a.year - b.year;
  });

  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-zinc-200">
      <h2 className="mb-3 text-lg font-semibold text-zinc-900">
        Office layout (last {ordered.length} quarters)
      </h2>
      <p className="mb-4 text-xs text-zinc-500">
        Each square represents a desk. Engineers are blue, sales &amp; admin are
        green, and empty desks are outlined.
      </p>
      <div className="grid gap-4">
        {ordered.map((turn) => {
          const totalHeadcount = turn.engineers + turn.salesStaff;
          const capacityPerSide = Math.max(
            6,
            Math.ceil((totalHeadcount + 4) / 2),
          );

          const engineerDesks = Array.from(
            { length: capacityPerSide },
            (_, index) =>
              index < turn.engineers ? "engineer" : ("empty" as const),
          );

          const salesDesks = Array.from(
            { length: capacityPerSide },
            (_, index) =>
              index < turn.salesStaff ? "sales" : ("empty" as const),
          );

          const MAX_VISIBLE_DESKS = 20;
          const key = `${turn.year}-${turn.quarter}`;
          const isExpanded = expandedKey === key;

          const hasOverflowEngineer = engineerDesks.length > MAX_VISIBLE_DESKS;
          const hasOverflowSales = salesDesks.length > MAX_VISIBLE_DESKS;

          const visibleEngineerDesks = isExpanded
            ? engineerDesks
            : engineerDesks.slice(0, MAX_VISIBLE_DESKS);
          const extraEngineerDesks =
            !isExpanded && hasOverflowEngineer
              ? engineerDesks.length - MAX_VISIBLE_DESKS
              : 0;

          const visibleSalesDesks = isExpanded
            ? salesDesks
            : salesDesks.slice(0, MAX_VISIBLE_DESKS);
          const extraSalesDesks =
            !isExpanded && hasOverflowSales
              ? salesDesks.length - MAX_VISIBLE_DESKS
              : 0;

          return (
            <div
              key={`${turn.year}-${turn.quarter}`}
              className="rounded-lg border border-zinc-200 p-3"
            >
              <p className="mb-2 text-xs font-medium text-zinc-700">
                Y{turn.year} Q{turn.quarter} | {turn.engineers} engineers,{" "}
                {turn.salesStaff} sales | Cash: $
                {turn.cash.toLocaleString("en-US", {
                  maximumFractionDigits: 0,
                })}
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                    Engineering
                  </p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {visibleEngineerDesks.map((kind, index) => (
                      <Desk key={index} kind={kind} />
                    ))}
                  </div>
                  {extraEngineerDesks > 0 && !isExpanded && (
                    <p className="mt-1 text-[10px] text-zinc-500">
                      +{extraEngineerDesks} more desks not shown
                    </p>
                  )}
                </div>
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                    Sales &amp; admin
                  </p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {visibleSalesDesks.map((kind, index) => (
                      <Desk key={index} kind={kind} />
                    ))}
                  </div>
                  {extraSalesDesks > 0 && !isExpanded && (
                    <p className="mt-1 text-[10px] text-zinc-500">
                      +{extraSalesDesks} more desks not shown
                    </p>
                  )}
                </div>
              </div>
              {(hasOverflowEngineer || hasOverflowSales) && (
                <button
                  type="button"
                  onClick={() => setExpandedKey(isExpanded ? null : key)}
                  className="mt-2 text-[11px] font-medium text-zinc-600 underline underline-offset-2"
                >
                  {isExpanded ? "Collapse" : "View full layout"}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-4 text-xs text-zinc-600">
        <LegendSwatch className="bg-blue-500" label="Engineers" />
        <LegendSwatch className="bg-emerald-500" label="Sales & admin" />
        <LegendSwatch
          className="border border-dashed border-zinc-300"
          label="Empty desk"
        />
      </div>
    </section>
  );
}

const LegendSwatch = ({
  className,
  label,
}: {
  className: string;
  label: string;
}) => (
  <div className="flex items-center gap-2">
    <div className={`h-3 w-3 rounded-sm ${className}`} />
    <span>{label}</span>
  </div>
);

const Desk = ({ kind }: { kind: "engineer" | "sales" | "empty" }) => (
  <div
    className={`flex h-8 w-8 items-center justify-center rounded-sm text-[10px] font-medium ${
      kind === "engineer"
        ? "bg-blue-500 text-white"
        : kind === "sales"
          ? "bg-emerald-500 text-white"
          : "border border-dashed border-zinc-300 text-zinc-400"
    }`}
  >
    {kind === "engineer" ? "E" : kind === "sales" ? "S" : ""}
  </div>
);
