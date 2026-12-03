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

/* ---------- following the plan ---------- */

export type PlanKind = "justStarted" | "ahead" | "onTrack" | "behind";

export function planState(road: Road, worth: number): { kind: PlanKind; expected: number } {
  const elapsed = monthsSince(road.startDay);

  if (elapsed < 1) return { kind: "justStarted", expected: road.startWorth };

  const expected = expectedWorth(road, elapsed);
  const ratio = expected > 0 ? worth / expected : 1;

  return {
    kind: ratio >= 1.03 ? "ahead" : ratio >= 0.95 ? "onTrack" : "behind",
    expected,
  };
}

export type MonthView = { year: number; month: number; kept: number; hit: boolean; current: boolean };

/* The months since the plan started: how much was kept against the target.
   `streak` counts finished months in a row that met the target (this month counts once it does). */
export function trackMonths(road: Road): { rows: MonthView[]; streak: number; saved: number; target: number } {
  const [sy, sm] = road.startDay.split("-").map(Number);
  const startIndex = sy * 12 + (sm - 1);

  let months: ReturnType<typeof buildProgress>["months"] = [];

  try {
    months = buildProgress().months;
  } catch {
    months = [];
  }

  const rows: MonthView[] = months
    .filter((row) => row.year * 12 + row.month >= startIndex)
    .map((row, index, list) => ({
      year: row.year,
      month: row.month,
      kept: Math.max(row.kept, 0),
      hit: row.kept >= road.monthly * 0.95,
      current: index === list.length - 1,
    }));

  let streak = 0;

  for (let i = rows.length - 1; i >= 0; i -= 1) {
    if (rows[i].hit) streak += 1;
    else if (!rows[i].current) break;
  }

  const current = rows.find((row) => row.current);

  return { rows, streak, saved: current?.kept ?? 0, target: road.monthly };
}

/* The highest ladder rung already reached. */
export function highestReached(rungs: number[], worth: number): number {
  return rungs.filter((rung) => rung <= worth).reduce((top, rung) => Math.max(top, rung), 0);
}

/* What the pot grows to if the person keeps saving `monthly` for `years`. */
export function futureValue(worth: number, monthly: number, years: number, annualPct: number = RATES.invest): number {
  const r = grow(annualPct);
  const factor = Math.pow(1 + r, years * 12);

  return worth * factor + (monthly * (factor - 1)) / r;
}

/* 0 to 1: how clear the dream picture should be. Log scale, so early steps already show. */
export function clarity(worth: number, dream: number): number {
  const floor = 10_000;

  if (worth <= floor || dream <= floor) return 0;

  return Math.min(1, Math.log10(worth / floor) / Math.log10(dream / floor));
}
