/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/app/context/LanguageContext";
import { nothingWrittenToday, sayNothingSpent } from "@/app/data/checkIn";
import { getLiveStreak } from "@/app/data/dailyJourney";
import { getTransactions } from "@/app/data/transactions";
import { dayOf, todayLocal } from "@/app/utils/date";

/* The friend on Home: a small elephant whose pose and one short line follow the user's real month.
   Art lives in /public/friend (happy, wave, cheer, worried, sleepy). */

type Mood = "wave" | "happy" | "cheer" | "worried" | "sleepy";

type Read = { mood: Mood; streak: number };

const TEXT = {
  en: {
    wave: "Hello! Shall we write your first entry?",
    sleepy: "Did you spend anything today?",
    worried: "Spending is ahead of income this month. Let's go gently.",
    cheer: "{n} days in a row. Well done!",
    happy: "All good. Keep going like this.",
    none: "Nothing spent",
    write: "Write it",
  },
  bn: {
    wave: "হ্যালো! প্রথম হিসাবটি একসাথে লিখি?",
    sleepy: "আজ কি কিছু খরচ হয়েছে?",
    worried: "এই মাসে আয়ের চেয়ে খরচ বেশি। একটু দেখে চলি।",
    cheer: "টানা {n} দিন লিখছেন। দারুণ!",
    happy: "সব ঠিক আছে। এভাবেই চলুন।",
    none: "কিছু খরচ হয়নি",
    write: "লিখি",
  },
} as const;

function readMood(): Read {
  try {
    const all = getTransactions();
    const streak = getLiveStreak();

    if (all.length === 0) return { mood: "wave", streak };

    if (new Date().getHours() >= 18 && nothingWrittenToday()) return { mood: "sleepy", streak };

    const month = todayLocal().slice(0, 7);
    let income = 0;
    let expense = 0;

    for (const t of all) {
      if (!dayOf(t.date).startsWith(month)) continue;
      if (t.type === "Income") income += t.amount;
      if (t.type === "Expense") expense += t.amount;
    }

    if (income > 0 && expense > income) return { mood: "worried", streak };

    if (streak >= 3) return { mood: "cheer", streak };

    return { mood: "happy", streak };
  } catch {
    return { mood: "happy", streak: 0 };
  }
}

export default function FriendCard() {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];
  const [read, setRead] = useState<Read | null>(null);
  const [poke, setPoke] = useState(0);

  useEffect(() => {
    const load = () => setRead(readMood());
    const first = setTimeout(load, 0);
    const events = ["transactionsUpdated", "dailyJourneyUpdated", "settingsUpdated"];

    events.forEach((name) => window.addEventListener(name, load));

    const every = setInterval(load, 60000);

    return () => {
      clearTimeout(first);
      clearInterval(every);
      events.forEach((name) => window.removeEventListener(name, load));
    };
  }, []);

  if (!read) return null;

  const asks = read.mood === "sleepy" || read.mood === "wave";
  const line = x[read.mood].replace("{n}", String(read.streak));

  function nothing() {
    sayNothingSpent();
    setRead(readMood());
  }

  function write() {
    window.dispatchEvent(new Event("openAdd"));
  }

  return (
    <section className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] py-2 pl-2 pr-4">
      <button
        type="button"
        onClick={() => setPoke((n) => n + 1)}
        aria-label="Friend"
        className="friend-img shrink-0"
      >
        <img
          key={`${read.mood}-${poke}`}
          src={`/friend/${read.mood}.webp`}
          alt=""
          width={482}
          height={520}
          className="friend-pop h-[92px] w-auto"
          decoding="async"
        />
      </button>

      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold leading-snug text-[var(--foreground)]">{line}</p>

        {asks && (
          <div className="mt-2 flex flex-wrap gap-2">
            {read.mood === "sleepy" && (
              <button
                type="button"
                onClick={nothing}
                className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-[13px] font-bold text-[var(--foreground)]"
              >
                {x.none}
              </button>
            )}
            <button
              type="button"
              onClick={write}
              className="rounded-xl bg-[var(--primary)] px-3 py-1.5 text-[13px] font-bold text-white"
            >
              {x.write}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
