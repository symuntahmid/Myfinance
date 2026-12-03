/* The road to the dream: how long it takes from what the person earns,
   spends and invests today, and what to save to arrive by a chosen year.
   Everything is a rough estimate, not a promise. */

import { getNetWorthNow } from "@/app/data/overview";
import { buildProgress } from "@/app/data/progress";
import { getSettings } from "@/app/data/settings";
import { RATES } from "@/app/data/timeMachine";

export const YEAR_CHOICES = [10, 20, 30, 40];
export const MAX_YEARS = 60;

export type Money = {
  worth: number; // net worth now, never below zero
  income: number; // a normal month
  expense: number;
  keep: number; // what is left each month
  hasData: boolean;
};

export type Road = {
  years: number;
  startDay: string; // YYYY-MM-DD
  startWorth: number;
  monthly: number; // what the plan asks to save each month
};

export function readMoney(): Money {
  const worth = Math.max(getNetWorthNow().netWorth, 0);

  try {
    const done = buildProgress().months.slice(0, -1).slice(-3);

    if (done.length > 0) {
      const avg = (pick: (row: (typeof done)[number]) => number) =>
        done.reduce((sum, row) => sum + pick(row), 0) / done.length;

      const income = Math.round(avg((row) => row.income));
      const expense = Math.round(avg((row) => row.expense));

      return { worth, income, expense, keep: Math.max(income - expense, 0), hasData: income > 0 };
    }
  } catch {
    /* fall through */
  }

  const income = getSettings().monthlyIncome ?? 0;

  return { worth, income, expense: 0, keep: 0, hasData: false };
}

const grow = (annualPct: number) => annualPct / 100 / 12;

/* Months until the pot reaches the dream, or null when it takes over 60 years. */
export function monthsToDream(
  worth: number,
  dream: number,
  monthly: number,
  annualPct: number
): number | null {
  if (worth >= dream) return 0;

  const r = grow(annualPct);
  let value = worth;

  for (let month = 1; month <= MAX_YEARS * 12; month += 1) {
    value = value * (1 + r) + monthly;

    if (value >= dream) return month;
  }

  return null;
}

/* What to save each month to reach the dream in `years`. */
export function requiredMonthly(
  worth: number,
  dream: number,
  years: number,
  annualPct: number = RATES.invest
): number {
  const r = grow(annualPct);
  const n = years * 12;
  const factor = Math.pow(1 + r, n);
  const need = dream - worth * factor;

  if (need <= 0) return 0;

  return Math.ceil(((need * r) / (factor - 1)) / 100) * 100;
}

/* Where the plan says the person should be after `elapsedMonths`. */
export function expectedWorth(road: Road, elapsedMonths: number, annualPct: number = RATES.invest): number {
  const r = grow(annualPct);
  const factor = Math.pow(1 + r, Math.max(elapsedMonths, 0));

  return road.startWorth * factor + (road.monthly * (factor - 1)) / r;
}

export function monthsSince(startDay: string, now: Date = new Date()): number {
  const [y, m, d] = startDay.split("-").map(Number);

  return Math.max(
    (now.getFullYear() - y) * 12 + (now.getMonth() - (m - 1)) + (now.getDate() >= d ? 0 : -1),
    0
  );
}

export type Effort = "easy" | "stretch" | "hard" | "unknown";

/* How heavy the monthly saving is compared with what the person earns. */
export function effortOf(monthly: number, income: number): Effort {
  if (income <= 0) return "unknown";

  const share = monthly / income;

  if (share <= 0.2) return "easy";
  if (share <= 0.4) return "stretch";

  return "hard";
}
