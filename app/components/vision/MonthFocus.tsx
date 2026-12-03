"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/app/context/LanguageContext";
import { planState, trackMonths, type PlanKind, type Road } from "@/app/data/dreamRoad";
import { getNetWorthNow } from "@/app/data/overview";

/* The one thing to do: how much to save this month, and how far along. */

const TEXT = {
  en: {
    save: "Save ৳{m} this month",
    saved: "৳{s} saved so far",
    percent: "{p}% done",
    done: "This month's target is done. Well done.",
    onTrack: "On plan",
    ahead: "Ahead of plan",
    behind: "A little behind",
    justStarted: "Just started",
  },
  bn: {
    save: "এই মাসে জমান ৳{m}",
    saved: "এখন পর্যন্ত জমেছে ৳{s}",
    percent: "{p}% হয়েছে",
    done: "এই মাসের লক্ষ্য পূর্ণ। দারুণ!",
    onTrack: "পরিকল্পনা মতো",
    ahead: "পরিকল্পনার চেয়ে এগিয়ে",
    behind: "একটু পিছিয়ে",
    justStarted: "এইমাত্র শুরু",
  },
} as const;

export default function MonthFocus({ road, dark = false }: { road: Road; dark?: boolean }) {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const loc = lang === "bn" ? "bn-BD" : "en-US";
  const num = (n: number) => Math.round(n).toLocaleString(loc);

  const [state, setState] = useState<{ saved: number; kind: PlanKind } | null>(null);

  useEffect(() => {
    const load = () => {
      const month = trackMonths(road);

      setState({
        saved: month.saved,
        kind: planState(road, Math.max(getNetWorthNow().netWorth, 0)).kind,
      });
    };

    const timer = setTimeout(load, 0);
    const events = ["transactionsUpdated", "accountsUpdated", "debtsUpdated", "investmentsUpdated", "visionUpdated"];

    events.forEach((name) => window.addEventListener(name, load));

    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, load));
    };
  }, [road]);

  if (!state) return null;

  const percent = road.monthly > 0 ? Math.min(100, Math.round((state.saved / road.monthly) * 100)) : 0;
  const complete = percent >= 100;
  const muted = dark ? "text-white/70" : "text-[var(--muted)]";

  return (
    <div>
      <div className="flex items-start justify-between gap-2">
        <p className="text-base font-bold leading-snug">{x.save.replace("{m}", num(road.monthly))}</p>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            state.kind === "behind"
              ? "bg-[var(--sun)]/20 text-[var(--sun)]"
              : dark
                ? "bg-white/15 text-white"
                : "bg-[var(--primary)]/10 text-[var(--primary)]"
          }`}
        >
          {x[state.kind]}
        </span>
      </div>

      <div
        className={`mt-2 h-2 overflow-hidden rounded-full ${dark ? "bg-white/20" : "bg-[var(--border)]"}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.max(percent, 2)}%`, background: dark ? "#D9B76A" : "var(--gold)" }}
        />
      </div>

      <p className={`mt-1.5 text-xs ${muted}`}>
        {complete
          ? x.done
          : `${x.saved.replace("{s}", num(state.saved))} · ${x.percent.replace("{p}", percent.toLocaleString(loc))}`}
      </p>
    </div>
  );
}
