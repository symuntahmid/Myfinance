"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  HandCoins,
  Landmark,
  PiggyBank,
  Scale,
  Target,
  type LucideIcon,
} from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import { addDebt } from "@/app/data/netWorth";
import { addGoal } from "@/app/data/goals";
import { fixedDeposit, loanEmi, monthlyForGoal, monthlySavings } from "@/app/data/calc";

type Kind = "emi" | "compare" | "dps" | "fdr" | "goal";

const TEXT = {
  en: {
    title: "Calculators",
    welcome: "Know the number before you decide",
    feat: "Loan calculator",
    featHint: "See your monthly payment in seconds",
    loans: "Loans",
    savings: "Savings and deposits",
    tiles: {
      emi: "Loan payment",
      compare: "Compare two loans",
      dps: "Monthly savings (DPS)",
      fdr: "Fixed deposit (FDR)",
      goal: "Reach a goal",
    },
    amount: "Loan amount",
    rate: "Interest a year",
    years: "Years",
    deposit: "Save each month",
    lump: "Money to deposit",
    target: "Goal amount",
    tax: "Tax on interest",
    taxHint: "Ask your bank for the exact rate",
    monthly: "You pay each month",
    total: "Total you pay back",
    interest: "Interest (the extra cost)",
    principal: "Loan",
    final: "You get at the end",
    put: "You put in",
    earned: "Interest earned",
    taxPaid: "Tax taken",
    needed: "Save each month",
    toDebt: "Add to my debts",
    toGoal: "Save as a goal",
    added: "Added. Open it from the Debts page.",
    addedGoal: "Added to your goals.",
    offerA: "Offer A",
    offerB: "Offer B",
    cheaper: "{x} costs ৳ {a} less in interest",
    same: "Both cost about the same",
    perYear: "{y} years",
    note: "These are estimates. Your bank's real offer can differ with fees and rules.",
    goalName: "My goal",
    debtName: "New loan",
    percent: "%",
    quarter: "Interest added every 3 months",
  },
  bn: {
    title: "ক্যালকুলেটর",
    welcome: "সিদ্ধান্তের আগে সংখ্যাটা জেনে নিন",
    feat: "ঋণ ক্যালকুলেটর",
    featHint: "মাসিক কিস্তি এক নিমিষে দেখুন",
    loans: "ঋণ",
    savings: "সঞ্চয় ও জমা",
    tiles: {
      emi: "ঋণের কিস্তি",
      compare: "দুই ঋণ তুলনা",
      dps: "মাসিক সঞ্চয় (ডিপিএস)",
      fdr: "এফডিআর",
      goal: "লক্ষ্যে পৌঁছান",
    },
    amount: "ঋণের অংক",
    rate: "বছরে সুদ",
    years: "বছর",
    deposit: "প্রতি মাসে জমা",
    lump: "জমার অংক",
    target: "লক্ষ্যের অংক",
    tax: "সুদের ওপর কর",
    taxHint: "সঠিক হার ব্যাংক থেকে জেনে নিন",
    monthly: "প্রতি মাসে দেবেন",
    total: "মোট ফেরত দেবেন",
    interest: "সুদ (বাড়তি খরচ)",
    principal: "ঋণ",
    final: "শেষে পাবেন",
    put: "আপনি দিলেন",
    earned: "সুদ পেলেন",
    taxPaid: "কর কাটল",
    needed: "প্রতি মাসে জমান",
    toDebt: "আমার ঋণে যোগ করুন",
    toGoal: "লক্ষ্য হিসেবে রাখুন",
    added: "যোগ হয়েছে। ঋণ পাতায় দেখুন।",
    addedGoal: "লক্ষ্যে যোগ হয়েছে।",
    offerA: "প্রস্তাব ক",
    offerB: "প্রস্তাব খ",
    cheaper: "{x}-এ সুদ ৳ {a} কম",
    same: "দুটোর খরচ প্রায় সমান",
    perYear: "{y} বছর",
    note: "এগুলো আনুমানিক। ব্যাংকের আসল প্রস্তাব ফি ও নিয়মে আলাদা হতে পারে।",
    goalName: "আমার লক্ষ্য",
    debtName: "নতুন ঋণ",
    percent: "%",
    quarter: "প্রতি ৩ মাসে সুদ যোগ হয়",
  },
} as const;

const TILES: { kind: Kind; icon: LucideIcon; color: string; section: "loans" | "savings" }[] = [
  { kind: "emi", icon: HandCoins, color: "#4C7DD9", section: "loans" },
  { kind: "compare", icon: Scale, color: "#8A5CD6", section: "loans" },
  { kind: "dps", icon: PiggyBank, color: "#D9A441", section: "savings" },
  { kind: "fdr", icon: Landmark, color: "#2FA67A", section: "savings" },
  { kind: "goal", icon: Target, color: "#E0676F", section: "savings" },
];

const tint = (color: string) => `color-mix(in srgb, ${color} 16%, var(--card))`;

const digits = (v: string) => Number(v.replace(/[^\d.]/g, "")) || 0;
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/* a number box with a slider underneath */

function Field({
  label,
  value,
  onChange,
  min,
  max,
  step,
  suffix,
  money,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  money?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-[var(--muted)]">{label}</label>

        <div className="flex items-center gap-1 rounded-xl bg-[var(--background)] px-3 py-1.5">
          {money && <span className="text-sm font-bold">৳</span>}

          <input
            inputMode="decimal"
            value={value ? String(value) : ""}
            onChange={(e) => onChange(digits(e.target.value))}
            aria-label={label}
            className="w-24 bg-transparent text-right text-base font-bold outline-none [font-variant-numeric:tabular-nums]"
          />

          {suffix && <span className="text-sm font-bold">{suffix}</span>}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={Math.max(max, value)}
        step={step}
        value={Math.min(value, Math.max(max, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="mt-3 w-full accent-[var(--primary)]"
      />
    </div>
  );
}

/* the big answer card */

function Answer({
  label,
  value,
  parts,
  children,
}: {
  label: string;
  value: string;
  parts: { label: string; value: number; color: string }[];
  children?: ReactNode;
}) {
  const sum = parts.reduce((s, p) => s + p.value, 0) || 1;

  return (
    <section className="rounded-3xl bg-[var(--forest)] p-5 text-[var(--on-forest)]">
      <p className="text-sm opacity-75">{label}</p>

      <p className="text-[38px] font-bold leading-tight tracking-tight [font-variant-numeric:tabular-nums]">{value}</p>

      <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-white/15">
        {parts.map((p) => (
          <span key={p.label} style={{ width: `${(Math.max(p.value, 0) / sum) * 100}%`, background: p.color }} />
        ))}
      </div>

      <ul className="mt-3 space-y-1.5">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <i className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
              {p.label}
            </span>

            <b className="[font-variant-numeric:tabular-nums]">{formatCurrency(p.value)}</b>
          </li>
        ))}
      </ul>

      {children}
    </section>
  );
}

const act =
  "mt-4 w-full rounded-2xl bg-[var(--gold)] px-5 py-3 text-sm font-bold text-[#14211B] active:scale-[0.98]";

export default function CalculatorsPage() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];

  const [view, setView] = useState<Kind | null>(null);
  const [said, setSaid] = useState("");

  // shared starting numbers, one set per calculator
  const [amount, setAmount] = useState(500000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(3);
  const [rateB, setRateB] = useState(14);
  const [yearsB, setYearsB] = useState(3);
  const [deposit, setDeposit] = useState(5000);
  const [dpsRate, setDpsRate] = useState(8);
  const [dpsYears, setDpsYears] = useState(5);
  const [lump, setLump] = useState(100000);
  const [fdrRate, setFdrRate] = useState(9);
  const [fdrYears, setFdrYears] = useState(2);
  const [tax, setTax] = useState(10);
  const [target, setTarget] = useState(1000000);
  const [goalRate, setGoalRate] = useState(6);
  const [goalYears, setGoalYears] = useState(5);

  const open = (kind: Kind | null) => {
    setView(kind);
    setSaid("");
  };

  const A = loanEmi(amount, rate, years);
  const B = loanEmi(amount, rateB, yearsB);
  const dps = monthlySavings(deposit, dpsRate, dpsYears, tax);
  const fdr = fixedDeposit(lump, fdrRate, fdrYears, 4, tax);
  const goal = monthlyForGoal(target, goalRate, goalYears);

  const GREEN = "#7BD6A8";
  const GOLD = "#D9B76A";
  const ROSE = "#F09A9A";

  /* ---------- the list ---------- */

  if (view === null) {
    const section = (id: "loans" | "savings") => (
      <section>
        <h2 className="mb-2 text-base font-bold">{id === "loans" ? x.loans : x.savings}</h2>

        <div className="grid grid-cols-3 gap-3">
          {TILES.filter((t) => t.section === id).map((t) => (
            <button
              key={t.kind}
              type="button"
              onClick={() => open(t.kind)}
              className="flex flex-col items-center gap-2 rounded-2xl px-2 py-4 text-center active:scale-95"
              style={{ background: tint(t.color) }}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--card)]" style={{ color: t.color }}>
                <t.icon size={22} aria-hidden="true" />
              </span>

              <span className="text-xs font-bold leading-tight">{x.tiles[t.kind]}</span>
            </button>
          ))}
        </div>
      </section>
    );

    return (
      <div className="space-y-5 pb-24">
        <div>
          <p className="text-sm text-[var(--muted)]">{x.welcome}</p>
          <h1 className="text-2xl font-bold">{x.title}</h1>
        </div>

        <button
          type="button"
          onClick={() => open("emi")}
          className="flex w-full items-center gap-4 rounded-3xl p-4 text-left active:scale-[0.99]"
          style={{ background: tint("#4C7DD9") }}
        >
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--card)] text-3xl">💰</span>

          <span className="min-w-0 flex-1">
            <span className="block text-base font-bold">{x.feat}</span>
            <span className="block text-sm text-[var(--muted)]">{x.featHint}</span>
          </span>

          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--card)]">
            <ChevronRight size={18} aria-hidden="true" />
          </span>
        </button>

        {section("loans")}
        {section("savings")}

        <p className="text-center text-[11px] text-[var(--muted)]">{x.note}</p>
      </div>
    );
  }

  /* ---------- one calculator ---------- */

  const head = (
    <div className="grid grid-cols-[40px_1fr_40px] items-center">
      <button
        type="button"
        onClick={() => open(null)}
        aria-label={x.title}
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)]"
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </button>

      <h1 className="text-center text-base font-bold">{x.tiles[view]}</h1>
      <span />
    </div>
  );

  return (
    <div className="space-y-3 pb-24">
      {head}

      {view === "emi" && (
        <>
          <Field label={x.amount} value={amount} onChange={setAmount} min={10000} max={5000000} step={10000} money />
          <Field label={x.rate} value={rate} onChange={setRate} min={1} max={30} step={0.5} suffix="%" />
          <Field label={x.years} value={years} onChange={setYears} min={1} max={30} step={1} />

          <Answer
            label={x.monthly}
            value={formatCurrency(A.emi)}
            parts={[
              { label: x.principal, value: amount, color: GREEN },
              { label: x.interest, value: A.interest, color: ROSE },
            ]}
          >
            <p className="mt-3 flex justify-between border-t border-white/15 pt-3 text-sm">
              <span>{x.total}</span>
              <b>{formatCurrency(A.total)}</b>
            </p>

            <button
              type="button"
              className={act}
              onClick={() => {
                addDebt({ name: x.debtName, emoji: "🏦", amount, rate, minPay: A.emi });
                setSaid(x.added);
              }}
            >
              {x.toDebt}
            </button>
          </Answer>
        </>
      )}

      {view === "compare" && (
        <>
          <Field label={x.amount} value={amount} onChange={setAmount} min={10000} max={5000000} step={10000} money />

          <div className="grid grid-cols-2 gap-3">
            {[
              [x.offerA, rate, setRate, years, setYears, A],
              [x.offerB, rateB, setRateB, yearsB, setYearsB, B],
            ].map(([name, r, setR, y, setY, res]) => (
              <div key={name as string} className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3">
                <p className="text-sm font-bold">{name as string}</p>

                <label className="block text-xs font-semibold text-[var(--muted)]">
                  {x.rate}
                  <input
                    inputMode="decimal"
                    value={String(r)}
                    onChange={(e) => (setR as (n: number) => void)(digits(e.target.value))}
                    className="mt-1 w-full rounded-xl bg-[var(--background)] px-3 py-2 text-base font-bold text-[var(--foreground)] outline-none"
                  />
                </label>

                <label className="block text-xs font-semibold text-[var(--muted)]">
                  {x.years}
                  <input
                    inputMode="decimal"
                    value={String(y)}
                    onChange={(e) => (setY as (n: number) => void)(digits(e.target.value))}
                    className="mt-1 w-full rounded-xl bg-[var(--background)] px-3 py-2 text-base font-bold text-[var(--foreground)] outline-none"
                  />
                </label>

                <div className="border-t border-[var(--border)] pt-2 text-sm">
                  <p className="text-[11px] text-[var(--muted)]">{x.monthly}</p>
                  <p className="text-lg font-bold [font-variant-numeric:tabular-nums]">{formatCurrency((res as typeof A).emi)}</p>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">{x.interest}</p>
                  <p className="text-sm font-bold [font-variant-numeric:tabular-nums]">{formatCurrency((res as typeof A).interest)}</p>
                </div>
              </div>
            ))}
          </div>

          <section className="rounded-3xl bg-[var(--forest)] p-5 text-center text-[var(--on-forest)]">
            <p className="text-lg font-bold">
              {Math.abs(A.interest - B.interest) < 100
                ? x.same
                : fill(x.cheaper, {
                    x: A.interest < B.interest ? x.offerA : x.offerB,
                    a: fmt(Math.abs(A.interest - B.interest)),
                  })}
            </p>
          </section>
        </>
      )}

      {view === "dps" && (
        <>
          <Field label={x.deposit} value={deposit} onChange={setDeposit} min={500} max={50000} step={500} money />
          <Field label={x.rate} value={dpsRate} onChange={setDpsRate} min={1} max={15} step={0.25} suffix="%" />
          <Field label={x.years} value={dpsYears} onChange={setDpsYears} min={1} max={20} step={1} />
          <Field label={`${x.tax}`} value={tax} onChange={setTax} min={0} max={30} step={1} suffix="%" />

          <p className="px-1 text-xs text-[var(--muted)]">{x.taxHint}</p>

          <Answer
            label={x.final}
            value={formatCurrency(dps.final)}
            parts={[
              { label: x.put, value: dps.put, color: GREEN },
              { label: x.earned, value: dps.interest - dps.tax, color: GOLD },
            ]}
          >
            <p className="mt-3 flex justify-between border-t border-white/15 pt-3 text-sm">
              <span>{x.taxPaid}</span>
              <b>{formatCurrency(dps.tax)}</b>
            </p>
          </Answer>
        </>
      )}

      {view === "fdr" && (
        <>
          <Field label={x.lump} value={lump} onChange={setLump} min={10000} max={5000000} step={10000} money />
          <Field label={x.rate} value={fdrRate} onChange={setFdrRate} min={1} max={15} step={0.25} suffix="%" />
          <Field label={x.years} value={fdrYears} onChange={setFdrYears} min={1} max={10} step={1} />
          <Field label={x.tax} value={tax} onChange={setTax} min={0} max={30} step={1} suffix="%" />

          <p className="px-1 text-xs text-[var(--muted)]">
            {x.quarter}. {x.taxHint}
          </p>

          <Answer
            label={x.final}
            value={formatCurrency(fdr.final)}
            parts={[
              { label: x.put, value: fdr.put, color: GREEN },
              { label: x.earned, value: fdr.interest - fdr.tax, color: GOLD },
            ]}
          >
            <p className="mt-3 flex justify-between border-t border-white/15 pt-3 text-sm">
              <span>{x.taxPaid}</span>
              <b>{formatCurrency(fdr.tax)}</b>
            </p>
          </Answer>
        </>
      )}

      {view === "goal" && (
        <>
          <Field label={x.target} value={target} onChange={setTarget} min={10000} max={10000000} step={10000} money />
          <Field label={x.years} value={goalYears} onChange={setGoalYears} min={1} max={30} step={1} />
          <Field label={x.rate} value={goalRate} onChange={setGoalRate} min={0} max={15} step={0.25} suffix="%" />

          <Answer
            label={x.needed}
            value={formatCurrency(goal.monthly)}
            parts={[
              { label: x.put, value: goal.put, color: GREEN },
              { label: x.earned, value: goal.interest, color: GOLD },
            ]}
          >
            <button
              type="button"
              className={act}
              onClick={() => {
                const date = new Date();

                date.setFullYear(date.getFullYear() + goalYears);

                addGoal({
                  id: `calc-${Date.now()}`,
                  title: x.goalName,
                  emoji: "🎯",
                  targetAmount: target,
                  savedAmount: 0,
                  targetDate: date.toISOString().slice(0, 10),
                  createdAt: new Date().toISOString().slice(0, 10),
                });
                setSaid(x.addedGoal);
              }}
            >
              {x.toGoal}
            </button>
          </Answer>
        </>
      )}

      {said && (
        <p role="status" className="rounded-2xl bg-[var(--gold-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--primary)]">
          {said}{" "}
          <Link href={view === "goal" ? "/goals" : "/debt-plan"} className="underline">
            →
          </Link>
        </p>
      )}

      <p className="text-center text-[11px] text-[var(--muted)]">{x.note}</p>
    </div>
  );
}
