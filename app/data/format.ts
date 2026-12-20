/* Small shared helpers: money in lakh/crore words, today's date key,
   and the stops (1 lakh, 5 lakh, 10 lakh...) drawn on a progress line. */

export function isoDay(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

export function sayAmount(value: number, lang: "en" | "bn"): string {
  const loc = "en-US";
  const fmt = (n: number) => n.toLocaleString(loc, { maximumFractionDigits: 2 });

  if (value >= 10_000_000) return `${fmt(value / 10_000_000)} ${lang === "bn" ? "কোটি" : "crore"}`;
  if (value >= 100_000) return `${fmt(value / 100_000)} ${lang === "bn" ? "লাখ" : "lakh"}`;

  return fmt(value);
}

const LADDER = [
  100_000, // 1 lakh
  500_000,
  1_000_000, // 10 lakh
  5_000_000,
  10_000_000, // 1 crore
  50_000_000,
  100_000_000, // 10 crore
  500_000_000,
  1_000_000_000, // 100 crore
  10_000_000_000,
];

/* The stops on the way to a target: the ladder rungs below it, then the target. */
export function milestones(target: number): number[] {
  return [...LADDER.filter((step) => step < target), target];
}
