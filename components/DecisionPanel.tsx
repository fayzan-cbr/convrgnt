"use client";

import { useState, FormEvent } from "react";
import type { GameState } from "@/lib/simulation";

export type DecisionInput = {
  price: number;
  newEngineers: number;
  newSales: number;
  salaryPct: number;
};

type Props = {
  game: GameState;
  disabled?: boolean;
  onSubmit: (input: DecisionInput) => Promise<void> | void;
};

export default function DecisionPanel({ game, disabled, onSubmit }: Props) {
  const [price, setPrice] = useState<number>(game.price);
  const [newEngineers, setNewEngineers] = useState(0);
  const [newSales, setNewSales] = useState(0);
  const [salaryPct, setSalaryPct] = useState<number>(game.salaryPct);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: DecisionInput = {
      price: Math.max(0, Number(price) || 0),
      newEngineers: Math.max(0, Number(newEngineers) || 0),
      newSales: Math.max(0, Number(newSales) || 0),
      salaryPct: Math.max(0, Number(salaryPct) || 0),
    };

    try {
      await onSubmit(payload);
      setNewEngineers(0);
      setNewSales(0);
    } catch (error) {
      console.error("Failed to submit decisions", error);
    }
  };

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-zinc-200">
      <h2 className="mb-4 text-lg font-semibold text-zinc-900">
        Quarterly decision panel
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label
            htmlFor="price"
            className="block text-sm font-medium text-zinc-700"
          >
            Unit price ($)
          </label>
          <input
            id="price"
            type="number"
            min={0}
            max={1_000_000}
            step={1}
            value={price}
            onChange={(event) => setPrice(Number(event.target.value))}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
            disabled={disabled}
          />
          <p className="text-xs text-zinc-500">
            Higher prices increase revenue per unit but reduce demand.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label
              htmlFor="newEngineers"
              className="block text-sm font-medium text-zinc-700"
            >
              New engineers to hire
            </label>
            <input
              id="newEngineers"
              type="number"
              min={0}
              max={100}
              value={newEngineers}
              onChange={(event) => setNewEngineers(Number(event.target.value))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
              disabled={disabled}
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="newSales"
              className="block text-sm font-medium text-zinc-700"
            >
              New sales staff to hire
            </label>
            <input
              id="newSales"
              type="number"
              min={0}
              max={100}
              value={newSales}
              onChange={(event) => setNewSales(Number(event.target.value))}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
              disabled={disabled}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="salaryPct"
            className="block text-sm font-medium text-zinc-700"
          >
            Salary as % of industry average
          </label>
          <input
            id="salaryPct"
            type="number"
            min={50}
            max={200}
            value={salaryPct}
            onChange={(event) => setSalaryPct(Number(event.target.value))}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
            disabled={disabled}
          />
          <p className="text-xs text-zinc-500">
            Higher salaries improve payroll cost but may be needed to stay
            competitive.
          </p>
        </div>

        <button
          type="submit"
          disabled={disabled}
          className="mt-2 flex w-full cursor-pointer items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          Advance quarter
        </button>
      </form>
    </section>
  );
}

