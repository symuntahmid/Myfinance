"use client";

import { useEffect, useState } from "react";
import { Pause, Play, Plus, Repeat, Trash2 } from "lucide-react";

import TransactionForm from "@/app/components/TransactionForm";
import { useLanguage } from "@/app/context/LanguageContext";
import {
  deleteRecurringRule,
  getRecurringRules,
  nextDate,
  RecurringRule,
  runRecurring,
  updateRecurringRule,
} from "@/app/data/recurring";
import { formatCurrency } from "@/app/utils/currency";

const TEXT = {
  en: {
    title: "Recurring",
    sub: "Salary, rent, bills and savings that repeat. They are added for you on the day.",
    add: "Add recurring",
    income: "Income",
    expense: "Expense",
    next: "Next",
    ended: "Finished",
    paused: "Paused",
    pause: "Pause",
    resume: "Resume",
    remove: "Delete",
    sure: "Delete this? Entries already made stay.",
    yes: "Yes, delete",
    no: "Keep",
    emptyTitle: "Nothing repeats yet",
    emptyBody: "Add your salary or monthly rent once. We will add it every time it is due.",
    every: { weekly: "Every week", biweekly: "Every 2 weeks", monthly: "Every month", yearly: "Every year" },
  },
  bn: {
    title: "নিয়মিত",
    sub: "বেতন, ভাড়া, বিল আর সঞ্চয় যা বারবার আসে। নির্দিষ্ট দিনে নিজে থেকে যোগ হবে।",
    add: "নিয়মিত যোগ করুন",
    income: "আয়",
    expense: "খরচ",
    next: "পরবর্তী",
    ended: "শেষ",
    paused: "বন্ধ আছে",
    pause: "বন্ধ করুন",
    resume: "চালু করুন",
    remove: "মুছুন",
    sure: "মুছবেন? আগে যোগ হওয়া এন্ট্রি থেকে যাবে।",
    yes: "হ্যাঁ, মুছুন",
    no: "রাখুন",
    emptyTitle: "এখনো কিছু নিয়মিত নেই",
    emptyBody: "বেতন বা মাসিক ভাড়া একবার যোগ করুন। সময় হলেই আমরা যোগ করে দেব।",
    every: { weekly: "প্রতি সপ্তাহে", biweekly: "প্রতি ২ সপ্তাহে", monthly: "প্রতি মাসে", yearly: "প্রতি বছর" },
  },
} as const;

function showDate(date: string, bn: boolean) {
  const [y, m, d] = date.split("-").map(Number);

  return new Date(y, m - 1, d).toLocaleDateString(bn ? "bn-BD-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function RecurringPage() {
  const { language } = useLanguage();
  const bn = language === "bn";
  const x = TEXT[bn ? "bn" : "en"];

  const [rules, setRules] = useState<RecurringRule[]>([]);
  const [adding, setAdding] = useState<"Income" | "Expense" | null>(null);
  const [asking, setAsking] = useState<string | null>(null);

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

  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-24">
      <header>
        <h1 className="text-xl font-bold">{x.title}</h1>
        <p className="text-sm text-[var(--muted)]">{x.sub}</p>
      </header>

      <div className="grid grid-cols-2 gap-2">
        {(["Income", "Expense"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => setAdding(kind)}
            className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] py-3 text-sm font-bold text-[var(--primary)]"
          >
            <Plus size={16} />
            {kind === "Income" ? x.income : x.expense}
          </button>
        ))}
      </div>

      {rules.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] p-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--background)] text-[var(--primary)]">
            <Repeat size={22} />
          </span>
          <p className="mt-3 text-sm font-bold">{x.emptyTitle}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">{x.emptyBody}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {rules.map((rule) => {
            const next = nextDate(rule);
            const income = rule.type === "Income";
            const label = (rule.category ?? rule.source).replace(/^\p{Extended_Pictographic}️?\s*/u, "");

            return (
              <li
                key={rule.id}
                className={`rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 ${
                  rule.active && next ? "" : "opacity-70"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{label}</p>
                    <p className="text-xs text-[var(--muted)]">{x.every[rule.frequency]}</p>
                  </div>

                  <p
                    className="shrink-0 text-base font-bold"
                    style={{ color: income ? "var(--success)" : "var(--foreground)" }}
                  >
                    {income ? "+" : "-"}
                    {formatCurrency(rule.amount)}
                  </p>
                </div>

                <p className="mt-2 text-xs text-[var(--muted)]">
                  {!next
                    ? x.ended
                    : !rule.active
                      ? x.paused
                      : `${x.next}: ${showDate(next, bn)}`}
                </p>

                {asking === rule.id ? (
                  <div className="mt-3 rounded-xl bg-[var(--background)] p-3">
                    <p className="text-xs">{x.sure}</p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          deleteRecurringRule(rule.id);
                          setAsking(null);
                        }}
                        className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white"
                      >
                        {x.yes}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAsking(null)}
                        className="rounded-full border border-[var(--border)] px-4 py-1.5 text-xs font-semibold"
                      >
                        {x.no}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateRecurringRule(rule.id, { active: !rule.active })}
                      className="flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold"
                    >
                      {rule.active ? <Pause size={13} /> : <Play size={13} />}
                      {rule.active ? x.pause : x.resume}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAsking(rule.id)}
                      className="flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-red-600"
                    >
                      <Trash2 size={13} />
                      {x.remove}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {adding && (
        <TransactionForm
          open
          type={adding}
          startRepeating
          onClose={() => {
            setAdding(null);
            runRecurring();
            setRules(getRecurringRules());
          }}
        />
      )}
    </div>
  );
}
