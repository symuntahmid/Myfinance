"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/app/context/LanguageContext";
import { requiredMonthly, trackMonths } from "@/app/data/dreamRoad";
import { getNetWorthNow } from "@/app/data/overview";
import { recordJourney } from "@/app/data/journey";
import { isoDay, saveVision, type Vision } from "@/app/data/vision";

/* The month-end check-in: a calm look at last month, and an easy way to
   make the plan lighter instead of giving up. */

const TEXT = {
  en: {
    title: "{m} check-in",
    hit: "You kept ৳{k}. The target of ৳{t} was met. That is a month closer.",
    miss: "You kept ৳{k} of ৳{t}. That is okay. Every month counts, and you can make the plan lighter.",
    keep: "Keep my plan",
    lighter: "Lighter: ৳{m} a month",
    lighterHint: "5 more years",
  },
  bn: {
    title: "{m} মাসের হিসাব",
    hit: "আপনি ৳{k} জমিয়েছেন। ৳{t}-এর লক্ষ্য পূর্ণ হয়েছে। এক মাস আরও কাছে।",
    miss: "৳{t}-এর মধ্যে ৳{k} জমেছে। ঠিক আছে। প্রতিটি মাসই গুরুত্বপূর্ণ, চাইলে পরিকল্পনা হালকা করতে পারেন।",
    keep: "পরিকল্পনা থাকুক",
    lighter: "হালকা: মাসে ৳{m}",
    lighterHint: "আরও ৫ বছর",
  },
} as const;

export default function CheckIn({ vision }: { vision: Vision }) {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const loc = lang === "bn" ? "bn-BD" : "en-US";
  const num = (n: number) => Math.round(n).toLocaleString(loc);

  const [worth, setWorth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setWorth(Math.max(getNetWorthNow().netWorth, 0)), 0);

    return () => clearTimeout(timer);
  }, []);

  const road = vision.road;

  if (!road || vision.dream === null) return null;

  const finished = trackMonths(road).rows.filter((row) => !row.current);
  const last = finished[finished.length - 1];

  if (!last) return null;

  const key = `${last.year}-${last.month}`;

  if (vision.checkedMonth === key) return null;

  const newYears = Math.min(road.years + 5, 60);
  const lighterMonthly = requiredMonthly(worth, vision.dream, newYears);

  const lighter = () => {
    saveVision({
      checkedMonth: key,
      road: { years: newYears, startDay: isoDay(), startWorth: worth, monthly: lighterMonthly },
    });
  };

  return (
    <section className="rounded-2xl border border-[var(--gold)]/50 bg-[var(--gold-soft)]/40 p-4">
      <h2 className="text-sm font-bold">
        {x.title.replace("{m}", new Date(last.year, last.month, 1).toLocaleDateString(loc, { month: "long" }))}
      </h2>

      <p className="mt-1 text-sm">
        {(last.hit ? x.hit : x.miss)
          .replace("{k}", num(last.kept))
          .replace("{t}", num(road.monthly))}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            if (last.hit) recordJourney("month", key, last.kept);
            saveVision({ checkedMonth: key });
          }}
          className="rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white"
        >
          {x.keep}
        </button>

        {!last.hit && lighterMonthly > 0 && road.years < 60 && (
          <button
            type="button"
            onClick={lighter}
            className="rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-xs font-bold"
          >
            {x.lighter.replace("{m}", num(lighterMonthly))} · {x.lighterHint}
          </button>
        )}
      </div>
    </section>
  );
}
