/* ==========================================
   CLARITY CALCULATOR (plain maths, no AI)

   What the person spends and earns in a normal month, used by Retirement.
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
