/* ==========================================
   RECURRING TRANSACTIONS
   A rule says "this repeats". It makes a normal entry on each due
   date, and never changes entries that already exist.
   The nth date is worked out from the start date, so a rule that
   starts on the 31st stays on the last day of short months and
   comes back to the 31st afterwards.
========================================== */

import {
  getTransactions,
  saveTransactions,
  Transaction,
} from "@/app/data/transactions";
import { todayLocal } from "@/app/utils/date";

export type RepeatFrequency = "weekly" | "biweekly" | "monthly" | "yearly";

export type RecurringRule = {
  id: string;
  type: "Income" | "Expense";
  amount: number;
  source: string;
  category?: string;
  note?: string;
  /* A name the person chose, shown instead of the category */
  name?: string;

  frequency: RepeatFrequency;
  /* The first date, yyyy-mm-dd */
  startDate: string;
  /* How many dates have been made already (0 = none yet) */
  made: number;
  /* Optional last date, yyyy-mm-dd */
  endDate?: string;
  active: boolean;
};

const KEY = "myfinance-recurring";

const pad = (n: number) => String(n).padStart(2, "0");

function fmt(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parse(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return { y, m: m - 1, d };
}

/* The date of the nth repeat (n = 0 is the start date itself) */
export function occurrence(
  startDate: string,
  frequency: RepeatFrequency,
  n: number
): string {
  const { y, m, d } = parse(startDate);

  if (frequency === "weekly") return fmt(new Date(y, m, d + 7 * n));
  if (frequency === "biweekly") return fmt(new Date(y, m, d + 14 * n));

  const months = frequency === "monthly" ? n : n * 12;
  const target = new Date(y, m + months, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();

  return fmt(new Date(target.getFullYear(), target.getMonth(), Math.min(d, last)));
}

export function nextDate(rule: RecurringRule): string | null {
  const next = occurrence(rule.startDate, rule.frequency, rule.made);

  if (rule.endDate && next > rule.endDate) return null;

  return next;
}

/* -------------------------------- */
/* Storage                          */
/* -------------------------------- */

export function getRecurringRules(): RecurringRule[] {
  if (typeof window === "undefined") return [];

  try {
    const saved = localStorage.getItem(KEY);
    return saved ? (JSON.parse(saved) as RecurringRule[]) : [];
  } catch {
    return [];
  }
}

export function saveRecurringRules(rules: RecurringRule[]) {
  if (typeof window === "undefined") return;

  localStorage.setItem(KEY, JSON.stringify(rules));
  window.dispatchEvent(new Event("recurringUpdated"));
}

export function addRecurringRule(
  rule: Omit<RecurringRule, "id" | "made" | "active"> & { made?: number }
) {
  const rules = getRecurringRules();

  rules.unshift({
    ...rule,
    made: rule.made ?? 0,
    active: true,
    id: `${Date.now()}-${Math.floor(Math.random() * 100000)}`,
  });

  saveRecurringRules(rules);
}

export function updateRecurringRule(id: string, patch: Partial<RecurringRule>) {
  saveRecurringRules(
    getRecurringRules().map((r) => (r.id === id ? { ...r, ...patch } : r))
  );
}

export function deleteRecurringRule(id: string) {
  saveRecurringRules(getRecurringRules().filter((r) => r.id !== id));
}

/* -------------------------------- */
/* Older "Auto Repeat" entries      */
/* -------------------------------- */

/* Earlier versions kept the repeat on the entry itself. Turn each one
   into a rule, once, and clear the flag. */
function migrateLegacy() {
  const all = getTransactions();
  const legacy = all.filter(
    (t) =>
      t.autoRepeat &&
      t.repeatFrequency &&
      (t.type === "Income" || t.type === "Expense") &&
      t.repeatFrequency !== "daily" &&
      t.repeatFrequency !== undefined
  );
  const anyFlag = all.some((t) => t.autoRepeat);

  if (!anyFlag) return;

  /* One rule per series: the newest copy decides where it continues */
  const seen = new Set<string>();

  legacy.forEach((t) => {
    const key = [t.type, t.source, t.category, t.amount, t.repeatFrequency].join("|");

    if (seen.has(key)) return;
    seen.add(key);

    addRecurringRule({
      type: t.type as "Income" | "Expense",
      amount: t.amount,
      source: t.source,
      category: t.category,
      note: t.note,
      frequency: (t.repeatFrequency === "daily" ? "weekly" : t.repeatFrequency) as RepeatFrequency,
      startDate: t.date.slice(0, 10),
      made: 1,
    });
  });

  saveTransactions(
    all.map((t) =>
      t.autoRepeat ? { ...t, autoRepeat: false, repeatFrequency: undefined } : t
    )
  );
}

/* -------------------------------- */
/* Make what is due                 */
/* -------------------------------- */

export function runRecurring(): number {
  migrateLegacy();

  const rules = getRecurringRules();
  if (rules.length === 0) return 0;

  const today = todayLocal();
  const made: Transaction[] = [];
  let changed = false;

  rules.forEach((rule) => {
    if (!rule.active) return;

    /* Never more than a year of catch-up in one go */
    let guard = 0;

    while (guard < 400) {
      const date = nextDate(rule);

      if (!date || date > today) break;

      made.push({
        id: Date.now() + Math.floor(Math.random() * 1_000_000) + made.length,
        type: rule.type,
        amount: rule.amount,
        source: rule.source,
        category: rule.category,
        note: rule.note,
        date,
      });

      rule.made += 1;
      changed = true;
      guard += 1;
    }
  });

  if (changed) {
    saveRecurringRules(rules);
    saveTransactions([...made.reverse(), ...getTransactions()]);
  }

  return made.length;
}
