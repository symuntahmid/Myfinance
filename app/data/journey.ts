/* "My journey": the real story, in dates. Some steps are read from the
   person's own records, others are written down when they happen. */

import { getDebts } from "@/app/data/netWorth";
import { buildProgress } from "@/app/data/progress";
import { getTransactions } from "@/app/data/transactions";
import { isoDay, sayAmount } from "@/app/data/vision";

export const JOURNEY_KEY = "myfinance-journey";

type Logged = { id: string; day: string; kind: "dream" | "plan" | "rung" | "month"; value: number };

export type JourneyItem = { id: string; day: string; title: string };

function readLog(): Logged[] {
  if (typeof window === "undefined") return [];

  try {
    const parsed = JSON.parse(localStorage.getItem(JOURNEY_KEY) ?? "[]");

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/* Writes a step once. The same id is never written twice. */
export function recordJourney(kind: Logged["kind"], key: string | number, value: number) {
  const id = `${kind}:${key}`;
  const log = readLog();

  if (log.some((item) => item.id === id)) return;

  try {
    localStorage.setItem(JOURNEY_KEY, JSON.stringify([...log, { id, day: isoDay(), kind, value }].slice(-200)));
    window.dispatchEvent(new Event("journeyUpdated"));
  } catch {
    /* no room: skip */
  }
}

const TEXT = {
  en: {
    first: "You wrote your first entry",
    kept: "Your first month with money kept",
    debt: "You paid a debt for the first time",
    dream: "You set your dream: ৳ {a}",
    plan: "You started a plan: ৳ {a} a month",
    rung: "You reached ৳ {a}",
    month: "A month on plan: ৳ {a} saved",
  },
  bn: {
    first: "আপনি প্রথম হিসাবটি লিখলেন",
    kept: "প্রথমবার মাস শেষে টাকা জমল",
    debt: "প্রথমবার ঋণ শোধ করলেন",
    dream: "আপনি স্বপ্ন ঠিক করলেন: ৳ {a}",
    plan: "আপনি পরিকল্পনা শুরু করলেন: মাসে ৳ {a}",
    rung: "আপনি ৳ {a} ছুঁলেন",
    month: "এক মাস পরিকল্পনা মতো: ৳ {a} জমেছে",
  },
} as const;

export function buildJourney(lang: "en" | "bn"): JourneyItem[] {
  const x = TEXT[lang];
  const items: JourneyItem[] = [];

  try {
    const dates = getTransactions()
      .map((tx) => String(tx.date).slice(0, 10))
      .filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day))
      .sort();

    if (dates[0]) items.push({ id: "first", day: dates[0], title: x.first });
  } catch {
    /* no records */
  }

  try {
    const month = buildProgress().months.slice(0, -1).find((row) => row.kept > 0);

    if (month) {
      items.push({
        id: "kept",
        day: `${month.year}-${String(month.month + 1).padStart(2, "0")}-28`,
        title: x.kept,
      });
    }
  } catch {
    /* no records */
  }

  try {
    const days = getDebts()
      .flatMap((debt) => debt.payments ?? [])
      .map((payment) => payment.date.slice(0, 10))
      .sort();

    if (days[0]) items.push({ id: "debt", day: days[0], title: x.debt });
  } catch {
    /* no debts */
  }

  readLog().forEach((item) => {
    const template = x[item.kind];

    if (template) {
      items.push({ id: item.id, day: item.day, title: template.replace("{a}", sayAmount(item.value, lang)) });
    }
  });

  return items.sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
}
