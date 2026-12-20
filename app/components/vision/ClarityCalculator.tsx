"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { formatCurrency } from "@/app/utils/currency";
import { getNetWorthNow } from "@/app/data/overview";
import { incomeNeeded, numberToBuild, recentAverages, yearsToReach } from "@/app/data/clarity";
import { sayAmount } from "@/app/data/vision";

/* The clarity calculator, asked one question at a time.
   Nobody has to guess a big number: three plain questions lead to it,
   and the person can still change the answer or write their own. */

const TEXT = {
  en: {
    title: "Find your vision number",
    sub: "Answer three questions. Whatever you earn today, we work out what you need.",
    of: "Question {n} of 3",
    q1: "What do you spend in a normal month?",
    q1Hint: "We filled this from your entries. Change it if it is not right.",
    q2: "What would you add each month to make life better?",
    q2Hint: "A better home, school fees, helping family. Write 0 if nothing.",
    q3: "How much of your income do you want to keep for the future?",
    q3Hint: "Saving first, before spending, is what makes a number reachable.",
    next: "Next",
    back: "Back",
    see: "See my number",
    result: "Your answers say",
    needTitle: "You need to earn",
    perMonth: "a month",
    youEarn: "You earn about {a} a month lately.",
    enough: "That is enough. You are already at the level you need.",
    gap: "A gap of {a} a month. Here is how to close it.",
    noIncome: "Add your income entries and we will show the gap.",
    buildTitle: "Your vision number",
    buildBody: "At {r}% a year, {n} can pay your costs of {c} a month.",
    write: "Not right? Write your own number",
    rate: "What savings may earn a year",
    rateHint: "An estimate you can change. It is not a promise.",
    use: "Set this as my vision",
    usedNote: "Saved as your vision",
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
    edit: "Change my answers",
    note: "An estimate from your own numbers, not financial advice.",
  },
  bn: {
    title: "আপনার স্বপ্নের সংখ্যা খুঁজুন",
    sub: "তিনটি প্রশ্নের উত্তর দিন। আজ যত আয়ই করুন, কত দরকার তা আমরা হিসাব করে দেব।",
    of: "প্রশ্ন {n} / 3",
    q1: "সাধারণ একটি মাসে আপনার কত খরচ হয়?",
    q1Hint: "আপনার এন্ট্রি থেকে বসানো। ঠিক না হলে বদলান।",
    q2: "জীবন আরও ভালো করতে প্রতি মাসে কত যোগ করতে চান?",
    q2Hint: "ভালো বাসা, পড়ার খরচ, পরিবারকে সাহায্য। কিছু না থাকলে 0 লিখুন।",
    q3: "ভবিষ্যতের জন্য আয়ের কত অংশ রাখতে চান?",
    q3Hint: "খরচের আগে সঞ্চয় করলেই একটি সংখ্যায় পৌঁছানো সম্ভব হয়।",
    next: "পরের প্রশ্ন",
    back: "পেছনে",
    see: "আমার সংখ্যা দেখুন",
    result: "আপনার উত্তর বলছে",
    needTitle: "আপনার আয় দরকার",
    perMonth: "প্রতি মাসে",
    youEarn: "সম্প্রতি আপনার আয় মাসে প্রায় {a}।",
    enough: "এটি যথেষ্ট। আপনি ইতিমধ্যে দরকারি মাত্রায় আছেন।",
    gap: "মাসে {a} ঘাটতি। এভাবে পূরণ করতে পারেন।",
    noIncome: "আয়ের এন্ট্রি যোগ করুন, ঘাটতি দেখিয়ে দেব।",
    buildTitle: "আপনার স্বপ্নের সংখ্যা",
    buildBody: "বছরে {r}% হলে {n} দিয়ে মাসে {c} খরচ চালানো যায়।",
    write: "ঠিক মনে হচ্ছে না? নিজের সংখ্যা লিখুন",
    rate: "সঞ্চয় বছরে কত আয় করতে পারে",
    rateHint: "একটি আন্দাজ, আপনি বদলাতে পারেন। এটি প্রতিশ্রুতি নয়।",
    use: "এটিকেই আমার স্বপ্ন করুন",
    usedNote: "স্বপ্ন হিসেবে রাখা হয়েছে",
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
    edit: "উত্তর বদলান",
    note: "আপনার নিজের হিসাব থেকে আন্দাজ, আর্থিক পরামর্শ নয়।",
  },
} as const;

const SAVE_CHOICES = [10, 20, 30, 40];
const RATE_CHOICES = [4, 6, 8];
const EXTRA_CHIPS = [2000, 5000, 10000];

const field =
  "mt-3 h-14 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-xl font-bold outline-none focus:border-[var(--primary)] [font-variant-numeric:tabular-nums]";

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

  const [step, setStep] = useState(0); // 0, 1, 2 are the questions, 3 is the answer
  const [cost, setCost] = useState("");
  const [extra, setExtra] = useState("");
  const [savePct, setSavePct] = useState(20);
  const [ratePct, setRatePct] = useState(6);
  const [written, setWritten] = useState(""); // a number the person wrote themselves
  const [touched, setTouched] = useState(false);
  const [income, setIncome] = useState(0);
  const [worth, setWorth] = useState(0);
  const [used, setUsed] = useState(false);

  // Fill the spending and income from the person's own entries.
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

  const need = incomeNeeded(costN, extraN, savePct);
  const suggested = numberToBuild(costN, extraN, ratePct);
  const target = digits(written) > 0 ? digits(written) : suggested;
  const gap = need - income;
  const monthlySave = Math.max(income - costN - extraN, 0);
  const years = yearsToReach({ target, worth, monthlySave, ratePct });
  const cutOne = 1000 / (1 - savePct / 100);

  const chip = (on: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-semibold ${
      on ? "border-[var(--primary)] bg-[var(--primary)] text-white" : "border-[var(--border)] bg-[var(--background)]"
    }`;

  const nav = (canGo: boolean, label: string) => (
    <div className="mt-5 flex gap-2">
      {step > 0 && (
        <button
          type="button"
          onClick={() => setStep(step - 1)}
          className="flex items-center gap-1 rounded-full border border-[var(--border)] px-4 py-3 text-sm font-semibold"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          {x.back}
        </button>
      )}

      <button
        type="button"
        disabled={!canGo}
        onClick={() => setStep(step + 1)}
        className="flex-1 rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white disabled:opacity-40"
      >
        {label}
      </button>
    </div>
  );

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
      {step < 3 ? (
        <>
          <h2 className="text-base font-bold">{x.title}</h2>
          <p className="mt-0.5 text-sm text-[var(--muted)]">{x.sub}</p>

          <div className="mt-4 flex items-center gap-2" aria-hidden="true">
            {[0, 1, 2].map((n) => (
              <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-[var(--primary)]" : "bg-[var(--border)]"}`} />
            ))}
          </div>
          <p className="mt-2 text-xs font-semibold text-[var(--muted)]">{x.of.replace("{n}", String(step + 1))}</p>

          {step === 0 && (
            <div className="mt-2">
              <label>
                <span className="text-lg font-bold leading-snug">{x.q1}</span>
                <input
                  autoFocus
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
              </label>
              <p className="mt-2 text-xs text-[var(--muted)]">{x.q1Hint}</p>
              {nav(costN > 0, x.next)}
            </div>
          )}

          {step === 1 && (
            <div className="mt-2">
              <label>
                <span className="text-lg font-bold leading-snug">{x.q2}</span>
                <input
                  autoFocus
                  inputMode="numeric"
                  value={extra}
                  placeholder="0"
                  onChange={(e) => {
                    setUsed(false);
                    setExtra(e.target.value.replace(/[^\d]/g, ""));
                  }}
                  className={field}
                />
              </label>

              <div className="mt-3 flex flex-wrap gap-2">
                {EXTRA_CHIPS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setUsed(false);
                      setExtra(String(extraN + value));
                    }}
                    className={chip(false)}
                  >
                    +{value.toLocaleString("en-US")}
                  </button>
                ))}
              </div>

              <p className="mt-2 text-xs text-[var(--muted)]">{x.q2Hint}</p>
              {nav(true, x.next)}
            </div>
          )}

          {step === 2 && (
            <div className="mt-2">
              <p className="text-lg font-bold leading-snug">{x.q3}</p>

              <div className="mt-3 flex flex-wrap gap-2">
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

              <p className="mt-2 text-xs text-[var(--muted)]">{x.q3Hint}</p>
              {nav(true, x.see)}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          <p className="text-xs font-semibold text-[var(--muted)]">{x.result}</p>

          {/* what to earn */}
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

          {/* the vision number, found by the answers and open to change */}
          <div>
            <p className="text-xs font-semibold text-[var(--muted)]">{x.buildTitle}</p>
            <p className="mt-0.5 text-3xl font-bold [font-variant-numeric:tabular-nums]">৳ {sayAmount(target, lang)}</p>
            <p className="mt-0.5 text-sm text-[var(--muted)]">
              {x.buildBody
                .replace("{r}", String(ratePct))
                .replace("{n}", `৳ ${sayAmount(suggested, lang)}`)
                .replace("{c}", money(costN + extraN))}
            </p>

            <p className="mt-3 text-xs font-semibold text-[var(--muted)]">{x.rate}</p>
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

            <label className="mt-3 block">
              <span className="text-sm font-semibold">{x.write}</span>
              <input
                inputMode="numeric"
                value={written}
                placeholder={String(suggested)}
                onChange={(e) => {
                  setUsed(false);
                  setWritten(e.target.value.replace(/[^\d]/g, ""));
                }}
                className={field.replace("h-14", "h-11").replace("text-xl", "text-base")}
              />
            </label>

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

            <button type="button" onClick={() => setStep(0)} className="mt-2 w-full text-center text-sm font-semibold text-[var(--primary)]">
              {x.edit}
            </button>
          </div>

          {/* how to get there */}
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

          <p className="text-xs text-[var(--muted)]">{x.note}</p>
        </div>
      )}
    </section>
  );
}
