"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";

import MonthFocus from "@/app/components/vision/MonthFocus";
import { useLanguage } from "@/app/context/LanguageContext";
import { planState, trackMonths, type Road } from "@/app/data/dreamRoad";
import { getNetWorthNow } from "@/app/data/overview";

const TEXT = {
  en: {
    streak: "{n} months on plan in a row",
    streak1: "1 month on plan",
    streakNone: "Meet this month's target to start your streak.",
    plan: "Where the plan says you should be",
    you: "Where you are",
    justStarted: "The plan has just started. Check back next month.",
    ahead: "You are ahead of the plan. Keep going.",
    onTrack: "You are right on the plan.",
    behind: "A little behind the plan. One extra saving this month helps.",
    months: "Month by month",
    target: "target ৳{m}",
    last: "Last month you kept ৳{k} of ৳{m}.",
    lighter: "Make the plan lighter",
    noPlan: "Choose a plan first, then you can follow it here.",
    toPlan: "Go to Plan",
    empty: "Your months will appear here as you add income and spending.",
  },
  bn: {
    streak: "টানা {n} মাস পরিকল্পনা মতো",
    streak1: "১ মাস পরিকল্পনা মতো",
    streakNone: "এই মাসের লক্ষ্য পূর্ণ করলে ধারা শুরু হবে।",
    plan: "পরিকল্পনা অনুযায়ী যেখানে থাকার কথা",
    you: "আপনি যেখানে আছেন",
    justStarted: "পরিকল্পনা এইমাত্র শুরু হয়েছে। আগামী মাসে দেখুন।",
    ahead: "আপনি পরিকল্পনার চেয়ে এগিয়ে। চালিয়ে যান।",
    onTrack: "আপনি ঠিক পরিকল্পনা মতো চলছেন।",
    behind: "একটু পিছিয়ে আছেন। এই মাসে বাড়তি একটু জমালে ভালো হবে।",
    months: "মাসে মাসে",
    target: "লক্ষ্য ৳{m}",
    last: "গত মাসে ৳{m}-এর মধ্যে ৳{k} জমেছে।",
    lighter: "পরিকল্পনা হালকা করুন",
    noPlan: "আগে একটি পরিকল্পনা বেছে নিন, তারপর এখানে অনুসরণ করুন।",
    toPlan: "পরিকল্পনায় যান",
    empty: "আয় আর খরচ লিখলে আপনার মাসগুলো এখানে দেখা যাবে।",
  },
} as const;

const card = "rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4";

type Props = { road: Road | null; onPlan: () => void; hideFocus?: boolean };

export default function TrackTab({ road, onPlan, hideFocus = false }: Props) {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const loc = "en-US";
  const num = (n: number) => Math.round(n).toLocaleString(loc);

  const [worth, setWorth] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const load = () => {
      setWorth(Math.max(getNetWorthNow().netWorth, 0));
      setTick((value) => value + 1);
    };

    const timer = setTimeout(load, 0);
    const events = ["transactionsUpdated", "accountsUpdated", "debtsUpdated", "investmentsUpdated"];

    events.forEach((name) => window.addEventListener(name, load));

    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, load));
    };
  }, []);

  if (!road) {
    return (
      <section className={`${card} text-center`}>
        <p className="text-sm text-[var(--muted)]">{x.noPlan}</p>

        <button
          type="button"
          onClick={onPlan}
          className="mt-3 rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-bold text-white"
        >
          {x.toPlan}
        </button>
      </section>
    );
  }

  void tick;

  const track = trackMonths(road);
  const status = planState(road, worth);
  const top = Math.max(status.expected, worth, 1);
  const finished = track.rows.filter((row) => !row.current);
  const last = finished[finished.length - 1];

  return (
    <div className="space-y-3">
      {!hideFocus && (
      <section className={card}>
        <MonthFocus road={road} />

        <p className="mt-3 text-sm font-semibold text-[var(--primary)]">
          {track.streak === 0
            ? x.streakNone
            : track.streak === 1
              ? x.streak1
              : x.streak.replace("{n}", track.streak.toLocaleString(loc))}
        </p>
      </section>
      )}

      {last && !last.hit && (
        <section className={card}>
          <p className="text-sm">
            {x.last.replace("{k}", num(last.kept)).replace("{m}", num(road.monthly))}
          </p>

          <button
            type="button"
            onClick={onPlan}
            className="mt-2 rounded-full border border-[var(--border)] px-4 py-2 text-xs font-bold"
          >
            {x.lighter}
          </button>
        </section>
      )}

      <section className={`${card} space-y-3`}>
        {[
          [x.plan, status.expected, "bg-[var(--muted)]/50"],
          [x.you, worth, "bg-[var(--gold)]"],
        ].map(([label, value, color]) => (
          <div key={label as string}>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="text-[var(--muted)]">{label as string}</span>
              <span className="font-bold">৳ {num(value as number)}</span>
            </div>

            <div className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--border)]">
              <div
                className={`h-full rounded-full ${color as string}`}
                style={{ width: `${Math.max(2, ((value as number) / top) * 100)}%` }}
              />
            </div>
          </div>
        ))}

        <p className="text-sm font-semibold">{x[status.kind]}</p>
      </section>

      <section className={card}>
        <h2 className="text-sm font-bold">{x.months}</h2>

        {track.rows.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--muted)]">{x.empty}</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {[...track.rows].reverse().map((row) => (
              <li key={`${row.year}-${row.month}`}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">
                    {new Date(row.year, row.month, 1).toLocaleDateString(loc, { month: "long", year: "numeric" })}
                  </span>

                  <span className="flex items-center gap-1.5 text-[var(--muted)]">
                    ৳ {num(row.kept)} · {x.target.replace("{m}", num(road.monthly))}
                    {row.hit && <Check size={14} className="text-[var(--primary)]" aria-hidden="true" />}
                  </span>
                </div>

                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(2, Math.min(100, (row.kept / Math.max(road.monthly, 1)) * 100))}%`,
                      background: row.hit ? "var(--primary)" : "var(--gold)",
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
