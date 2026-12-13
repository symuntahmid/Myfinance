"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Copy, Share2 } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import { getTransactions } from "@/app/data/transactions";
import {
  accountName,
  getAccounts,
  getBalances,
  type Account,
} from "@/app/data/accounts";
import { getInvestments, type Investment } from "@/app/data/investments";
import { getDebts, type Debt } from "@/app/data/netWorth";
import { categoryLabel } from "@/app/data/categoryLabel";
import { incomeTax, type TaxGroup } from "@/app/data/tax";

const TEXT = {
  en: {
    title: "Return summary",
    sub: "Everything in one place for your tax return",
    back: "Back",
    year: "Income year",
    hero: "Income in this year",
    entries: "{n} entries",
    own: "You own",
    owe: "You owe",
    net: "Left after debts",
    incomeBy: "Where your income came from",
    noIncome:
      "No income saved for this year. Add your pay in Transactions so it shows here.",
    ownTitle: "What you own today",
    accounts: "Money in accounts",
    invests: "Savings and investments",
    noOwn: "Nothing added yet.",
    oweTitle: "What you owe today",
    noOwe: "No debts added.",
    total: "Total",
    taxTitle: "Tax on this income",
    group: "Who are you?",
    groups: {
      general: "General",
      woman65: "Woman or 65+",
      disabled: "Person with disability",
      fighter: "Freedom fighter",
    } as Record<TaxGroup, string>,
    estimate: "Estimated tax",
    tds: "Tax already cut (from your salary certificate)",
    toPay: "Still to pay",
    refund: "Paid more than the estimate",
    copy: "Copy",
    copied: "Copied",
    share: "Share",
    shareTitle: "My tax return summary",
    caution:
      "The app lists money you saved as Income. Your return may count it differently. What you own is today's value; the return asks for the value on 30 June. Check every number before you file.",
    open: "Open tax estimator",
    other: "Other income",
    lines: {
      head: "Tax return summary ({y})",
      income: "Income",
      owns: "What I own today",
      owes: "What I owe today",
      est: "Estimated tax",
      tds: "Tax already cut",
      pay: "Still to pay",
    },
  },
  bn: {
    title: "রিটার্নের সারসংক্ষেপ",
    sub: "কর রিটার্নের জন্য সব এক জায়গায়",
    back: "পেছনে",
    year: "আয়ের বছর",
    hero: "এই বছরের আয়",
    entries: "{n}টি এন্ট্রি",
    own: "আপনার আছে",
    owe: "আপনার দেনা",
    net: "ঋণ বাদে থাকে",
    incomeBy: "আয় এসেছে যেখান থেকে",
    noIncome:
      "এই বছরের কোনো আয় লেখা নেই। লেনদেনে আপনার আয় যোগ করুন, এখানে দেখা যাবে।",
    ownTitle: "আজ আপনার যা আছে",
    accounts: "অ্যাকাউন্টে টাকা",
    invests: "সঞ্চয় ও বিনিয়োগ",
    noOwn: "এখনও কিছু যোগ হয়নি।",
    oweTitle: "আজ আপনার যা দেনা",
    noOwe: "কোনো ঋণ যোগ করা নেই।",
    total: "মোট",
    taxTitle: "এই আয়ের কর",
    group: "আপনি কে?",
    groups: {
      general: "সাধারণ",
      woman65: "নারী বা ৬৫+",
      disabled: "প্রতিবন্ধী ব্যক্তি",
      fighter: "মুক্তিযোদ্ধা",
    } as Record<TaxGroup, string>,
    estimate: "আনুমানিক কর",
    tds: "আগে কাটা কর (বেতনের সার্টিফিকেট থেকে)",
    toPay: "আরও দিতে হবে",
    refund: "অনুমানের চেয়ে বেশি দেওয়া হয়েছে",
    copy: "কপি",
    copied: "কপি হয়েছে",
    share: "শেয়ার",
    shareTitle: "আমার কর রিটার্নের সারসংক্ষেপ",
    caution:
      "অ্যাপ আয় হিসেবে লেখা টাকা গুনেছে। রিটার্নে হিসাব আলাদা হতে পারে। যা আছে তা আজকের মূল্য; রিটার্নে ৩০ জুনের মূল্য চায়। জমা দেওয়ার আগে প্রতিটি সংখ্যা মিলিয়ে নিন।",
    open: "কর হিসাবের পাতা খুলুন",
    other: "অন্যান্য আয়",
    lines: {
      head: "কর রিটার্নের সারসংক্ষেপ ({y})",
      income: "আয়",
      owns: "আজ আমার যা আছে",
      owes: "আজ আমার যা দেনা",
      est: "আনুমানিক কর",
      tds: "আগে কাটা কর",
      pay: "আরও দিতে হবে",
    },
  },
};

const fill = (s: string, v: Record<string, string>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const GROUP_KEY = "myfinance-tax-group";
const TDS_KEY = "myfinance-tax-tds";

const card = "rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4";
const tint = (c: string) => `color-mix(in srgb, ${c} 16%, var(--card))`;

type Row = { label: string; value: number; emoji?: string };

function List({ rows }: { rows: Row[] }) {
  return (
    <ul className="divide-y divide-[var(--border)] text-sm [font-variant-numeric:tabular-nums]">
      {rows.map((r, i) => (
        <li key={i} className="flex items-center justify-between gap-3 py-2">
          <span className="min-w-0 truncate">
            {r.emoji ? `${r.emoji} ` : ""}
            {r.label}
          </span>
          <b className="shrink-0">{formatCurrency(r.value)}</b>
        </li>
      ))}
    </ul>
  );
}

export default function ReturnSummaryPage() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const bn = lang === "bn";
  const x = TEXT[lang];

  const [txs, setTxs] = useState<ReturnType<typeof getTransactions>>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [invests, setInvests] = useState<Investment[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [group, setGroup] = useState<TaxGroup>("general");
  const [tds, setTds] = useState("");
  const [pick, setPick] = useState<"last" | "now">("last");
  const [said, setSaid] = useState("");

  useEffect(() => {
    const load = () => {
      setTxs(getTransactions());
      setAccounts(getAccounts());
      setBalances(getBalances());
      setInvests(getInvestments());
      setDebts(getDebts());
    };

    const loadSaved = () => {
      try {
        const g = localStorage.getItem(GROUP_KEY) as TaxGroup | null;

        if (g && ["general", "woman65", "disabled", "fighter"].includes(g))
          setGroup(g);
        setTds(localStorage.getItem(TDS_KEY) ?? "");
      } catch {}
    };

    load();
    loadSaved();

    const ev = ["transactionsUpdated", "accountsUpdated", "debtsUpdated"];

    ev.forEach((e) => window.addEventListener(e, load));

    return () => ev.forEach((e) => window.removeEventListener(e, load));
  }, []);

  /* income year: 1 Jul to 30 Jun */
  const today = new Date();
  const curStart =
    today.getMonth() >= 6 ? today.getFullYear() : today.getFullYear() - 1;
  const start = pick === "last" ? curStart - 1 : curStart;
  const from = `${start}-07-01`;
  const to = `${start + 1}-06-30`;
  const yearLabel = bn
    ? `জুলাই ${start} – জুন ${start + 1}`
    : `Jul ${start} – Jun ${start + 1}`;
  const nowLabel = bn
    ? `জুলাই ${curStart} থেকে আজ`
    : `Jul ${curStart} until today`;

  const incomeTx = txs.filter(
    (t) => t.type === "Income" && t.date >= from && t.date <= to,
  );
  const byCat: Record<string, number> = {};

  incomeTx.forEach((t) => {
    const k = t.category?.trim() || "";

    byCat[k] = (byCat[k] || 0) + t.amount;
  });

  const incomeRows: Row[] = Object.entries(byCat)
    .map(([k, v]) => ({
      label: k ? categoryLabel(k, lang) : x.other,
      value: Math.round(v),
    }))
    .sort((a, b) => b.value - a.value);
  const income = incomeRows.reduce((s, r) => s + r.value, 0);

  const accountRows: Row[] = accounts
    .map((a) => ({
      label: accountName(a, lang),
      value: Math.round(balances[a.id] ?? 0),
      emoji: a.emoji,
    }))
    .filter((r) => r.value !== 0);
  const investRows: Row[] = invests
    .map((i) => ({
      label: i.name,
      value: Math.round(Number(i.currentValue) || 0),
    }))
    .filter((r) => r.value > 0);
  const debtRows: Row[] = debts
    .map((d) => ({
      label: d.name,
      value: Math.round(d.amount),
      emoji: d.emoji,
    }))
    .filter((r) => r.value > 0);

  const sum = (r: Row[]) => r.reduce((s, v) => s + v.value, 0);
  const own = sum(accountRows) + sum(investRows);
  const owe = sum(debtRows);

  const tdsNum = Number(tds) || 0;
  const est = incomeTax(income, group, false).tax;
  const diff = est - tdsNum;

  const text = () => {
    const l = x.lines;
    const row = (r: Row) => `  ${r.label}: ${formatCurrency(r.value)}`;

    return [
      fill(l.head, { y: yearLabel }),
      "",
      `${l.income}: ${formatCurrency(income)}`,
      ...incomeRows.map(row),
      "",
      `${l.owns}: ${formatCurrency(own)}`,
      ...accountRows.map(row),
      ...investRows.map(row),
      "",
      `${l.owes}: ${formatCurrency(owe)}`,
      ...debtRows.map(row),
      "",
      `${l.est}: ${formatCurrency(est)}`,
      tdsNum ? `${l.tds}: ${formatCurrency(tdsNum)}` : "",
      tdsNum ? `${l.pay}: ${formatCurrency(Math.max(diff, 0))}` : "",
    ]
      .filter((v, i, a) => v !== "" || a[i - 1] !== "")
      .join("\n");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setSaid(x.copied);
      setTimeout(() => setSaid(""), 1800);
    } catch {}
  };

  const share = async () => {
    try {
      if (navigator.share)
        await navigator.share({ title: x.shareTitle, text: text() });
      else await copy();
    } catch {}
  };

  return (
    <div className="space-y-4 pb-44">
      <div className="flex items-center gap-3">
        <Link
          href="/tax"
          aria-label={x.back}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)]"
        >
          <ChevronLeft size={20} />
        </Link>

        <div className="min-w-0">
          <h1 className="text-xl font-bold">{x.title}</h1>
          <p className="truncate text-sm text-[var(--muted)]">{x.sub}</p>
        </div>
      </div>

      {/* year */}
      <div>
        <p className="mb-2 text-xs font-bold text-[var(--muted)]">{x.year}</p>

        <div className="grid grid-cols-2 gap-2">
          {(
            [
              [
                "last",
                bn
                  ? `জুলাই ${curStart - 1} – জুন ${curStart}`
                  : `Jul ${curStart - 1} – Jun ${curStart}`,
              ],
              ["now", nowLabel],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setPick(k)}
              className={`rounded-2xl border px-3 py-2.5 text-sm font-bold ${
                pick === k
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-[var(--card)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* hero */}
      <section className="rounded-3xl bg-[var(--forest)] p-5 text-[var(--on-forest)]">
        <p className="text-sm opacity-80">{x.hero}</p>
        <p className="mt-1 text-4xl font-bold [font-variant-numeric:tabular-nums]">
          {formatCurrency(income)}
        </p>
        <p className="mt-1 text-xs opacity-80">
          {fill(x.entries, { n: String(incomeTx.length) })}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            [x.own, own],
            [x.owe, owe],
            [x.net, own - owe],
          ].map(([l, v]) => (
            <div
              key={l as string}
              className="rounded-2xl bg-white/10 px-2.5 py-2"
            >
              <p className="text-[11px] opacity-80">{l}</p>
              <p className="text-sm font-bold [font-variant-numeric:tabular-nums]">
                {formatCurrency(v as number)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* income by source */}
      <section className={card}>
        <p className="mb-2 flex items-center gap-2 text-base font-bold">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ background: tint("var(--success)") }}
          >
            💼
          </span>
          {x.incomeBy}
        </p>

        {incomeRows.length ? (
          <>
            <List rows={incomeRows} />
            <p className="mt-1 flex justify-between border-t border-[var(--border)] pt-2 text-sm font-bold">
              <span>{x.total}</span>
              <span className="[font-variant-numeric:tabular-nums]">
                {formatCurrency(income)}
              </span>
            </p>
          </>
        ) : (
          <p className="text-sm text-[var(--muted)]">{x.noIncome}</p>
        )}
      </section>

      {/* own */}
      <section className={card}>
        <p className="mb-2 flex items-center gap-2 text-base font-bold">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ background: tint("var(--gold)") }}
          >
            🏦
          </span>
          {x.ownTitle}
        </p>

        {accountRows.length + investRows.length === 0 && (
          <p className="text-sm text-[var(--muted)]">{x.noOwn}</p>
        )}

        {accountRows.length > 0 && (
          <>
            <p className="mt-1 text-xs font-bold text-[var(--muted)]">
              {x.accounts}
            </p>
            <List rows={accountRows} />
          </>
        )}

        {investRows.length > 0 && (
          <>
            <p className="mt-3 text-xs font-bold text-[var(--muted)]">
              {x.invests}
            </p>
            <List rows={investRows} />
          </>
        )}
      </section>

      {/* owe */}
      <section className={card}>
        <p className="mb-2 flex items-center gap-2 text-base font-bold">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ background: tint("var(--primary)") }}
          >
            📋
          </span>
          {x.oweTitle}
        </p>

        {debtRows.length ? (
          <List rows={debtRows} />
        ) : (
          <p className="text-sm text-[var(--muted)]">{x.noOwe}</p>
        )}
      </section>

      {/* tax */}
      <section className={card + " space-y-3"}>
        <p className="text-base font-bold">{x.taxTitle}</p>

        <div>
          <p className="mb-2 text-xs font-bold text-[var(--muted)]">
            {x.group}
          </p>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(x.groups) as TaxGroup[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGroup(g);

                  try {
                    localStorage.setItem(GROUP_KEY, g);
                  } catch {}
                }}
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                  group === g
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)]"
                }`}
              >
                {x.groups[g]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-between text-sm">
          <span>{x.estimate}</span>
          <b className="[font-variant-numeric:tabular-nums]">
            {formatCurrency(est)}
          </b>
        </div>

        <label className="block text-sm">
          <span className="mb-1 block font-semibold">{x.tds}</span>
          <input
            inputMode="numeric"
            value={tds}
            onChange={(e) => {
              const v = e.target.value.replace(/[^\d]/g, "");

              setTds(v);

              try {
                localStorage.setItem(TDS_KEY, v);
              } catch {}
            }}
            placeholder="৳"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-base font-semibold outline-none focus:border-[var(--primary)]"
          />
        </label>

        {tdsNum > 0 && (
          <p
            className="rounded-2xl px-4 py-3 text-sm font-bold"
            style={{
              background: tint(diff > 0 ? "var(--gold)" : "var(--success)"),
            }}
          >
            {diff > 0
              ? `${x.toPay}: ${formatCurrency(diff)}`
              : `${x.refund}: ${formatCurrency(-diff)}`}
          </p>
        )}

        <Link
          href="/tax"
          className="block text-sm font-bold text-[var(--primary)] underline"
        >
          {x.open}
        </Link>
      </section>

      <p className="px-1 text-center text-[11px] text-[var(--muted)]">
        {x.caution}
      </p>

      {/* actions */}
      <div className="fixed inset-x-4 bottom-24 z-30 mx-auto lg:bottom-6 lg:left-[19rem] flex max-w-md gap-2">
        <button
          type="button"
          onClick={copy}
          className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] py-3.5 text-sm font-bold shadow-lg"
        >
          <Copy size={16} /> {said || x.copy}
        </button>

        <button
          type="button"
          onClick={share}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--gold)] py-3.5 text-sm font-bold text-[#14211B] shadow-lg"
        >
          <Share2 size={16} /> {x.share}
        </button>
      </div>
    </div>
  );
}
