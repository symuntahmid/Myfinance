"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import EmptyState from "@/app/components/EmptyState";
import NumField from "@/app/components/invest/NumField";
import ProgressLine from "@/app/components/retire/ProgressLine";
import { RiverScene } from "@/app/components/promo/scenes";
import { useLanguage } from "@/app/context/LanguageContext";
import { recentAverages } from "@/app/data/clarity";
import { sayAmount } from "@/app/data/format";
import { getPortfolioSummary } from "@/app/data/investments";
import { retirementPlan } from "@/app/data/investMath";
import { formatCurrency } from "@/app/utils/currency";

/* Retirement, asked one question at a time.
   Empty at first. Three plain questions lead to the number the person needs,
   a slim line shows where they stand, and three ways say how to reach it. */

const KEY = "myfinance-invest-retire";

const DEFAULTS = {
  done: "",
  age: "30",
  retireAge: "60",
  lifeAge: "85",
  costNow: "",
  saved: "",
  monthly: "",
  inflation: "6",
  returnBefore: "9",
  returnAfter: "6",
};

type Values = typeof DEFAULTS;

const TEXT = {
  en: {
    emptyTitle: "No retirement plan yet",
    emptyText: "Find out how much you need for a calm life after work. Three simple questions, and we do the rest.",
    create: "Create my plan",
    title: "Find your retirement number",
    sub: "Answer three questions. Whatever you earn today, we work out what you need.",
    of: "Question {n} of 3",
    q1: "What do you spend in a normal month?",
    q1Hint: "We filled this from your entries. Change it if it is not right.",
    q2: "How old are you, and when do you want to stop working?",
    q2Hint: "Pick an age, or type your own below.",
    ageNow: "My age now",
    stopAt: "Stop working at",
    q3: "How much can you put away each month for retirement?",
    q3Hint: "Even a small amount, started early, grows a lot.",
    next: "Next",
    back: "Back",
    see: "See my number",
    bad: "The age to stop must be above your age now.",
    needTitle: "You will need about",
    needBody: "at {age} to live the way you do today. Prices rise, so this is more than today's cost of {c} a month.",
    posTitle: "Where you are now",
    saved: "{a} saved for retirement so far.",
    ready: "{p}% ready",
    path: "Saving {m} a month, you could have about {proj} by {age}.",
    ok: "You are on track. Keep going.",
    short: "To close the gap, save {x} more each month.",
    reachTitle: "How to reach it",
    save: "Save more",
    saveBody: "Add {x} a month and you reach it on time.",
    saveOk: "Your monthly saving is enough.",
    earn: "Earn more",
    earnBody: "New income makes saving easier.",
    cut: "Spend less",
    cutBody: "Every {a} you cut a month lowers what you need by about {b}.",
    later: "Take more time",
    laterBody: "Stopping at {age} instead means you are on track with what you save now.",
    laterNone: "Even a few more years are not enough with today's saving. Save more or earn more.",
    redo: "Change my answers",
    advanced: "Change the assumptions",
    life: "Plan until age",
    savedField: "Saved for retirement so far",
    inflation: "Prices rise each year (%)",
    before: "Growth before retiring (%)",
    after: "Growth after retiring (%)",
    note: "These are estimates, not promises and not financial advice.",
  },
  bn: {
    emptyTitle: "এখনো অবসরের পরিকল্পনা নেই",
    emptyText: "কাজের পরে নিশ্চিন্তে থাকতে কত লাগবে জেনে নিন। তিনটি সহজ প্রশ্ন, বাকিটা আমরা করব।",
    create: "আমার পরিকল্পনা বানাই",
    title: "আপনার অবসরের সংখ্যা খুঁজুন",
    sub: "তিনটি প্রশ্নের উত্তর দিন। আজ যত আয়ই করুন, কত দরকার তা আমরা হিসাব করে দেব।",
    of: "প্রশ্ন {n} / 3",
    q1: "সাধারণ একটি মাসে আপনার কত খরচ হয়?",
    q1Hint: "আপনার এন্ট্রি থেকে বসানো। ঠিক না হলে বদলান।",
    q2: "আপনার বয়স কত, আর কত বছরে কাজ থামাতে চান?",
    q2Hint: "একটি বয়স বেছে নিন, অথবা নিচে নিজেরটা লিখুন।",
    ageNow: "এখন আমার বয়স",
    stopAt: "কাজ থামাতে চাই",
    q3: "অবসরের জন্য প্রতি মাসে কত আলাদা রাখতে পারেন?",
    q3Hint: "অল্প হলেও আগে শুরু করলে অনেক বাড়ে।",
    next: "পরের প্রশ্ন",
    back: "পেছনে",
    see: "আমার সংখ্যা দেখুন",
    bad: "কাজ থামানোর বয়স এখনকার বয়সের চেয়ে বেশি হতে হবে।",
    needTitle: "আপনার লাগবে প্রায়",
    needBody: "{age} বছর বয়সে আজকের মতো চলতে। দাম বাড়ে, তাই আজকের মাসিক খরচ {c} থেকে এটি বেশি।",
    posTitle: "এখন আপনি কোথায়",
    saved: "অবসরের জন্য এখন পর্যন্ত {a} জমেছে।",
    ready: "{p}% প্রস্তুত",
    path: "মাসে {m} জমালে {age} বছরে প্রায় {proj} হতে পারে।",
    ok: "আপনি ঠিক পথে আছেন। চালিয়ে যান।",
    short: "ঘাটতি পূরণে মাসে আরও {x} জমান।",
    reachTitle: "কীভাবে পৌঁছাবেন",
    save: "বেশি জমান",
    saveBody: "মাসে আরও {x} যোগ করলে সময়মতো পৌঁছাবেন।",
    saveOk: "আপনার মাসিক সঞ্চয় যথেষ্ট।",
    earn: "আয় বাড়ান",
    earnBody: "নতুন আয় থাকলে জমানো সহজ হয়।",
    cut: "খরচ কমান",
    cutBody: "মাসে প্রতি {a} কমালে দরকারি অঙ্ক প্রায় {b} কমে।",
    later: "আরেকটু সময় নিন",
    laterBody: "{age} বছরে থামলে এখনকার সঞ্চয়েই আপনি ঠিক পথে থাকবেন।",
    laterNone: "আরও কয়েক বছরেও আজকের সঞ্চয়ে হবে না। বেশি জমান বা আয় বাড়ান।",
    redo: "উত্তর বদলান",
    advanced: "ধারণাগুলো বদলান",
    life: "কত বছর বয়স পর্যন্ত পরিকল্পনা",
    savedField: "অবসরের জন্য এখন পর্যন্ত জমেছে",
    inflation: "প্রতি বছর দাম বাড়ে (%)",
    before: "অবসরের আগে বৃদ্ধি (%)",
    after: "অবসরের পরে বৃদ্ধি (%)",
    note: "এগুলো আন্দাজ, প্রতিশ্রুতি বা আর্থিক পরামর্শ নয়।",
  },
} as const;

const n = (v: string) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
const digits = (value: string) => value.replace(/[^\d]/g, "");
const STOP_AGES = [55, 60, 65];
const SAVE_CHIPS = [2000, 5000, 10000];

const field =
  "mt-3 h-14 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-xl font-bold outline-none focus:border-[var(--primary)] [font-variant-numeric:tabular-nums]";

const chip = (on: boolean) =>
  `rounded-full border px-4 py-2 text-sm font-semibold ${
    on ? "border-[var(--primary)] bg-[var(--primary)] text-white" : "border-[var(--border)] bg-[var(--background)]"
  }`;

export default function RetirePlan() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const loc = "en-US";

  const [v, setV] = useState<Values>(DEFAULTS);
  const [phase, setPhase] = useState<"empty" | "ask">("empty");
  const [step, setStep] = useState(0); // 0, 1, 2 are the questions
  const [avgSpend, setAvgSpend] = useState(0);
  const [avgSave, setAvgSave] = useState(0);
  const [portfolio, setPortfolio] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => {
      try {
        setV({ ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") });
      } catch {
        /* keep defaults */
      }

      const averages = recentAverages();

      setAvgSpend(Math.round(averages.spend / 100) * 100);
      setAvgSave(Math.max(Math.round((averages.income - averages.spend) / 500) * 500, 0));
      setPortfolio(Math.round(getPortfolioSummary().current));
      setReady(true);
    };

    load();
  }, []);

  const set = (patch: Partial<Values>) =>
    setV((cur) => {
      const next = { ...cur, ...patch };

      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* storage may be blocked */
      }

      return next;
    });

  const costNow = n(v.costNow) || avgSpend;
  const monthly = n(v.monthly) || (v.done ? 0 : avgSave);
  const saved = n(v.saved) || portfolio;

  const input = {
    age: n(v.age),
    retireAge: n(v.retireAge),
    lifeAge: n(v.lifeAge),
    costNow,
    saved,
    monthly,
    inflation: n(v.inflation),
    returnBefore: n(v.returnBefore),
    returnAfter: n(v.returnAfter),
  };

  const r = retirementPlan(input);
  const agesOk = input.retireAge > input.age;

  // The earliest later age at which today's saving is already enough.
  let laterAge: number | null = null;

  if (r.valid && r.gap > 0) {
    for (let a = input.retireAge + 1; a <= input.retireAge + 10 && a < input.lifeAge; a++) {
      if (retirementPlan({ ...input, retireAge: a }).gap <= 0) {
        laterAge = a;
        break;
      }
    }
  }

  const money = (value: number) => formatCurrency(Math.round(value));
  const fill = (template: string, vars: Record<string, string>) =>
    template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? "");

  const begin = () => {
    setStep(0);
    setPhase("ask");
  };

  const finish = () => {
    set({ done: "1", costNow: String(costNow), monthly: String(monthly) });
    setPhase("empty");
  };

  if (!ready) return null;

  /* ---------- 1. nothing yet ---------- */
  if (!v.done && phase === "empty") {
    return (
      <EmptyState
        scene={<RiverScene />}
        title={x.emptyTitle}
        text={x.emptyText}
        action={{ label: x.create, onClick: begin }}
      />
    );
  }

  /* ---------- 2. the three questions ---------- */
  if (phase === "ask") {
    const nav = (canGo: boolean, label: string, last = false) => (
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
          onClick={() => (last ? finish() : setStep(step + 1))}
          className="flex-1 rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white disabled:opacity-40"
        >
          {label}
        </button>
      </div>
    );

    return (
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <h2 className="text-base font-bold">{x.title}</h2>
        <p className="mt-0.5 text-sm text-[var(--muted)]">{x.sub}</p>

        <div className="mt-4 flex items-center gap-2" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-[var(--primary)]" : "bg-[var(--border)]"}`} />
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
                value={v.costNow || (avgSpend ? String(avgSpend) : "")}
                placeholder="25000"
                onChange={(e) => set({ costNow: digits(e.target.value) })}
                className={field}
              />
            </label>
            <p className="mt-2 text-xs text-[var(--muted)]">{x.q1Hint}</p>
            {nav(costNow > 0, x.next)}
          </div>
        )}

        {step === 1 && (
          <div className="mt-2">
            <p className="text-lg font-bold leading-snug">{x.q2}</p>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-[var(--muted)]">{x.ageNow}</span>
                <input
                  autoFocus
                  inputMode="numeric"
                  value={v.age}
                  onChange={(e) => set({ age: digits(e.target.value) })}
                  className={field.replace("mt-3", "mt-1")}
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[var(--muted)]">{x.stopAt}</span>
                <input
                  inputMode="numeric"
                  value={v.retireAge}
                  onChange={(e) => set({ retireAge: digits(e.target.value) })}
                  className={field.replace("mt-3", "mt-1")}
                />
              </label>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {STOP_AGES.map((a) => (
                <button key={a} type="button" aria-pressed={n(v.retireAge) === a} onClick={() => set({ retireAge: String(a) })} className={chip(n(v.retireAge) === a)}>
                  {a.toLocaleString(loc)}
                </button>
              ))}
            </div>

            <p className="mt-2 text-xs text-[var(--muted)]">{x.q2Hint}</p>
            {!agesOk && n(v.age) > 0 && <p className="mt-2 text-xs font-semibold text-[var(--gold)]">{x.bad}</p>}
            {nav(agesOk, x.next)}
          </div>
        )}

        {step === 2 && (
          <div className="mt-2">
            <label>
              <span className="text-lg font-bold leading-snug">{x.q3}</span>
              <input
                autoFocus
                inputMode="numeric"
                value={v.monthly || (avgSave ? String(avgSave) : "")}
                placeholder="5000"
                onChange={(e) => set({ monthly: digits(e.target.value) })}
                className={field}
              />
            </label>

            <div className="mt-3 flex flex-wrap gap-2">
              {SAVE_CHIPS.map((a) => (
                <button key={a} type="button" aria-pressed={n(v.monthly) === a} onClick={() => set({ monthly: String(a) })} className={chip(n(v.monthly) === a)}>
                  {a.toLocaleString(loc)}
                </button>
              ))}
            </div>

            <p className="mt-2 text-xs text-[var(--muted)]">{x.q3Hint}</p>
            {nav(true, x.see, true)}
          </div>
        )}
      </section>
    );
  }

  /* ---------- 3. the plan ---------- */
  if (!r.valid) {
    return (
      <div className="space-y-3">
        <p className="rounded-2xl bg-[var(--gold-soft)] p-4 text-sm font-semibold">{x.bad}</p>
        <button type="button" onClick={begin} className="w-full rounded-full bg-[var(--primary)] py-3 text-sm font-bold text-white">
          {x.redo}
        </button>
      </div>
    );
  }

  const cutOne = Math.round(1000 * (r.nest / Math.max(costNow, 1)));
  const target = Math.max(Math.round(r.nest / 100_000) * 100_000, 100_000);

  return (
    <div className="space-y-4">
      {/* what is needed */}
      <section className="rounded-3xl bg-[var(--forest)] p-5 text-[var(--on-forest)]">
        <p className="text-xs text-white/75">{x.needTitle}</p>
        <p className="mt-1 text-3xl font-bold text-white [font-variant-numeric:tabular-nums]">৳ {sayAmount(Math.round(r.nest), lang)}</p>
        <p className="mt-2 text-sm text-white/85">
          {fill(x.needBody, { age: input.retireAge.toLocaleString(loc), c: money(costNow) })}
        </p>
      </section>

      {/* where you are, on the slim line */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <p className="text-xs font-semibold text-[var(--muted)]">{x.posTitle}</p>
        <p className="mt-0.5 text-sm">{fill(x.saved, { a: `৳ ${sayAmount(saved, lang)}` })}</p>

        <ProgressLine dream={target} worth={saved} lang={lang} />

        <p className="mt-1 text-xs font-semibold text-[var(--muted)]">{fill(x.ready, { p: r.readyPct.toLocaleString(loc) })}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {fill(x.path, { m: money(monthly), proj: `৳ ${sayAmount(Math.round(r.projected), lang)}`, age: input.retireAge.toLocaleString(loc) })}
        </p>
        <p className="mt-2 text-sm font-bold text-[var(--primary)]">
          {r.gap <= 0 ? x.ok : fill(x.short, { x: money(r.extraMonthly) })}
        </p>

        <button type="button" onClick={begin} className="mt-3 w-full text-center text-sm font-semibold text-[var(--primary)]">
          {x.redo}
        </button>
      </section>

      {/* how to get there */}
      <section>
        <p className="text-xs font-semibold text-[var(--muted)]">{x.reachTitle}</p>

        <ul className="mt-2 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)]">
          <li className="p-3">
            <b className="block text-sm">{x.save}</b>
            <span className="block text-xs text-[var(--muted)]">
              {r.gap <= 0 ? x.saveOk : fill(x.saveBody, { x: money(r.extraMonthly) })}
            </span>
          </li>

          <li>
            <Link href="/opportunities" className="flex items-center gap-3 p-3">
              <span className="min-w-0 flex-1">
                <b className="block text-sm">{x.earn}</b>
                <span className="block text-xs text-[var(--muted)]">{x.earnBody}</span>
              </span>
              <ChevronRight size={16} className="text-[var(--muted)]" aria-hidden="true" />
            </Link>
          </li>

          <li>
            <Link href="/money" className="flex items-center gap-3 p-3">
              <span className="min-w-0 flex-1">
                <b className="block text-sm">{x.cut}</b>
                <span className="block text-xs text-[var(--muted)]">{fill(x.cutBody, { a: money(1000), b: `৳ ${sayAmount(cutOne, lang)}` })}</span>
              </span>
              <ChevronRight size={16} className="text-[var(--muted)]" aria-hidden="true" />
            </Link>
          </li>

          {r.gap > 0 && (
            <li className="p-3">
              <b className="block text-sm">{x.later}</b>
              <span className="block text-xs text-[var(--muted)]">
                {laterAge ? fill(x.laterBody, { age: laterAge.toLocaleString(loc) }) : x.laterNone}
              </span>
            </li>
          )}
        </ul>
      </section>

      <details className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <summary className="cursor-pointer text-sm font-semibold">{x.advanced}</summary>

        <div className="mt-3 grid grid-cols-2 items-end gap-3">
          <NumField label={x.life} value={v.lifeAge} onChange={(value) => set({ lifeAge: value })} />
          <NumField label={x.savedField} value={v.saved || (portfolio ? String(portfolio) : "")} onChange={(value) => set({ saved: value })} />
          <NumField label={x.inflation} value={v.inflation} onChange={(value) => set({ inflation: value })} />
          <NumField label={x.before} value={v.returnBefore} onChange={(value) => set({ returnBefore: value })} />
          <NumField label={x.after} value={v.returnAfter} onChange={(value) => set({ returnAfter: value })} />
        </div>
      </details>

      <p className="px-1 text-xs text-[var(--muted)]">{x.note}</p>
    </div>
  );
}
