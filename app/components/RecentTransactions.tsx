"use client";

import EmptyAdd from "@/app/components/EmptyAdd";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, X } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import { getTransactions, type Transaction } from "../data/transactions";
import { quickExpenseCategories } from "@/app/data/quickAdd";
import { getReceipts } from "@/app/data/receipts";
import { accountName, getAccounts } from "@/app/data/accounts";
import { todayLocal } from "@/app/utils/date";

/* A soft tint for each kind of entry, like the icon circles in the best money apps. */
const TINTS = ["#10a37f", "#2b8be0", "#7c5ce0", "#e8823a", "#e0507a", "#d4a017"];

const tintOf = (text: string) => {
  let sum = 0;

  for (const ch of text) sum += ch.codePointAt(0) ?? 0;

  return TINTS[sum % TINTS.length];
};

const WORDS = {
  en: { today: "Today", yesterday: "Yesterday" },
  bn: { today: "আজ", yesterday: "গতকাল" },
} as const;

const SIGN: Record<Transaction["type"], string> = {
  Income: "+",
  Expense: "-",
  Investment: "-",
  Transfer: "",
};

export default function RecentTransactions() {
  const { t, language } = useLanguage();

  const [items, setItems] = useState<Transaction[]>([]);
  const [receipts, setReceipts] = useState<Record<string, string>>({});
  const [viewing, setViewing] = useState<string | null>(null);
  const [when, setWhen] = useState<Record<string, string>>({});

  /* Show the account in the person's language, like "ব্যাংক" for Bank. */
  const sourceText = (source: string) => {
    const found = getAccounts().find((a) => a.source === source);

    return found
      ? accountName(found, language === "bn" ? "bn" : "en")
      : source.replace(/^[^\p{L}\p{N}]+/u, "");
  };

  useEffect(() => {
    const refresh = () => {
      setReceipts(getReceipts());
      const lang = language === "bn" ? "bn" : "en";
      const today = todayLocal();
      const [ty, tm, td] = today.split("-").map(Number);
      const yesterday = new Date(ty, tm - 1, td - 1);
      const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
      const dayText = (date: string) => {
        const day = String(date).slice(0, 10);

        if (day === today) return WORDS[lang].today;
        if (day === yKey) return WORDS[lang].yesterday;

        return new Date(`${day}T00:00:00`).toLocaleDateString(lang === "bn" ? "bn-BD-u-nu-latn" : "en-US", {
          day: "numeric",
          month: "short",
        });
      };
      const top = [...getTransactions()]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.id - a.id)
          .slice(0, 3);

      setItems(top);
      setWhen(Object.fromEntries(top.map((item) => [String(item.id), dayText(item.date)])));
    };

    refresh();

    const events = ["transactionsUpdated", "currencyUpdated", "languageUpdated", "receiptsUpdated"];

    events.forEach((name) => window.addEventListener(name, refresh));

    return () =>
      events.forEach((name) => window.removeEventListener(name, refresh));
  }, [language]);

  const labelOf = (item: Transaction) => {
    const raw = item.category?.trim() || item.type;
    const found = quickExpenseCategories.find((c) => c.value === raw);

    return found
      ? { emoji: found.emoji, text: found[language] }
      : {
          emoji: item.type === "Income" ? "💰" : "💸",
          text: raw.replace(/^[^\p{L}\p{N}]+/u, ""),
        };
  };

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 pb-1.5 pt-3.5">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="text-base font-bold">{t("recentTransactions")}</h2>

        <Link
          href="/money/transactions"
          className="text-sm font-semibold text-[var(--primary)]"
        >
          {t("viewAll")}
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyAdd text={t("noTransactionsYet")} />
      ) : (
        <ul className="divide-y divide-[var(--border)]/60">
          {items.map((item) => {
            const label = labelOf(item);

            return (
              <li key={item.id} className="flex items-center gap-3 py-2.5">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl"
                  style={{ background: `color-mix(in srgb, ${tintOf(label.text)} 16%, var(--card))` }}
                >
                  {label.emoji}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold leading-tight">
                    {label.text}
                  </p>

                  <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                    {sourceText(item.source)} • {when[String(item.id)]}
                  </p>
                </div>

                {receipts[String(item.id)] && (
                  <button
                    type="button"
                    aria-label="receipt"
                    onClick={() => setViewing(receipts[String(item.id)])}
                    className="shrink-0 text-[var(--muted)]"
                  >
                    <Camera size={15} />
                  </button>
                )}

                <span
                  className={`shrink-0 text-[15px] font-bold [font-variant-numeric:tabular-nums] ${
                    item.type === "Income" ? "text-[var(--success)]" : ""
                  }`}
                >
                  {SIGN[item.type]}
                  {formatCurrency(item.amount)}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {viewing && (
        <div
          className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setViewing(null)}
        >
          <button type="button" aria-label="close" className="absolute right-4 top-4 text-white">
            <X size={26} />
          </button>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={viewing} alt="" className="max-h-full max-w-full rounded-xl" />
        </div>
      )}
    </section>
  );
}
