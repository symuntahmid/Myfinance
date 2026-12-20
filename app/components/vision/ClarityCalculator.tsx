"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";

import { formatCurrency } from "@/app/utils/currency";
import { getNetWorthNow } from "@/app/data/overview";
import { incomeNeeded, numberToBuild, recentAverages, yearsToReach } from "@/app/data/clarity";
import { sayAmount } from "@/app/data/vision";

/* The clarity calculator. Three questions, any income:
   what do I need to earn, what number should I build, and how do I get there. */

const TEXT = {
  en: {
    title: "Clarity calculator",
    sub: "Work out what you need to earn, whatever you earn today.",
    cost: "What you spend each month",
    costHint: "Filled from your last months. Change it if it is not right.",
    extra: "Extra you want each month",
    extraHint: "A better home, school fees, helping family. Leave 0 if none.",
    keep: "Keep for saving",
    rate: "What savings may earn a year",
    rateHint: "An estimate you can change. It is not a promise.",
    needTitle: "You need to earn",
    perMonth: "a month",
    youEarn: "You earn about {a} a month lately.",
    enough: "That is enough. You are already at the level you need.",
    gap: "A gap of {a} a month. Here is how to close it.",
    noIncome: "Add your income entries and we will show the gap.",
    buildTitle: "The number to build",
    buildBody: "At {r}% a year, {n} can pay your costs of {c} a month.",
    use: "Use this as my dream",
    usedNote: "Saved as your dream.",
    reachTitle: "How to reach it",
    earn: "Earn more",
    earnBody: "Close the gap with new income.",
    cut: "Spend less",
    cutBody: "Every {a} you cut lowers the income you need by about {b}.",
    time: "Take the time",
    timeBody: "Saving {a} a month, you arrive in about {y} years.",
    timeNone: "Start saving something each month and we will show how long it takes.",
    timeLong: "At today's saving this takes over 60 years. Earn more or spend less to shorten it.",
    timeDone: "Your savings already reach this number.",
    note: "An estimate from your own numbers, not financial advice.",
  },
  bn: {
    title: "স্পষ্টতা ক্যালকুলেটর",
    sub: "আজ যত আয়ই করুন, কত আয় দরকার তা হিসাব করুন।",
    cost: "প্রতি মাসে আপনার খরচ",
    costHint: "গত কয়েক মাসের হিসাব থেকে বসানো। ঠিক না হলে বদলান।",
    extra: "প্রতি মাসে বাড়তি যা চান",
    extraHint: "ভালো বাসা, পড়ার খরচ, পরিবারকে সাহায্য। না থাকলে 0 রাখুন।",
    keep: "সঞ্চয়ের জন্য রাখা",
    rate: "সঞ্চয় বছরে কত আয় করতে পারে",
    rateHint: "একটি আন্দাজ, আপনি বদলাতে পারেন। এটি প্রতিশ্রুতি নয়।",
    needTitle: "আপনার আয় দরকার",
    perMonth: "প্রতি মাসে",
    youEarn: "সম্প্রতি আপনার আয় মাসে প্রায় {a}।",
    enough: "এটি যথেষ্ট। আপনি ইতিমধ্যে দরকারি মাত্রায় আছেন।",
    gap: "মাসে {a} ঘাটতি। এভাবে পূরণ করতে পারেন।",
    noIncome: "আয়ের এন্ট্রি যোগ করুন, ঘাটতি দেখিয়ে দেব।",
    buildTitle: "যে সংখ্যা গড়তে হবে",
    buildBody: "বছরে {r}% হলে {n} দিয়ে মাসে {c} খরচ চালানো যায়।",
    use: "এটিকেই আমার স্বপ্ন করুন",
    usedNote: "আপনার স্বপ্ন হিসেবে রাখা হয়েছে।",
    reachTitle: "কীভাবে পৌঁছাবেন",
    earn: "আয় বাড়ান",
    earnBody: "নতুন আয় দিয়ে ঘাটতি পূরণ করুন।",
    cut: "খরচ কমান",
    cutBody: "প্রতি {a} কমালে দরকারি আয় প্রায় {b} কমে।",
    time: "সময় নিন",
    timeBody: "মাসে {a} জমালে প্রায় {y} বছরে পৌঁছাবেন।",
    timeNone: "প্রতি মাসে কিছু জমানো শুরু করুন, কত সময় লাগবে দেখিয়ে দেব।",
    timeLong: "আজকের সঞ্চয়ে 60 বছরের বেশি লাগবে। আয় বাড়ান বা খরচ কমান।",
    timeDone: "আপনার সঞ্চয় ইতিমধ্যে এই সংখ্যায় পৌঁছে গেছে।",
    note: "আপনার নিজের হিসাব থেকে আন্দাজ, আর্থিক পরামর্শ নয়।",
  },
} as const;

const SAVE_CHOICES = [10, 20, 30, 40];
const RATE_CHOICES = [4, 6, 8];

const field =
  "mt-1 h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm font-semibold outline-none focus:border-[var(--primary)]";

const digits = (value: string) => Number(value.replace(/[^\d]/g, "")) || 0;

export default function ClarityCalculator({
  lang,
  onUse,
}: {
  lang: "en" | "bn";
  onUse: (dream: number) => void;
}) {
  const x = TEXT[lang];
  const money = (value: number) => formatCurrency(Math.round(value));

  const [cost, setCost] = useState("");
  const [extra, setExtra] = useState("");
  const [savePct, setSavePct] = useState(20);
  const [ratePct, setRatePct] = useState(6);
  const [touched, setTouched] = useState(false);
  const [income, setIncome] = useState(0);
  const [worth, setWorth] = useState(0);
  const [used, setUsed] = useState(false);

  // Fill the spending and income from the person's own entries, once.
  useEffect(() => {
    const load = () => {
      const averages = recentAverages();

      setIncome(averages.income);
      setWorth(Math.max(getNetWorthNow().netWorth, 0));

      if (!touched && averages.spend > 0) setCost(String(Math.round(averages.spend / 100) * 100));
    };

    load();
  }, [touched]);

  const costN = digits(cost);
  const extraN = digits(extra);
  const ready = costN > 0;

  const need = incomeNeeded(costN, extraN, savePct);
  const target = numberToBuild(costN, extraN, ratePct);
  const gap = need - income;
  const monthlySave = Math.max(income - costN - extraN, 0);
  const years = ready ? yearsToReach({ target, worth, monthlySave, ratePct }) : null;
  const cutOne = 1000 / (1 - savePct / 100);

  const chip = (on: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-sm font-semibold ${
      on ? "border-[var(--primary)] bg-[var(--primary)] text-white" : "border-[var(--border)] bg-[var(--background)]"
    }`;

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
      <h2 className="text-base font-bold">{x.title}</h2>
      <p className="mt-0.5 text-sm text-[var(--muted)]">{x.sub}</p>

      <div className="mt-4 space-y-4">
        <label className="block">
          <span className="text-sm font-semibold">{x.cost}</span>
          <input
            inputMode="numeric"
            value={cost}
            placeholder="25000"
            onChange={(e) => {
              setTouched(true);
              setUsed(false);
              setCost(e.target.value.replace(/[^\d]/g, ""));
            }}
            className={field}
          />
          <span className="mt-1 block text-xs text-[var(--muted)]">{x.costHint}</span>
        </label>

        <label className="block">
          <span className="text-sm font-semibold">{x.extra}</span>
          <input
            inputMode="numeric"
            value={extra}
            placeholder="0"
            onChange={(e) => {
              setUsed(false);
              setExtra(e.target.value.replace(/[^\d]/g, ""));
            }}
            className={field}
          />
          <span className="mt-1 block text-xs text-[var(--muted)]">{x.extraHint}</span>
        </label>

        <div>
          <p className="text-sm font-semibold">{x.keep}</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {SAVE_CHOICES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={savePct === value}
                onClick={() => {
                  setUsed(false);
                  setSavePct(value);
                }}
                className={chip(savePct === value)}
              >
                {value}%
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold">{x.rate}</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {RATE_CHOICES.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={ratePct === value}
                onClick={() => {
                  setUsed(false);
                  setRatePct(value);
                }}
                className={chip(ratePct === value)}
              >
                {value}%
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">{x.rateHint}</p>
        </div>
      </div>

      {ready && (
        <div className="mt-5 space-y-4">
          {/* 1. what to earn */}
          <div className="rounded-2xl bg-[var(--forest)] p-4 text-[var(--on-forest)]">
            <p className="text-xs text-white/75">{x.needTitle}</p>
            <p className="mt-1 text-2xl font-bold text-white [font-variant-numeric:tabular-nums]">
              {money(need)} <span className="text-sm font-medium text-white/75">{x.perMonth}</span>
            </p>

            <p className="mt-2 text-sm text-white/85">
              {income > 0
                ? gap > 0
                  ? `${x.youEarn.replace("{a}", money(income))} ${x.gap.replace("{a}", money(gap))}`
                  : `${x.youEarn.replace("{a}", money(income))} ${x.enough}`
                : x.noIncome}
            </p>
          </div>

          {/* 2. the number to build */}
          <div>
            <p className="text-xs font-semibold text-[var(--muted)]">{x.buildTitle}</p>
            <p className="mt-0.5 text-2xl font-bold [font-variant-numeric:tabular-nums]">৳ {sayAmount(target, lang)}</p>
            <p className="mt-0.5 text-sm text-[var(--muted)]">
              {x.buildBody
                .replace("{r}", String(ratePct))
                .replace("{n}", `৳ ${sayAmount(target, lang)}`)
                .replace("{c}", money(costN + extraN))}
            </p>

            <button
              type="button"
              onClick={() => {
                onUse(target);
                setUsed(true);
              }}
              className="mt-3 w-full rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white active:scale-[0.99]"
            >
              {used ? x.usedNote : x.use}
            </button>
          </div>

          {/* 3. how to get there */}
          <div>
            <p className="text-xs font-semibold text-[var(--muted)]">{x.reachTitle}</p>

            <ul className="mt-2 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)]">
              {gap > 0 && (
                <li>
                  <Link href="/opportunities" className="flex items-center gap-3 p-3">
                    <span className="min-w-0 flex-1">
                      <b className="block text-sm">{x.earn}</b>
                      <span className="block text-xs text-[var(--muted)]">{x.earnBody}</span>
                    </span>
                    <ChevronRight size={16} className="text-[var(--muted)]" aria-hidden="true" />
                  </Link>
                </li>
              )}

              <li>
                <Link href="/money" className="flex items-center gap-3 p-3">
                  <span className="min-w-0 flex-1">
                    <b className="block text-sm">{x.cut}</b>
                    <span className="block text-xs text-[var(--muted)]">
                      {x.cutBody.replace("{a}", money(1000)).replace("{b}", money(cutOne))}
                    </span>
                  </span>
                  <ChevronRight size={16} className="text-[var(--muted)]" aria-hidden="true" />
                </Link>
              </li>

              <li className="p-3">
                <b className="block text-sm">{x.time}</b>
                <span className="block text-xs text-[var(--muted)]">
                  {years === null
                    ? x.timeNone
                    : years === 0
                      ? x.timeDone
                      : years > 60
                      ? x.timeLong
                      : x.timeBody.replace("{a}", money(monthlySave)).replace("{y}", String(Math.max(1, Math.round(years))))}
                </span>
              </li>
            </ul>
          </div>
        </div>
      )}

      <p className="mt-4 text-xs text-[var(--muted)]">{x.note}</p>
    </section>
  );
}
