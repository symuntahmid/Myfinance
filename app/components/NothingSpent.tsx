"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { nothingWrittenToday, sayNothingSpent } from "@/app/data/checkIn";
import { playSound } from "@/app/utils/sound";

/* One tap on a quiet day. Shows from 6 PM, until something is written or tapped. */

const FROM_HOUR = 18;

const TEXT = {
  en: {
    ask: "Nothing spent today?",
    yes: "Yes, nothing",
    done: (n: number) => (n > 1 ? `Counted. ${n}-day streak` : "Counted for today"),
  },
  bn: {
    ask: "আজ কিছু খরচ হয়নি?",
    yes: "হ্যাঁ, কিছু না",
    done: (n: number) => (n > 1 ? `গোনা হয়েছে। ${n} দিনের ধারা` : "আজকের দিন গোনা হয়েছে"),
  },
} as const;

export default function NothingSpent() {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];

  const [show, setShow] = useState(false);
  const [streak, setStreak] = useState<number | null>(null);

  useEffect(() => {
    const load = () => {
      setShow(new Date().getHours() >= FROM_HOUR && nothingWrittenToday());
    };

    load();

    const timer = setInterval(load, 60_000);
    const events = ["transactionsUpdated", "dailyJourneyUpdated"];

    events.forEach((name) => window.addEventListener(name, load));

    return () => {
      clearInterval(timer);
      events.forEach((name) => window.removeEventListener(name, load));
    };
  }, []);

  /* After the tap, show the thank-you for a moment, then step aside. */
  useEffect(() => {
    if (streak === null) {
      return;
    }

    const timer = setTimeout(() => setStreak(null), 3000);

    return () => clearTimeout(timer);
  }, [streak]);

  if (streak !== null) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--success)]">
        <Check size={18} aria-hidden="true" />
        {x.done(streak)}
      </div>
    );
  }

  if (!show) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] py-2 pl-4 pr-2">
      <span className="min-w-0 truncate text-sm font-medium">{x.ask}</span>

      <button
        type="button"
        onClick={() => {
          playSound("tick");
          setStreak(sayNothingSpent());
        }}
        className="shrink-0 rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white active:scale-95"
      >
        {x.yes}
      </button>
    </div>
  );
}
