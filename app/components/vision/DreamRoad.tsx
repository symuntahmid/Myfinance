"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/app/context/LanguageContext";
import {
  effortOf,
  expectedWorth,
  monthsSince,
  monthsToDream,
  readMoney,
  requiredMonthly,
  YEAR_CHOICES,
  type Money,
} from "@/app/data/dreamRoad";
import { isoDay, saveVision, type Vision } from "@/app/data/vision";
import { RATES } from "@/app/data/timeMachine";

/* The road: how long it takes at the person's own pace, what to save to
   arrive by a chosen year, and a calm check of where they stand today. */

const TEXT = {
  en: {
    title: "The road to your dream",
    nowTitle: "Your month today",
    earn: "You earn",
    spend: "You spend",
    keep: "You keep",
    noData: "Add your income and spending, and this road becomes yours.",
    paceTitle: "How long it takes",
    atPace: "Saving ৳{m} a month",
    investIt: "Investing it at {r}% a year",
    years: "about {n} years",
    year1: "about 1 year",
    never: "more than 60 years",
    nothing: "You are not keeping money each month yet, so the road cannot start. One small saving a month begins it.",
    pickTitle: "Choose when you want to arrive",
    pickAsk: "To arrive in {n} years, save",
    perMonth: "a month",
    share: "That is {p}% of what you earn.",
    more: "That is ৳{m} more than you keep now.",
    enough: "You already keep enough for this.",
    easy: "Comfortable. Many people can do this.",
    stretch: "A stretch, but possible with focus.",
    hard: "Very hard. A longer time, or a higher income, makes it kinder.",
    start: "Start this plan",
    planTitle: "Your plan",
    planLine: "Arrive in {y}. Save ৳{m} a month.",
    expects: "The plan expects you to have ৳{e} by now.",
    have: "You have ৳{w}.",
    ahead: "You are ahead of the plan. Keep going.",
    onTrack: "You are right on the plan.",
    behind: "A little behind the plan. One extra saving this month helps.",
    justStarted: "The plan has just started. Check back next month.",
    change: "Change plan",
    note:
      "These are estimates, not promises. Investments can go up and down, and prices rise over the years, so ৳1 crore later buys less than today.",
  },
  bn: {
    title: "স্বপ্নে পৌঁছানোর পথ",
    nowTitle: "আপনার আজকের মাস",
    earn: "আয়",
    spend: "খরচ",
    keep: "জমে",
    noData: "আয় আর খরচ লিখুন, তাহলে এই পথ আপনার নিজের হবে।",
    paceTitle: "কত সময় লাগবে",
    atPace: "মাসে ৳{m} জমালে",
    investIt: "সেটা বছরে {r}% এ বিনিয়োগ করলে",
    years: "প্রায় {n} বছর",
    year1: "প্রায় ১ বছর",
    never: "৬০ বছরের বেশি",
    nothing: "এখন প্রতি মাসে টাকা জমছে না, তাই পথ শুরু হচ্ছে না। মাসে অল্প একটু জমালেই শুরু হবে।",
    pickTitle: "কবে পৌঁছাতে চান বেছে নিন",
    pickAsk: "{n} বছরে পৌঁছাতে মাসে জমাতে হবে",
    perMonth: "প্রতি মাসে",
    share: "এটা আপনার আয়ের {p}%।",
    more: "এখন যা জমে তার চেয়ে ৳{m} বেশি।",
    enough: "এই লক্ষ্যের জন্য এখনই যথেষ্ট জমছে।",
    easy: "সহজ। অনেকেই পারেন।",
    stretch: "একটু কষ্টের, কিন্তু মন দিলে সম্ভব।",
    hard: "খুব কঠিন। বেশি সময় বা বেশি আয় হলে সহজ হবে।",
    start: "এই পরিকল্পনা শুরু করুন",
    planTitle: "আপনার পরিকল্পনা",
    planLine: "{y} সালে পৌঁছাবেন। মাসে ৳{m} জমান।",
    expects: "পরিকল্পনা অনুযায়ী এখন আপনার ৳{e} থাকার কথা।",
    have: "আপনার আছে ৳{w}।",
    ahead: "আপনি পরিকল্পনার চেয়ে এগিয়ে। চালিয়ে যান।",
    onTrack: "আপনি ঠিক পরিকল্পনা মতো চলছেন।",
    behind: "একটু পিছিয়ে আছেন। এই মাসে বাড়তি একটু জমালে ভালো হবে।",
    justStarted: "পরিকল্পনা এইমাত্র শুরু হয়েছে। আগামী মাসে দেখুন।",
    change: "পরিকল্পনা বদলান",
    note:
      "এগুলো আন্দাজ, প্রতিশ্রুতি নয়। বিনিয়োগ ওঠানামা করে, আর দাম বাড়ে, তাই কয়েক বছর পরের ১ কোটি আজকের চেয়ে কম কিনবে।",
  },
} as const;

const card = "rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4";

type Props = { dream: number; vision: Vision };

export default function DreamRoad({ dream, vision }: Props) {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const loc = lang === "bn" ? "bn-BD" : "en-US";
  const num = (n: number) => Math.round(n).toLocaleString(loc);
  const fill = (text: string, vars: Record<string, string>) =>
    text.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? "");

  const [money, setMoney] = useState<Money | null>(null);
  const [years, setYears] = useState(20);
  const [replanning, setReplanning] = useState(false);

  useEffect(() => {
    const load = () => setMoney(readMoney());
    const timer = setTimeout(load, 0);
    const events = ["transactionsUpdated", "accountsUpdated", "debtsUpdated", "investmentsUpdated", "goalsUpdated"];

    events.forEach((name) => window.addEventListener(name, load));

    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, load));
    };
  }, []);

  if (!money) return null;

  const yearsText = (months: number | null) => {
    if (months === null) return x.never;

    const n = Math.max(1, Math.round(months / 12));

    return n === 1 ? x.year1 : fill(x.years, { n: n.toLocaleString(loc) });
  };

  const roadLine = (label: string, months: number | null) => (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-sm">{label}</span>
      <span className="shrink-0 text-sm font-bold">{yearsText(months)}</span>
    </div>
  );

  const needed = requiredMonthly(money.worth, dream, years);
  const effort = effortOf(needed, money.income);
  const share = money.income > 0 ? Math.round((needed / money.income) * 100) : null;
  const gap = Math.max(needed - money.keep, 0);

  const road = vision.road;
  const showPlan = road !== null && !replanning;

  const start = () => {
    saveVision({
      road: { years, startDay: isoDay(), startWorth: money.worth, monthly: needed },
    });
    setReplanning(false);
  };

  const planStatus = (() => {
    if (!road) return null;

    const elapsed = monthsSince(road.startDay);

    if (elapsed < 1) return { kind: "justStarted" as const, expected: road.startWorth };

    const expected = expectedWorth(road, elapsed);
    const ratio = expected > 0 ? money.worth / expected : 1;

    return {
      kind: ratio >= 1.03 ? ("ahead" as const) : ratio >= 0.95 ? ("onTrack" as const) : ("behind" as const),
      expected,
    };
  })();

  return (
    <section className={`${card} space-y-4`}>
      <h2 className="text-base font-bold">{x.title}</h2>

      {/* 1. Their own month */}

      <div>
        <p className="text-sm font-semibold">{x.nowTitle}</p>

        {money.hasData ? (
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            {[
              [x.earn, money.income],
              [x.spend, money.expense],
              [x.keep, money.keep],
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-xl bg-[var(--background)] px-1 py-2.5">
                <p className="text-[11px] text-[var(--muted)]">{label}</p>
                <p className="text-sm font-bold">৳ {num(value as number)}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm text-[var(--muted)]">{x.noData}</p>
        )}
      </div>

      {/* 2. How long at their own pace */}

      {money.keep > 0 ? (
        <div>
          <p className="text-sm font-semibold">{x.paceTitle}</p>

          <div className="mt-1 divide-y divide-[var(--border)]">
            {roadLine(
              fill(x.atPace, { m: num(money.keep) }),
              monthsToDream(money.worth, dream, money.keep, RATES.save)
            )}
            {roadLine(
              fill(x.investIt, { r: String(RATES.invest) }),
              monthsToDream(money.worth, dream, money.keep, RATES.invest)
            )}
          </div>
        </div>
      ) : (
        money.hasData && <p className="text-sm text-[var(--muted)]">{x.nothing}</p>
      )}

      {/* 3. Plan or choose */}

      {showPlan && road && planStatus ? (
        <div className="rounded-xl bg-[var(--background)] p-3">
          <p className="text-sm font-bold">{x.planTitle}</p>

          <p className="mt-1 text-sm">
            {fill(x.planLine, {
              y: (new Date().getFullYear() + road.years).toLocaleString(loc, { useGrouping: false }),
              m: num(road.monthly),
            })}
          </p>

          <div className="mt-3 space-y-1.5">
            {[
              [x.expects.replace("{e}", num(planStatus.expected)), planStatus.expected],
              [x.have.replace("{w}", num(money.worth)), money.worth],
            ].map(([label, value], index) => {
              const top = Math.max(planStatus.expected, money.worth, 1);

              return (
                <div key={index}>
                  <p className="text-xs text-[var(--muted)]">{label as string}</p>

                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--border)]">
                    <div
                      className={`h-full rounded-full ${index === 0 ? "bg-[var(--muted)]/50" : "bg-[var(--gold)]"}`}
                      style={{ width: `${Math.max(2, ((value as number) / top) * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-sm font-semibold text-[var(--primary)]">{x[planStatus.kind]}</p>

          <button
            type="button"
            onClick={() => setReplanning(true)}
            className="mt-2 text-xs font-bold text-[var(--muted)] underline"
          >
            {x.change}
          </button>
        </div>
      ) : (
        <div>
          <p className="text-sm font-semibold">{x.pickTitle}</p>

          <div className="mt-2 flex gap-2">
            {YEAR_CHOICES.map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => setYears(choice)}
                aria-pressed={years === choice}
                className={`flex-1 rounded-full border px-2 py-2 text-sm font-bold ${
                  years === choice
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--background)]"
                }`}
              >
                {choice.toLocaleString(loc)}
              </button>
            ))}
          </div>

          <div className="mt-3 rounded-xl bg-[var(--background)] p-3">
            <p className="text-sm text-[var(--muted)]">
              {fill(x.pickAsk, { n: years.toLocaleString(loc) })}
            </p>

            {needed > 0 ? (
              <>
                <p className="text-2xl font-extrabold">
                  ৳ {num(needed)} <span className="text-sm font-semibold text-[var(--muted)]">{x.perMonth}</span>
                </p>

                {share !== null && <p className="text-sm">{fill(x.share, { p: share.toLocaleString(loc) })}</p>}

                <p className="mt-1 text-sm text-[var(--muted)]">
                  {gap > 0 ? fill(x.more, { m: num(gap) }) : x.enough}
                </p>

                {effort !== "unknown" && <p className="mt-1 text-sm font-semibold">{x[effort]}</p>}
              </>
            ) : (
              <p className="text-base font-bold text-[var(--primary)]">{x.enough}</p>
            )}
          </div>

          <button
            type="button"
            onClick={start}
            className="mt-3 w-full rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white"
          >
            {x.start}
          </button>
        </div>
      )}

      <p className="text-xs leading-relaxed text-[var(--muted)]">{x.note}</p>
    </section>
  );
}
