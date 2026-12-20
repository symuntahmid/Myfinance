/* ==========================================
   CLARITY CALCULATOR (plain maths, no AI)

   1. How much should I earn each month to live the life I want?
   2. What number should I build so my savings can carry that life?
   3. If I do not earn that yet, how long, and what can I change?

   The numbers are an estimate you can change. Nothing here
   is a promise of returns.
========================================== */

import { buildMonthReport, monthKey, shiftMonth } from "@/app/data/reportData";

/* What the person spends and earns in a normal month, from the last three months. */
export function recentAverages(now: Date = new Date()): { spend: number; income: number } {
  const month = monthKey(now);
  const reports = [0, -1, -2]
    .map((by) => buildMonthReport(shiftMonth(month, by), now))
    .filter((r) => r.income > 0 || r.spent > 0);

  const spendMonths = reports.filter((r) => r.spent > 0);
  const incomeMonths = reports.filter((r) => r.income > 0);

  return {
    spend: spendMonths.length ? spendMonths.reduce((s, r) => s + r.spent, 0) / spendMonths.length : 0,
    income: incomeMonths.length ? incomeMonths.reduce((s, r) => s + r.income, 0) / incomeMonths.length : 0,
  };
}

/* Income needed each month: costs, plus what you want to keep for saving. */
export function incomeNeeded(cost: number, extra: number, savePct: number): number {
  const keep = Math.min(Math.max(savePct, 0), 90) / 100;

  return (Math.max(cost, 0) + Math.max(extra, 0)) / (1 - keep);
}

/* The number to build so that a careful yearly return pays your yearly costs. */
export function numberToBuild(cost: number, extra: number, ratePct: number): number {
  const rate = Math.max(ratePct, 1) / 100;
  const raw = ((Math.max(cost, 0) + Math.max(extra, 0)) * 12) / rate;

  return Math.ceil(raw / 100_000) * 100_000; // up to the next lakh
}

/* Years until savings reach the target, saving the same amount each month. */
export function yearsToReach(input: { target: number; worth: number; monthlySave: number; ratePct: number }): number | null {
  const { target, worth, monthlySave, ratePct } = input;

  if (target <= worth) return 0;
  if (monthlySave <= 0) return null;

  const i = Math.max(ratePct, 0) / 100 / 12;
  const months = i === 0 ? (target - worth) / monthlySave : Math.log((target * i + monthlySave) / (worth * i + monthlySave)) / Math.log(1 + i);

  if (!Number.isFinite(months) || months < 0) return null;

  return months / 12;
}
