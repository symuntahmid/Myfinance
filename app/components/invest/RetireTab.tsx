"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import NumField from "./NumField";
import { useLanguage } from "@/app/context/LanguageContext";
import { sayAmount } from "@/app/data/vision";
import { getTransactions } from "@/app/data/transactions";
import { getPortfolioSummary } from "@/app/data/investments";
import { retirementPlan } from "@/app/data/investMath";

const KEY = "myfinance-invest-retire";

const DEFAULTS = {
  age: "30",
  retireAge: "60",
  lifeAge: "85",
  costNow: "",
  saved: "",
  monthly: "5000",
  inflation: "6",
  returnBefore: "9",
  returnAfter: "6",
};

type Values = typeof DEFAULTS;

const TEXT = {
  en: {
    title: "Retirement, simply",
    sub: "Three answers. We do the rest.",
    age: "How old are you?",
    cost: "What do you spend each month?",
    costHint: "Filled from your records. Change it if it looks wrong.",
    save: "What can you save each month?",
    stop: "I want to stop working at",
    own: "Or type your own age",
    need: "At {age} you will need about ৳ {nest} to live the way you do today.",
    have: "Saving ৳ {m} a month, you could have about ৳ {proj}.",
    short: "To close the gap, save ৳ {x} more each month.",
    ok: "You are on track. Keep going.",
    ready: "{p}% ready",
    advanced: "Change the assumptions",
    life: "Plan until age",
    saved: "Saved for retirement so far",
    inflation: "Prices rise each year (%)",
    before: "Growth before retiring (%)",
    after: "Growth after retiring (%)",
    bad: "Retirement age must be above your age, and the plan age above that.",
    note: "These are estimates, not promises. Prices rise, so the amount needed is more than today's cost.",
    houseTip: "A tip: owning your home means no rent, so your monthly cost falls and you can stop working earlier.",
    houseLink: "See Rent to own",
  },
  bn: {
    title: "অবসর, সহজ ভাষায়",
    sub: "তিনটি উত্তর দিন। বাকিটা আমরা হিসাব করব।",
    age: "আপনার বয়স কত?",
    cost: "প্রতি মাসে কত খরচ হয়?",
    costHint: "আপনার হিসাব থেকে ভরা হয়েছে। ঠিক না হলে বদলান।",
    save: "প্রতি মাসে কত জমাতে পারেন?",
    stop: "কত বছর বয়সে কাজ থামাতে চান",
    own: "অথবা নিজের বয়স লিখুন",
    need: "{age} বছর বয়সে আজকের মতো চলতে আপনার প্রায় ৳ {nest} লাগবে।",
    have: "মাসে ৳ {m} জমালে প্রায় ৳ {proj} হতে পারে।",
    short: "ঘাটতি পূরণে মাসে আরও ৳ {x} জমান।",
    ok: "আপনি ঠিক পথে আছেন। চালিয়ে যান।",
    ready: "{p}% প্রস্তুত",
    advanced: "ধারণাগুলো বদলান",
    life: "কত বছর বয়স পর্যন্ত পরিকল্পনা",
    saved: "অবসরের জন্য এখন পর্যন্ত জমেছে",
    inflation: "প্রতি বছর দাম বাড়ে (%)",
    before: "অবসরের আগে বৃদ্ধি (%)",
    after: "অবসরের পরে বৃদ্ধি (%)",
    bad: "অবসরের বয়স আপনার বয়সের চেয়ে বেশি হতে হবে, আর পরিকল্পনার বয়স তার চেয়েও বেশি।",
    note: "এগুলো আন্দাজ, প্রতিশ্রুতি নয়। দাম বাড়ে, তাই লাগবে আজকের খরচের চেয়ে বেশি।",
    houseTip: "একটি পরামর্শ: নিজের বাড়ি থাকলে ভাড়া লাগে না, মাসিক খরচ কমে যায়, তাই আপনি আরও আগে কাজ থামাতে পারেন।",
    houseLink: "ভাড়া থেকে নিজের বাড়ি দেখুন",
  },
} as const;

const n = (v: string) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);

export default function RetireTab() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];

  const [v, setV] = useState<Values>(DEFAULTS);
  const [avgSpend, setAvgSpend] = useState(0);
  const [portfolio, setPortfolio] = useState(0);

  useEffect(() => {
    const load = () => {
      try {
        setV({ ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") });
      } catch {
        /* keep defaults */
      }

      const since = Date.now() - 90 * 86_400_000;
      const spent = getTransactions()
        .filter((x) => x.type === "Expense" && new Date(x.date).getTime() >= since)
        .reduce((sum, x) => sum + x.amount, 0);

      setAvgSpend(Math.round(spent / 3));
      setPortfolio(Math.round(getPortfolioSummary().current));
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
  const saved = n(v.saved) || portfolio;

  const r = retirementPlan({
    age: n(v.age),
    retireAge: n(v.retireAge),
    lifeAge: n(v.lifeAge),
    costNow,
    saved,
    monthly: n(v.monthly),
    inflation: n(v.inflation),
    returnBefore: n(v.returnBefore),
    returnAfter: n(v.returnAfter),
  });

  const loc = lang === "bn" ? "bn-BD" : "en-US";
  const fill = (template: string, vars: Record<string, string>) =>
    template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? "");
  const say = (value: number) => sayAmount(Math.round(value), lang);

  return (
    <div className="space-y-4">
      <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <p className="text-sm font-semibold">{x.sub}</p>

        <NumField label={x.age} value={v.age} onChange={(value) => set({ age: value })} />

        <div>
          <NumField
            label={x.cost}
            value={v.costNow || (avgSpend ? String(avgSpend) : "")}
            onChange={(value) => set({ costNow: value })}
          />
          <p className="mt-1 text-xs text-[var(--muted)]">{x.costHint}</p>
        </div>

        <NumField label={x.save} value={v.monthly} onChange={(value) => set({ monthly: value })} />

        <div>
          <p className="text-sm font-semibold">{x.stop}</p>

          <div className="mt-2 flex gap-2">
            {[55, 60, 65].map((choice) => (
              <button
                key={choice}
                type="button"
                aria-pressed={n(v.retireAge) === choice}
                onClick={() => set({ retireAge: String(choice) })}
                className={`flex-1 rounded-full border px-2 py-2 text-sm font-bold ${
                  n(v.retireAge) === choice
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--background)]"
                }`}
              >
                {choice.toLocaleString(loc)}
              </button>
            ))}
          </div>

          <div className="mt-3">
            <NumField label={x.own} value={v.retireAge} onChange={(value) => set({ retireAge: value })} />
          </div>
        </div>
      </section>

      {!r.valid ? (
        <p className="rounded-2xl bg-[var(--gold-soft)] p-4 text-sm font-semibold">{x.bad}</p>
      ) : (
        <section className="rounded-3xl bg-[var(--forest)] p-5 text-[var(--on-forest)]">
          <p className="text-base font-semibold leading-snug">
            {fill(x.need, { age: n(v.retireAge).toLocaleString(loc), nest: say(r.nest) })}
          </p>

          <p className="mt-3 text-sm opacity-90">
            {fill(x.have, { m: Math.round(n(v.monthly)).toLocaleString(loc), proj: say(r.projected) })}
          </p>

          <div className="mt-3 h-2 rounded-full bg-white/15">
            <div className="h-2 rounded-full bg-[var(--gold)]" style={{ width: `${Math.max(r.readyPct, 2)}%` }} />
          </div>

          <p className="mt-1.5 text-xs opacity-80">{fill(x.ready, { p: r.readyPct.toLocaleString(loc) })}</p>

          <p className="mt-3 text-sm font-bold" style={{ color: "#D9B76A" }}>
            {r.gap <= 0 ? x.ok : fill(x.short, { x: say(r.extraMonthly) })}
          </p>
        </section>
      )}

      <details className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <summary className="cursor-pointer text-sm font-semibold">{x.advanced}</summary>

        <div className="mt-3 grid grid-cols-2 items-end gap-3">
          <NumField label={x.life} value={v.lifeAge} onChange={(value) => set({ lifeAge: value })} />
          <NumField
            label={x.saved}
            value={v.saved || (portfolio ? String(portfolio) : "")}
            onChange={(value) => set({ saved: value })}
          />
          <NumField label={x.inflation} value={v.inflation} onChange={(value) => set({ inflation: value })} />
          <NumField label={x.before} value={v.returnBefore} onChange={(value) => set({ returnBefore: value })} />
          <NumField label={x.after} value={v.returnAfter} onChange={(value) => set({ returnAfter: value })} />
        </div>
      </details>

      <p className="px-1 text-xs text-[var(--muted)]">{x.note}</p>

      <div className="rounded-2xl bg-[var(--gold-soft)] p-4">
        <p className="text-sm">{x.houseTip}</p>

        <Link href="/home-plan" className="mt-2 inline-block text-sm font-bold text-[var(--primary)]">
          {x.houseLink}
        </Link>
      </div>
    </div>
  );
}
