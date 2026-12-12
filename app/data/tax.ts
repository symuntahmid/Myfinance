/* Personal income tax for Bangladesh, tax year 2026-27
   (income earned 1 Jul 2025 to 30 Jun 2026).
   Source: published summaries of the Finance Act. NOT checked against NBR's own text. */

export type TaxGroup = "general" | "woman65" | "disabled" | "fighter";

export const TAX_CHECKED = "2026-12-12";

export const FREE_LIMIT: Record<TaxGroup, number> = {
  general: 400_000,
  woman65: 450_000,
  disabled: 525_000,
  fighter: 550_000,
};

/* Slabs above the tax-free limit. */
export const SLABS: { width: number; rate: number }[] = [
  { width: 300_000, rate: 0.1 },
  { width: 400_000, rate: 0.15 },
  { width: 500_000, rate: 0.2 },
  { width: 2_000_000, rate: 0.25 },
  { width: Infinity, rate: 0.3 },
];

export const MIN_TAX = 5_000;
export const MIN_TAX_FIRST = 1_000;

export type TaxPart = { from: number; to: number; rate: number; amount: number; tax: number };

export type TaxResult = {
  limit: number;
  parts: TaxPart[];
  progressive: number;
  minimumApplied: boolean;
  tax: number;
  effective: number;
};

export function incomeTax(income: number, group: TaxGroup, firstTime: boolean, extraFree = 0): TaxResult {
  const limit = FREE_LIMIT[group] + extraFree;
  const parts: TaxPart[] = [];
  let left = Math.max(income - limit, 0);
  let from = limit;
  let progressive = 0;

  for (const s of SLABS) {
    if (left <= 0) break;

    const amount = Math.min(left, s.width);
    const tax = amount * s.rate;

    parts.push({ from, to: from + amount, rate: s.rate, amount, tax });
    progressive += tax;
    left -= amount;
    from += amount;
  }

  const floor = firstTime ? MIN_TAX_FIRST : MIN_TAX;
  const over = income > limit;
  const minimumApplied = over && progressive < floor;
  const tax = over ? Math.round(Math.max(progressive, floor)) : 0;

  return {
    limit,
    parts,
    progressive: Math.round(progressive),
    minimumApplied,
    tax,
    effective: income > 0 ? tax / income : 0,
  };
}

/* Money the person recorded as Income in one income year (1 Jul to 30 Jun).
   startYear 2025 means 1 Jul 2025 to 30 Jun 2026. */
export function recordedIncome(
  list: { type: string; amount: number; date: string }[],
  startYear: number,
) {
  const from = `${startYear}-07-01`;
  const to = `${startYear + 1}-06-30`;
  let total = 0;
  let count = 0;

  for (const t of list) {
    if (t.type === "Income" && t.date >= from && t.date <= to) {
      total += t.amount;
      count += 1;
    }
  }

  return { total: Math.round(total), count };
}
