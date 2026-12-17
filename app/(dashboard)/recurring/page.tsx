"use client";

import EmptyState from "@/app/components/EmptyState";
import { DhakaScene } from "@/app/components/promo/scenes";
import PageHeader from "@/app/components/PageHeader";
import { useEffect, useState } from "react";
import { CalendarSync, Pause, Play, Plus, Trash2, X } from "lucide-react";

import RecurringSheet, { INCOME_CATEGORIES } from "@/app/components/RecurringSheet";
import { useLanguage } from "@/app/context/LanguageContext";
import {
  deleteRecurringRule,
  getRecurringRules,
  nextDate,
  RecurringRule,
  updateRecurringRule,
} from "@/app/data/recurring";
import { categoryLabel } from "@/app/data/categoryLabel";
import { formatCurrency } from "@/app/utils/currency";
import { todayLocal } from "@/app/utils/date";

const TEXT = {
  en: {
    title: "Recurring",
    thisMonth: "Repeats this month",
    paidSoFar: "paid",
    stillToPay: "Still to pay",
    comingIn: "Coming in",
    goingOut: "Going out",
    paid: "Paid",
    coming: "Coming up",
    inactive: "Paused or finished",
    today: "Today",
    tomorrow: "Tomorrow",
    inDays: "In {n} days",
    ended: "Finished",
    paused: "Paused",
    pause: "Pause",
    resume: "Resume",
    remove: "Delete",
    sure: "Delete this? Entries already made stay.",
    yes: "Yes, delete",
    keep: "Keep",
    close: "Close",
    add: "Add",
    pick: "What repeats?",
    income: "Income",
    incomeAbout: "Salary, rent you receive",
    expense: "Expense",
    expenseAbout: "Rent, bills, subscriptions",
    emptyTitle: "Nothing repeats yet",
    addFirst: "Add your first repeat",
    emptyBody: "Add your salary or monthly rent once. We add it every time it is due.",
    prev: "Previous month",
    next: "Next month",
    every: { weekly: "Every week", biweekly: "Every 2 weeks", monthly: "Every month", yearly: "Every year" },
  },
  bn: {
    title: "নিয়মিত",
    thisMonth: "এ মাসে যা নিয়মিত",
    paidSoFar: "হয়েছে",
    stillToPay: "দেওয়া বাকি",
    comingIn: "আসছে",
    goingOut: "যাচ্ছে",
    paid: "হয়ে গেছে",
    coming: "আসছে সামনে",
    inactive: "বন্ধ বা শেষ",
    today: "আজ",
    tomorrow: "আগামীকাল",
    inDays: "আর {n} দিন",
    ended: "শেষ",
    paused: "বন্ধ আছে",
    pause: "বন্ধ করুন",
    resume: "চালু করুন",
    remove: "মুছুন",
    sure: "মুছবেন? আগে যোগ হওয়া এন্ট্রি থেকে যাবে।",
    yes: "হ্যাঁ, মুছুন",
    keep: "রাখুন",
    close: "বন্ধ করুন",
    add: "যোগ করুন",
    pick: "কী নিয়মিত হয়?",
    income: "আয়",
    incomeAbout: "বেতন, পাওয়া ভাড়া",
    expense: "খরচ",
    expenseAbout: "ভাড়া, বিল, সাবস্ক্রিপশন",
    emptyTitle: "এখনো কিছু নিয়মিত নেই",
    addFirst: "প্রথম নিয়মিত যোগ করুন",
    emptyBody: "বেতন বা মাসিক ভাড়া একবার যোগ করুন। সময় হলেই আমরা যোগ করে দেব।",
    prev: "আগের মাস",
    next: "পরের মাস",
    every: { weekly: "প্রতি সপ্তাহে", biweekly: "প্রতি ২ সপ্তাহে", monthly: "প্রতি মাসে", yearly: "প্রতি বছর" },
  },
} as const;

const EMOJI = /^(\p{Extended_Pictographic}\uFE0F?)\s*/u;


function dayNumber(date: string) {
  const [y, m, d] = date.split("-").map(Number);

  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}



function showDate(date: string, bn: boolean) {
  const [y, m, d] = date.split("-").map(Number);

  return new Date(y, m - 1, d).toLocaleDateString(bn ? "bn-BD-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "short",
  });
}


type Sheet = { kind: "pick" } | { kind: "rule"; id: string } | null;

export default function RecurringPage() {
  const { language } = useLanguage();
  const bn = language === "bn";
  const x = TEXT[bn ? "bn" : "en"];
  const loc = "en-US";

  const [rules, setRules] = useState<RecurringRule[]>([]);
  const [adding, setAdding] = useState<"Income" | "Expense" | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    function load() {
      setRules(getRecurringRules());
    }

    load();
    window.addEventListener("recurringUpdated", load);
    window.addEventListener("transactionsUpdated", load);

    return () => {
      window.removeEventListener("recurringUpdated", load);
      window.removeEventListener("transactionsUpdated", load);
    };
  }, []);

  const today = todayLocal();
  const money = (n: number) => formatCurrency(n);

  const live = rules
    .filter((r) => r.active && nextDate(r))
    .sort((a, b) => (nextDate(a) as string).localeCompare(nextDate(b) as string));
  const incomes = live.filter((r) => r.type === "Income");
  const expenses = live.filter((r) => r.type === "Expense");
  const idle = rules.filter((r) => !(r.active && nextDate(r)));

  const arrow =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--foreground)] active:bg-[var(--background)]";

  const picked = sheet?.kind === "rule" ? rules.find((r) => r.id === sheet.id) : undefined;

  const nameOf = (category: string) =>
    INCOME_CATEGORIES.find((c) => c.value === category)?.[bn ? "bn" : "en"] ??
    categoryLabel(category, bn ? "bn" : "en");

  const when = (date: string) => {
    const days = dayNumber(date) - dayNumber(today);

    if (days <= 0) return x.today;
    if (days === 1) return x.tomorrow;

    return x.inDays.replace("{n}", days.toLocaleString(loc));
  };

  const renderRow = (rule: RecurringRule) => {
    const next = nextDate(rule);
    const income = rule.type === "Income";
    const raw = rule.category ?? rule.source;
    const emoji = raw.match(EMOJI)?.[1] ?? (income ? "💰" : "🔁");
    const label = rule.name || nameOf(raw);

    return (
      <li key={rule.id}>
        <button
          type="button"
          onClick={() => {
            setAsking(false);
            setSheet({ kind: "rule", id: rule.id });
          }}
          className="flex w-full items-center gap-3 py-3 text-left"
        >
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg"
            style={{
              background: `color-mix(in srgb, ${income ? "var(--success)" : "var(--primary)"} 16%, var(--card))`,
            }}
          >
            {emoji}
          </span>

          <span className="min-w-0 flex-1">
            <b className="block truncate text-sm font-semibold">{label}</b>
            <span className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
              <CalendarSync
                aria-hidden
                strokeWidth={2.4}
                className={`h-4 w-4 shrink-0 ${rule.active && next ? "text-[var(--primary)]" : ""}`}
              />
              <span className="truncate">
                {x.every[rule.frequency]}
                {next && rule.active ? ` · ${showDate(next, bn)}` : ""}
              </span>
            </span>
          </span>

          <span className="shrink-0 text-right [font-variant-numeric:tabular-nums]">
            <span className="block text-[11px] text-[var(--muted)]">
              {!next ? x.ended : !rule.active ? x.paused : when(next)}
            </span>
            <b className={`block text-sm ${income ? "text-[var(--success)]" : ""}`}>
              {income ? "+" : "-"}
              {money(rule.amount)}
            </b>
          </span>
        </button>
      </li>
    );
  };

  const group = (title: string, list: RecurringRule[]) =>
    list.length === 0 ? null : (
      <section>
        <h2 className="mb-1 px-1 text-xs font-semibold text-[var(--muted)]">{title}</h2>
        <ul className="divide-y divide-[var(--border)] rounded-3xl border border-[var(--border)] bg-[var(--card)] px-4">
          {list.map(renderRow)}
        </ul>
      </section>
    );

  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-28">
      <PageHeader
        title={x.title}
        action={
          <button
            type="button"
            onClick={() => setSheet({ kind: "pick" })}
            className="flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white active:scale-95"
          >
            <Plus size={16} />
            {x.add}
          </button>
        }
      />

      {rules.length === 0 ? (
        <EmptyState
          scene={<DhakaScene />}
          title={x.emptyTitle}
          text={x.emptyBody}
          action={{ label: x.addFirst, onClick: () => setSheet({ kind: "pick" }) }}
        />
      ) : (
        <>
          {group(x.income, incomes)}
          {group(x.expense, expenses)}
          {group(x.inactive, idle)}
        </>
      )}

      {sheet && (
        <div className="fixed inset-0 z-[1000] flex items-end bg-black/40" onClick={() => setSheet(null)}>
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88dvh] w-full overflow-y-auto rounded-t-3xl bg-[var(--card)] p-5 pb-8"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold">
                {sheet.kind === "pick" ? x.pick : picked ? picked.name || nameOf(picked.category ?? picked.source) : ""}
              </h2>

              <button type="button" aria-label={x.close} onClick={() => setSheet(null)} className={arrow}>
                <X size={20} />
              </button>
            </div>

            {sheet.kind === "pick" && (
              <div className="space-y-2">
                {(["Income", "Expense"] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => {
                      setSheet(null);
                      setAdding(kind);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl border border-[var(--border)] p-4 text-left"
                  >
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-full text-lg"
                      style={{
                        background: `color-mix(in srgb, ${kind === "Income" ? "var(--success)" : "var(--primary)"} 16%, var(--card))`,
                      }}
                    >
                      {kind === "Income" ? "💰" : "🧾"}
                    </span>

                    <span className="min-w-0 flex-1">
                      <b className="block text-sm">{kind === "Income" ? x.income : x.expense}</b>
                      <span className="block text-xs text-[var(--muted)]">
                        {kind === "Income" ? x.incomeAbout : x.expenseAbout}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {sheet.kind === "rule" && picked && (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-[var(--background)] p-4 [font-variant-numeric:tabular-nums]">
                  <span className="text-sm text-[var(--muted)]">{x.every[picked.frequency]}</span>
                  <b className="text-lg">
                    {picked.type === "Income" ? "+" : "-"}
                    {money(picked.amount)}
                  </b>
                </div>

                {asking ? (
                  <div className="rounded-2xl bg-[var(--background)] p-4">
                    <p className="text-sm">{x.sure}</p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          deleteRecurringRule(picked.id);
                          setSheet(null);
                        }}
                        className="flex-1 rounded-full bg-red-600 py-3 text-sm font-semibold text-white"
                      >
                        {x.yes}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAsking(false)}
                        className="flex-1 rounded-full border border-[var(--border)] py-3 text-sm font-semibold"
                      >
                        {x.keep}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateRecurringRule(picked.id, { active: !picked.active });
                        setSheet(null);
                      }}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border)] py-3 text-sm font-semibold"
                    >
                      {picked.active ? <Pause size={16} /> : <Play size={16} />}
                      {picked.active ? x.pause : x.resume}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAsking(true)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border)] py-3 text-sm font-semibold text-red-600"
                    >
                      <Trash2 size={16} />
                      {x.remove}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {adding && <RecurringSheet kind={adding} onClose={() => setAdding(null)} />}
    </div>
  );
}
