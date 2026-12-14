"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { accountName, getAccounts } from "@/app/data/accounts";
import { quickExpenseCategories } from "@/app/data/quickAdd";
import { addRecurringRule, RepeatFrequency, runRecurring } from "@/app/data/recurring";
import { formatCurrency } from "@/app/utils/currency";
import { todayLocal } from "@/app/utils/date";

type Kind = "Income" | "Expense";

export const INCOME_CATEGORIES = [
  { value: "💼 Salary", emoji: "💼", en: "Salary", bn: "বেতন" },
  { value: "💻 Freelancing", emoji: "💻", en: "Freelance", bn: "ফ্রিল্যান্স" },
  { value: "🏢 Business", emoji: "🏢", en: "Business", bn: "ব্যবসা" },
  { value: "🏠 Rental Income", emoji: "🏠", en: "Rent received", bn: "ভাড়া পাওয়া" },
  { value: "💰 Pocket Money", emoji: "💰", en: "Pocket money", bn: "হাতখরচ" },
  { value: "🏦 Interest", emoji: "🏦", en: "Interest", bn: "সুদ" },
  { value: "📦 Others", emoji: "📦", en: "Other", bn: "অন্যান্য" },
];

const REPEATS: { value: RepeatFrequency; en: string; bn: string }[] = [
  { value: "weekly", en: "Weekly", bn: "সাপ্তাহিক" },
  { value: "biweekly", en: "2 weeks", bn: "২ সপ্তাহ" },
  { value: "monthly", en: "Monthly", bn: "মাসিক" },
  { value: "yearly", en: "Yearly", bn: "বার্ষিক" },
];

const TEXT = {
  en: {
    titleIncome: "New repeating income",
    titleExpense: "New repeating expense",
    amount: "Amount",
    category: "What is it?",
    account: "Which account?",
    repeat: "How often?",
    start: "First date",
    name: "Name (optional)",
    namePlaceholder: "Like Flat rent or Netflix",
    save: "Save",
    close: "Close",
    hintIncome: "It will be added to your income on each date.",
    hintExpense: "It will be added to your spending on each date.",
  },
  bn: {
    titleIncome: "নতুন নিয়মিত আয়",
    titleExpense: "নতুন নিয়মিত খরচ",
    amount: "টাকার পরিমাণ",
    category: "এটা কী?",
    account: "কোন অ্যাকাউন্ট?",
    repeat: "কত দিন পরপর?",
    start: "প্রথম তারিখ",
    name: "নাম (ঐচ্ছিক)",
    namePlaceholder: "যেমন বাসা ভাড়া বা নেটফ্লিক্স",
    save: "সংরক্ষণ",
    close: "বন্ধ করুন",
    hintIncome: "প্রতিবার নির্দিষ্ট দিনে আপনার আয়ে যোগ হবে।",
    hintExpense: "প্রতিবার নির্দিষ্ট দিনে আপনার খরচে যোগ হবে।",
  },
} as const;

export default function RecurringSheet({
  kind,
  onClose,
}: {
  kind: Kind;
  onClose: () => void;
}) {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const income = kind === "Income";
  const categories = income ? INCOME_CATEGORIES : quickExpenseCategories;
  const accounts = getAccounts();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(categories[0].value);
  const [source, setSource] = useState(accounts[0]?.source ?? "💵 Cash");
  const [frequency, setFrequency] = useState<RepeatFrequency>("monthly");
  const [startDate, setStartDate] = useState(todayLocal());
  const [name, setName] = useState("");

  const value = Number(amount);
  const ready = value > 0 && startDate !== "";
  const accent = income ? "var(--success)" : "var(--primary)";
  const symbol = formatCurrency(0).replace(/[\d.,\s-]/g, "");

  const chip = (on: boolean) =>
    `rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${
      on
        ? "border-transparent text-white"
        : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"
    }`;

  function save() {
    if (!ready) return;

    addRecurringRule({
      type: kind,
      amount: value,
      source,
      category,
      name: name.trim() || undefined,
      note: name.trim() || undefined,
      frequency,
      startDate,
    });

    runRecurring();
    window.dispatchEvent(new Event("transactionsUpdated"));
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-end bg-black/40" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-[var(--card)] p-5 pb-8"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">{income ? x.titleIncome : x.titleExpense}</h2>

          <button
            type="button"
            aria-label={x.close}
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full active:bg-[var(--background)]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-[var(--background)] px-4 py-5 text-center">
          <label className="text-xs text-[var(--muted)]" htmlFor="rec-amount">
            {x.amount}
          </label>

          <div className="mt-1 flex items-center justify-center gap-1.5">
            <span className="text-3xl font-bold" style={{ color: accent }}>
              {symbol}
            </span>

            <input
              id="rec-amount"
              inputMode="decimal"
              autoFocus
              value={amount}
              placeholder="0"
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"))}
              className="w-40 bg-transparent text-center text-4xl font-bold outline-none [font-variant-numeric:tabular-nums]"
            />
          </div>
        </div>

        <p className="mb-2 mt-5 text-xs font-semibold text-[var(--muted)]">{x.category}</p>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategory(c.value)}
              className={chip(category === c.value)}
              style={category === c.value ? { background: accent } : undefined}
            >
              {c.emoji} {c[lang]}
            </button>
          ))}
        </div>

        <p className="mb-2 mt-5 text-xs font-semibold text-[var(--muted)]">{x.account}</p>
        <div className="flex flex-wrap gap-2">
          {accounts.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setSource(a.source)}
              className={chip(source === a.source)}
              style={source === a.source ? { background: accent } : undefined}
            >
              {a.emoji} {accountName(a, lang)}
            </button>
          ))}
        </div>

        <p className="mb-2 mt-5 text-xs font-semibold text-[var(--muted)]">{x.repeat}</p>
        <div className="grid grid-cols-4 gap-1 rounded-full bg-[var(--background)] p-1">
          {REPEATS.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setFrequency(r.value)}
              className={`rounded-full py-2 text-xs font-semibold ${
                frequency === r.value ? "text-white" : "text-[var(--muted)]"
              }`}
              style={frequency === r.value ? { background: accent } : undefined}
            >
              {r[lang]}
            </button>
          ))}
        </div>

        <label className="mt-5 block">
          <span className="mb-1 block text-xs font-semibold text-[var(--muted)]">{x.name}</span>
          <input
            value={name}
            maxLength={40}
            placeholder={x.namePlaceholder}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none"
          />
        </label>

        <label className="mt-3 block">
          <span className="mb-1 block text-xs font-semibold text-[var(--muted)]">{x.start}</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none"
          />
        </label>

        <p className="mt-4 text-xs text-[var(--muted)]">{income ? x.hintIncome : x.hintExpense}</p>

        <button
          type="button"
          disabled={!ready}
          onClick={save}
          className="mt-4 w-full rounded-full py-3.5 text-sm font-semibold text-white disabled:opacity-40"
          style={{ background: accent }}
        >
          {x.save}
        </button>
      </div>
    </div>
  );
}
