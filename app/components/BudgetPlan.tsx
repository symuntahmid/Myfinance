"use client";

import BudgetBuddy from "@/app/components/BudgetBuddy";
import PageHeader from "@/app/components/PageHeader";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Copy, Plus, Trash2, X } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import { monthOfDate } from "@/app/utils/date";
import { getTransactions } from "@/app/data/transactions";
import { getAccounts, getBalances } from "@/app/data/accounts";
import { quickExpenseCategories } from "@/app/data/quickAdd";
import { categoryLabel } from "@/app/data/categoryLabel";
import { bucketOf, setBucket, type Bucket } from "@/app/data/budgetRule";
import {
  addCustomCategory,
  computePlan,
  copyFromPreviousMonth,
  deleteCustomCategory,
  getCustomCategories,
  getPlan,
  setAssigned,
  shiftMonth,
  type PlanResult,
} from "@/app/data/plan";

const TEXT = {
  en: {
    title: "Budget",
    attention: "Needs attention",
    onTrack: "On track",
    needs: "Needs",
    wants: "Wants",
    needsSub: "Things you must pay",
    wantsSub: "Things you can choose",
    bucketLabel: "This is a",
    needOne: "Need",
    wantOne: "Want",
    groupSum: "Planned {p} · Spent {s}",
    noBudgetTitle: "No budget yet",
    perDay: "{x} a day is safe",
    add: "Add budget",
    addExpense: "Add expense",
    copyShort: "Copy last month",
    left: "Left in your budget",
    overBy: "Over your budget by",
    spent: "Spent {x}",
    planned: "Planned {x}",
    over: "{n} over budget",
    unplanned: "{x} not planned yet",
    tooMuch: "{x} waiting on income",
    unbudgeted: "{x} spent outside your budget",
    cash: "Cash on hand",
    accounts: "Accounts",
    negative: "Your cash shows below zero. Set your real balances so the budget makes sense.",
    setBalances: "Set balances",
    emptyTitle: "Give your money a plan",
    emptyBody: "Pick how much you want to spend on each thing. We will show how you are doing, every day.",
    suggest: "Suggest from my spending",
    manual: "Add a budget myself",
    copy: "Copy last month",
    left1: "{x} left",
    over1: "{x} over",
    noBudget: "No budget",
    setIt: "Set budget",
    amount: "Monthly budget",
    save: "Save",
    remove: "Remove budget",
    match: "Match my spending",
    pick: "Pick a category",
    newCat: "New category",
    catName: "Category name",
    catExists: "That category already exists.",
    delCat: "Delete this category?",
    hint: "Tap a category to change its budget. Spending is counted from your entries.",
    prev: "Previous month",
    next: "Next month",
    close: "Close",
    planBudget: "Planned this month",
    remaining: "Remaining",
    overLabel: "Over by",
    daily: "Daily limit",
    used: "used",
    spentRow: "Spent {x}",
    balance: "Balance",
    overRow: "Over",
  },
  bn: {
    title: "বাজেট",
    attention: "মনোযোগ দরকার",
    onTrack: "ঠিক পথে",
    needs: "প্রয়োজন",
    wants: "চাহিদা",
    needsSub: "যা না দিলেই নয়",
    wantsSub: "যা আপনি বেছে নিতে পারেন",
    bucketLabel: "এটি একটি",
    needOne: "প্রয়োজন",
    wantOne: "চাহিদা",
    groupSum: "পরিকল্পনা {p} · খরচ {s}",
    noBudgetTitle: "এখনো বাজেট নেই",
    perDay: "দিনে {x} খরচ নিরাপদ",
    add: "বাজেট যোগ",
    addExpense: "খরচ যোগ",
    copyShort: "গত মাস কপি",
    left: "বাজেটে বাকি আছে",
    overBy: "বাজেটের চেয়ে বেশি",
    spent: "খরচ {x}",
    planned: "পরিকল্পনা {x}",
    over: "{n}টি বাজেট ছাড়িয়েছে",
    unplanned: "{x} এখনও ভাগ করা হয়নি",
    tooMuch: "আয় আসার অপেক্ষায় {x}",
    unbudgeted: "বাজেটের বাইরে {x} খরচ হয়েছে",
    cash: "হাতে নগদ",
    accounts: "অ্যাকাউন্ট",
    negative: "আপনার নগদ শূন্যের নিচে দেখাচ্ছে। আসল ব্যালান্স দিন, তাহলে বাজেট ঠিকভাবে চলবে।",
    setBalances: "ব্যালান্স দিন",
    emptyTitle: "টাকার একটি পরিকল্পনা করুন",
    emptyBody: "প্রতিটি খাতে কত খরচ করতে চান ঠিক করুন। প্রতিদিন দেখাব আপনি কেমন চলছেন।",
    suggest: "আমার খরচ দেখে প্রস্তাব দিন",
    manual: "নিজে বাজেট দিই",
    copy: "গত মাসের কপি করুন",
    left1: "{x} বাকি",
    over1: "{x} বেশি",
    noBudget: "বাজেট নেই",
    setIt: "বাজেট দিন",
    amount: "মাসিক বাজেট",
    save: "সেভ করুন",
    remove: "বাজেট সরান",
    match: "আমার খরচের সমান করুন",
    pick: "একটি খাত বেছে নিন",
    newCat: "নতুন খাত",
    catName: "খাতের নাম",
    catExists: "এই খাত আগে থেকেই আছে।",
    delCat: "এই খাত মুছবেন?",
    hint: "বাজেট বদলাতে কোনো খাতে চাপ দিন। খরচ আপনার এন্ট্রি থেকে গোনা হয়।",
    prev: "আগের মাস",
    next: "পরের মাস",
    close: "বন্ধ করুন",
    planBudget: "এ মাসের বাজেট",
    remaining: "বাকি আছে",
    overLabel: "বেশি হয়েছে",
    daily: "দৈনিক সীমা",
    used: "খরচ হয়েছে",
    spentRow: "খরচ {x}",
    balance: "অবশিষ্ট",
    overRow: "বেশি",
  },
} as const;

function currentMonth(): string {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function monthTitle(month: string, language: "en" | "bn"): string {
  const [year, m] = month.split("-").map(Number);

  return new Date(year, m - 1, 1).toLocaleDateString(
    language === "bn" ? "bn-BD-u-nu-latn" : "en-US",
    { month: "long", year: "numeric" }
  );
}

type Sheet =
  | { kind: "edit"; category: string }
  | { kind: "pick" }
  | { kind: "new" }
  | null;

export default function BudgetPlan() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const loc = "en-US";
  const num = (v: number) => v.toLocaleString(loc);
  const money = (v: number) => formatCurrency(Math.round(v));

  const [month, setMonth] = useState(currentMonth());
  const [result, setResult] = useState<PlanResult | null>(null);
  const [totalBalance, setTotalBalance] = useState(0);
  const [lastSpend, setLastSpend] = useState<Record<string, number>>({});
  const [customList, setCustomList] = useState<string[]>([]);

  const [sheet, setSheet] = useState<Sheet>(null);
  const [draft, setDraft] = useState("");
  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("🎯");
  const [error, setError] = useState("");
  const [, setTick] = useState(0);

  // A Need or Want choice changed somewhere else: draw the groups again.
  useEffect(() => {
    const again = () => setTick((n) => n + 1);

    window.addEventListener("budgetRuleUpdated", again);

    return () => window.removeEventListener("budgetRuleUpdated", again);
  }, []);

  useEffect(() => {
    const refresh = () => {
      const balances = getBalances();
      const total = getAccounts().reduce((sum, item) => sum + (balances[item.id] ?? 0), 0);
      const custom = getCustomCategories().map((item) => item.value);
      const all = getTransactions();

      setTotalBalance(total);
      setCustomList(custom);

      // What was spent in each category the month before. It helps suggest a budget.
      const before = shiftMonth(month, -1);
      const past: Record<string, number> = {};

      all
        .filter((tx) => tx.type === "Expense" && monthOfDate(tx.date) === before)
        .forEach((tx) => {
          const key = tx.category || "📦 Others";

          past[key] = (past[key] ?? 0) + tx.amount;
        });

      setLastSpend(past);

      setResult(
        computePlan({
          month,
          plan: getPlan(),
          transactions: all,
          totalBalance: total,
          customCategories: custom,
        })
      );
    };

    refresh();

    const events = ["planUpdated", "transactionsUpdated", "accountsUpdated", "languageUpdated", "settingsUpdated", "currencyUpdated"];

    events.forEach((e) => window.addEventListener(e, refresh));

    return () => events.forEach((e) => window.removeEventListener(e, refresh));
  }, [month]);

  const nameOf = (category: string) => {
    const found = quickExpenseCategories.find((item) => item.value === category);

    return found ? found[lang] : categoryLabel(category, lang);
  };

  const emojiOf = (category: string) => {
    const found = quickExpenseCategories.find((item) => item.value === category);

    return found?.emoji ?? category.match(/^\p{Extended_Pictographic}/u)?.[0] ?? "🧾";
  };

  if (!result) return null;

  const rows = result.rows;
  const budgeted = rows.filter((row) => row.assigned > 0);
  const unbudgetedSpent = rows
    .filter((row) => row.assigned <= 0 && row.spent > 0)
    .reduce((sum, row) => sum + row.spent, 0);

  const planned = budgeted.reduce((sum, row) => sum + row.assigned, 0);
  const spentIn = budgeted.reduce((sum, row) => sum + row.spent, 0);
  const left = planned - spentIn;
  const usedPct = planned > 0 ? spentIn / planned : 0;
  const overCount = budgeted.filter((row) => row.available < 0).length;
  const rta = result.readyToAssign;


  // Rows to show: anything with a budget or spending, biggest budget first.
  const shown = rows
    .filter((row) => row.assigned > 0 || row.spent > 0 || row.available !== 0)
    .sort((a, b) => b.assigned - a.assigned || b.spent - a.spent);

  const sheetRow =
    sheet && sheet.kind === "edit"
      ? rows.find((row) => row.category === sheet.category) ?? null
      : null;

  const openEdit = (category: string) => {
    const row = rows.find((item) => item.category === category);
    const hint = row && row.assigned > 0 ? row.assigned : Math.ceil((lastSpend[category] ?? row?.spent ?? 0) / 100) * 100;

    setDraft(hint > 0 ? String(hint) : "");
    setSheet({ kind: "edit", category });
  };

  const save = () => {
    if (sheet?.kind !== "edit") return;

    const value = Number(draft);

    if (draft !== "" && !isNaN(value) && value >= 0) setAssigned(month, sheet.category, value);

    setSheet(null);
  };

  // A first budget from real spending: last month, or this month so far.
  const suggest = () => {
    rows.forEach((row) => {
      const base = lastSpend[row.category] ?? row.spent;

      if (base > 0 && row.assigned <= 0) {
        setAssigned(month, row.category, Math.max(100, Math.ceil(base / 100) * 100));
      }
    });
  };

  const hasSpendToSuggest =
    Object.keys(lastSpend).length > 0 || rows.some((row) => row.spent > 0);

  const allCategories = [
    ...quickExpenseCategories.map((item) => item.value),
    ...customList.filter((value) => !quickExpenseCategories.some((item) => item.value === value)),
  ];

  const chipBtn =
    "rounded-full border border-[var(--border)] px-3.5 py-2 text-sm font-semibold";

  const isNow = month === currentMonth();
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysLeftNow = daysInMonth - today.getDate() + 1;
  const perDay = isNow && left > 0 ? left / daysLeftNow : 0;

  const ringColor = left < 0 ? "#ef4444" : usedPct >= 0.85 ? "var(--gold)" : "var(--primary)";

  const renderRow = (row: (typeof rows)[number]) => {
    const had = row.spent + Math.max(row.available, 0);
    const pct = had > 0 ? row.spent / had : 0;
    const has = row.assigned > 0;
    const over = row.available < 0;
    const color = over ? "#ef4444" : pct >= 0.8 ? "var(--gold)" : "var(--primary)";
    const shownPct = has ? Math.min(over ? 1 : pct, 1) * 100 : 0;

    return (
      <li key={row.category}>
        <button
          type="button"
          onClick={() => openEdit(row.category)}
          className="flex w-full items-center gap-3 py-3 text-left"
        >
          <span className="relative h-11 w-11 shrink-0">
            <svg viewBox="0 0 44 44" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="22" cy="22" r="19" fill="none" stroke="var(--border)" strokeWidth="4" />
              <circle
                cx="22"
                cy="22"
                r="19"
                fill="none"
                stroke={color}
                strokeWidth="4"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={`${shownPct} 100`}
              />
            </svg>

            <span className="absolute inset-0 flex items-center justify-center text-lg">{emojiOf(row.category)}</span>
          </span>

          <span className="min-w-0 flex-1">
            <b className="block truncate text-sm font-semibold">{nameOf(row.category)}</b>
            <span className="block text-xs text-[var(--muted)] [font-variant-numeric:tabular-nums]">
              {x.spentRow.replace("{x}", money(row.spent))}
            </span>
          </span>

          {has ? (
            <span className="shrink-0 text-right [font-variant-numeric:tabular-nums]">
              <span className="block text-[11px] text-[var(--muted)]">{over ? x.overRow : x.balance}</span>
              <b className={`block text-sm ${over ? "text-red-600" : ""}`}>{money(Math.abs(row.available))}</b>
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-[var(--primary)]/10 px-3 py-1 text-xs font-semibold text-[var(--primary)]">
              {x.setIt}
            </span>
          )}
        </button>
      </li>
    );
  };

  // Needs and Wants: what you must pay and what you choose. Each shows its own totals.
  const bucketGroup = (bucket: Bucket, title: string, sub: string) => {
    const list = shown.filter((row) => bucketOf(row.category) === bucket);

    if (list.length === 0) return null;

    const plannedHere = list.reduce((sum, row) => sum + Math.max(row.assigned, 0), 0);
    const spentHere = list.reduce((sum, row) => sum + row.spent, 0);

    return (
      <section key={bucket} className="space-y-1.5">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm font-bold">{title}</h2>
            <p className="text-[11px] text-[var(--muted)]">{sub}</p>
          </div>

          <p className="shrink-0 text-right text-[11px] text-[var(--muted)] [font-variant-numeric:tabular-nums]">
            {x.groupSum.replace("{p}", money(plannedHere)).replace("{s}", money(spentHere))}
          </p>
        </div>

        <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4">
          {list.map(renderRow)}
        </ul>
      </section>
    );
  };

  const monthRange = (() => {
    const [yy, mm] = month.split("-").map(Number);
    const last = new Date(yy, mm, 0).getDate();
    const short = new Date(yy, mm - 1, 1).toLocaleDateString(lang === "bn" ? "bn-BD-u-nu-latn" : "en-US", { month: "short" });

    return `1 – ${last} ${short} ${yy}`;
  })();

  const arrow =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--foreground)] active:bg-[var(--background)]";

  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-20">
      <PageHeader title={x.title} />

      {planned > 0 ? (
        <>
          <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] px-4 pb-5 pt-3">
            <div className="flex items-center justify-between gap-2">
              <button type="button" aria-label={x.prev} onClick={() => setMonth(shiftMonth(month, -1))} className={arrow}>
                <ChevronLeft size={20} />
              </button>

              <div className="min-w-0 text-center">
                <p className="truncate text-2xl font-bold tracking-tight [font-variant-numeric:tabular-nums]">{money(planned)}</p>
                <p className="text-xs text-[var(--muted)]">
                  {x.planBudget} · {monthRange}
                </p>
              </div>

              <button type="button" aria-label={x.next} onClick={() => setMonth(shiftMonth(month, 1))} className={arrow}>
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Half-circle gauge */}
            <div className="relative mx-auto mt-4 w-full max-w-[260px]">
              <svg viewBox="0 0 200 112" className="w-full" aria-hidden="true">
                <path d="M 18 100 A 82 82 0 0 1 182 100" fill="none" stroke="var(--border)" strokeWidth="14" strokeLinecap="round" />
                <path
                  d="M 18 100 A 82 82 0 0 1 182 100"
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="14"
                  strokeLinecap="round"
                  pathLength="100"
                  strokeDasharray={`${Math.max(Math.min(usedPct, 1) * 100, usedPct > 0 ? 1.5 : 0)} 100`}
                />
              </svg>

              <div className="absolute inset-x-0 bottom-0 text-center">
                <b className="block text-3xl leading-none tracking-tight [font-variant-numeric:tabular-nums]">
                  {num(Math.round(usedPct * 100))}%
                </b>
                <span className="text-xs text-[var(--muted)]">{x.used}</span>
              </div>
            </div>

            <div className="mt-3 flex items-start justify-between gap-3 [font-variant-numeric:tabular-nums]">
              <div>
                <p className="text-xs text-[var(--muted)]">{left >= 0 ? x.remaining : x.overLabel}</p>
                <b className={`text-base ${left < 0 ? "text-red-600" : ""}`}>{money(Math.abs(left))}</b>
              </div>

              <div className="text-right">
                <p className="text-xs text-[var(--muted)]">{x.daily}</p>
                <b className="text-base">{perDay > 0 ? money(perDay) : "—"}</b>
              </div>
            </div>
          </section>

          <div className="flex flex-wrap justify-center gap-2">
            {overCount > 0 && (
              <span className="rounded-full bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-600">
                {x.over.replace("{n}", num(overCount))}
              </span>
            )}

            {unbudgetedSpent > 0 && (
              <span className="rounded-full bg-[var(--gold-soft)] px-3 py-1.5 text-xs font-semibold">
                {x.unbudgeted.replace("{x}", money(unbudgetedSpent))}
              </span>
            )}
          </div>
        </>
      ) : (
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="flex items-center justify-center gap-2">
            <button type="button" aria-label={x.prev} onClick={() => setMonth(shiftMonth(month, -1))} className={arrow}>
              <ChevronLeft size={18} />
            </button>

            <span className="min-w-[8rem] text-center text-sm font-semibold">{monthTitle(month, lang)}</span>

            <button type="button" aria-label={x.next} onClick={() => setMonth(shiftMonth(month, 1))} className={arrow}>
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="mt-2 flex items-center gap-3">
            <BudgetBuddy size={104} className="shrink-0" />

            <div className="min-w-0">
              <h2 className="text-base font-bold leading-snug">{x.emptyTitle}</h2>
              <p className="mt-1 text-xs leading-snug text-[var(--muted)]">{x.emptyBody}</p>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {hasSpendToSuggest && (
              <button
                type="button"
                onClick={suggest}
                className="w-full rounded-full bg-[var(--primary)] py-3 text-sm font-semibold text-white"
              >
                {x.suggest}
              </button>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSheet({ kind: "pick" })}
                className={`${chipBtn} flex-1 ${hasSpendToSuggest ? "" : "bg-[var(--primary)] text-white"}`}
              >
                {x.manual}
              </button>

              <button
                type="button"
                onClick={() => copyFromPreviousMonth(month)}
                className={`${chipBtn} flex-1`}
              >
                {x.copy}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Cash and how it fits the plan */}
      {totalBalance < 0 ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--gold-soft)] p-3 text-sm">
          <span>{x.negative}</span>

          <Link
            href="/accounts"
            className="shrink-0 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white"
          >
            {x.setBalances}
          </Link>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 px-1 text-xs text-[var(--muted)]">
          <span>
            {x.cash} <b className="font-semibold text-[var(--foreground)]">{money(totalBalance)}</b>
            {planned > 0 && rta !== 0 && (
              <>
                {" · "}
                <span>
                  {rta < 0
                    ? x.tooMuch.replace("{x}", money(-rta))
                    : x.unplanned.replace("{x}", money(rta))}
                </span>
              </>
            )}
          </span>

          <Link href="/accounts" className="shrink-0 font-semibold text-[var(--primary)]">
            {x.accounts} ›
          </Link>
        </div>
      )}

      {/* Categories, the ones that need a look first */}
      {bucketGroup("needs", x.needs, x.needsSub)}
      {bucketGroup("wants", x.wants, x.wantsSub)}

      {planned > 0 && <p className="text-[11px] text-[var(--muted)]">{x.hint}</p>}

      {planned > 0 && (
        <button
          type="button"
          onClick={() => setSheet({ kind: "pick" })}
          aria-label={x.add}
          title={x.add}
          className="fixed bottom-24 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-xl active:scale-95 lg:bottom-6 lg:right-8"
        >
          <Plus size={26} />
        </button>
      )}

      {/* Bottom sheets */}
      {sheet && (
        <div className="fixed inset-0 z-[90] flex items-end bg-black/40" onClick={() => setSheet(null)}>
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88dvh] w-full overflow-y-auto rounded-t-3xl bg-[var(--card)] p-5 pb-8"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold">
                {sheet.kind === "edit"
                  ? `${emojiOf(sheet.category)} ${nameOf(sheet.category)}`
                  : sheet.kind === "pick"
                  ? x.pick
                  : x.newCat}
              </h2>

              <button type="button" aria-label={x.close} onClick={() => setSheet(null)} className="rounded-full p-1 text-[var(--muted)]">
                <X size={20} />
              </button>
            </div>

            {sheet.kind === "edit" && (
              <>
                <div className="mb-3">
                  <p className="mb-1 text-xs font-semibold text-[var(--muted)]">{x.bucketLabel}</p>
                  <div className="grid grid-cols-2 gap-2" role="group" aria-label={x.bucketLabel}>
                    {(["needs", "wants"] as Bucket[]).map((bucket) => {
                      const on = bucketOf(sheet.category) === bucket;

                      return (
                        <button
                          key={bucket}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setBucket(sheet.category, bucket)}
                          className={`rounded-xl border py-2.5 text-sm font-semibold ${
                            on
                              ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                              : "border-[var(--border)] bg-[var(--card)]"
                          }`}
                        >
                          {bucket === "needs" ? x.needOne : x.wantOne}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block text-xs font-semibold text-[var(--muted)]">
                  {x.amount}
                  <input
                    autoFocus
                    inputMode="decimal"
                    value={draft}
                    placeholder="0"
                    onChange={(e) => setDraft(e.target.value.replace(/[^\d.]/g, ""))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") save();
                    }}
                    className="mt-1 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-2xl font-semibold text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
                  />
                </label>

                <div className="mt-3 flex flex-wrap gap-2">
                  {[500, 1000, 5000].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setDraft(String((Number(draft) || 0) + step))}
                      className={chipBtn}
                    >
                      +{num(step)}
                    </button>
                  ))}

                  {sheetRow && sheetRow.spent > 0 && (
                    <button
                      type="button"
                      onClick={() => setDraft(String(Math.ceil(sheetRow.spent / 100) * 100))}
                      className={chipBtn}
                    >
                      {x.match}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={save}
                  className="mt-5 w-full rounded-full bg-[var(--primary)] py-3.5 text-sm font-semibold text-white"
                >
                  {x.save}
                </button>

                <div className="mt-3 flex items-center justify-between">
                  {sheetRow && sheetRow.assigned > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAssigned(month, sheet.category, 0);
                        setSheet(null);
                      }}
                      className="text-xs font-semibold text-[var(--muted)]"
                    >
                      {x.remove}
                    </button>
                  ) : (
                    <span />
                  )}

                  {customList.includes(sheet.category) && (
                    <button
                      type="button"
                      aria-label="delete category"
                      onClick={() => {
                        if (window.confirm(x.delCat)) {
                          deleteCustomCategory(sheet.category);
                          setSheet(null);
                        }
                      }}
                      className="flex items-center gap-1 text-xs font-semibold text-red-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </>
            )}

            {sheet.kind === "pick" && (
              <>
                <ul className="grid grid-cols-3 gap-2">
                  {allCategories.map((category) => {
                    const row = rows.find((item) => item.category === category);
                    const on = !!row && row.assigned > 0;

                    return (
                      <li key={category}>
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          className={`flex h-full w-full flex-col items-center gap-1 rounded-2xl border p-3 text-center ${
                            on ? "border-[var(--primary)] bg-[var(--primary)]/8" : "border-[var(--border)]"
                          }`}
                        >
                          <span className="text-2xl">{emojiOf(category)}</span>
                          <span className="text-[11px] font-semibold leading-tight">{nameOf(category)}</span>
                        </button>
                      </li>
                    );
                  })}

                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setSheet({ kind: "new" });
                      }}
                      className="flex h-full w-full flex-col items-center gap-1 rounded-2xl border border-dashed border-[var(--border)] p-3 text-center text-[var(--muted)]"
                    >
                      <Plus size={24} />
                      <span className="text-[11px] font-semibold leading-tight">{x.newCat}</span>
                    </button>
                  </li>
                </ul>
              </>
            )}

            {sheet.kind === "new" && (
              <>
                <div className="grid grid-cols-[4rem_1fr] gap-3">
                  <input
                    value={newEmoji}
                    maxLength={2}
                    aria-label="emoji"
                    onChange={(e) => setNewEmoji(e.target.value)}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3 text-center text-xl outline-none"
                  />

                  <input
                    autoFocus
                    value={newName}
                    maxLength={30}
                    placeholder={x.catName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3 text-sm outline-none focus:border-[var(--primary)]"
                  />
                </div>

                {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

                <button
                  type="button"
                  disabled={!newName.trim()}
                  onClick={() => {
                    if (addCustomCategory({ name: newName, emoji: newEmoji })) {
                      const made = `${newEmoji} ${newName.trim()}`;

                      setNewName("");
                      setError("");
                      setSheet({ kind: "edit", category: made });
                      setDraft("");
                    } else {
                      setError(x.catExists);
                    }
                  }}
                  className="mt-4 w-full rounded-full bg-[var(--primary)] py-3.5 text-sm font-semibold text-white disabled:opacity-40"
                >
                  {x.save}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
