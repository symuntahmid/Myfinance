"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useLanguage } from "@/app/context/LanguageContext";
import { nothingWrittenToday, sayNothingSpent } from "@/app/data/checkIn";
import { getLiveStreak } from "@/app/data/dailyJourney";
import { getTransactions } from "@/app/data/transactions";
import { dayOf, todayLocal } from "@/app/utils/date";

/* A small coin-with-a-sprout that lives in the Home header.
   Its face follows your real month: waiting, worried, cheering, or just happy.
   Tap it and it says one short thing, and can take the "nothing spent" tap for you. */

type Mood = "hello" | "waiting" | "worried" | "cheer" | "happy";

type Read = { mood: Mood; streak: number };

const TEXT = {
  en: {
    hello: "Hello! Shall we write your first entry?",
    waiting: "Did you spend anything today?",
    worried: "Spending is ahead of income this month. Let's go gently.",
    cheer: "{n} days in a row. Nice!",
    happy: "All good. Keep going like this.",
    none: "Nothing spent",
    write: "Write it",
    label: "Your companion",
  },
  bn: {
    hello: "হ্যালো! প্রথম হিসাবটি একসাথে লিখি?",
    waiting: "আজ কি কিছু খরচ হয়েছে?",
    worried: "এই মাসে আয়ের চেয়ে খরচ বেশি। একটু দেখে চলি।",
    cheer: "টানা {n} দিন লিখছেন। দারুণ!",
    happy: "সব ঠিক আছে। এভাবেই চলুন।",
    none: "কিছু খরচ হয়নি",
    write: "লিখি",
    label: "আপনার সঙ্গী",
  },
} as const;

function readMood(): Read {
  try {
    const all = getTransactions();
    const streak = getLiveStreak();

    if (all.length === 0) return { mood: "hello", streak };

    if (new Date().getHours() >= 18 && nothingWrittenToday()) return { mood: "waiting", streak };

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
  } catch {
    /* fall through to the friendly default */
  }

  return { mood: "happy", streak: 0 };
}

function Face({ mood }: { mood: Mood }) {
  const ink = "#23302b";
  const sleepy = mood === "waiting";

  return (
    <svg viewBox="0 0 48 48" className="cmp-bob h-full w-full" aria-hidden>
      {/* sprout */}
      <path d="M24 9 C24 6 24 5 24 3" stroke="#2f8f5b" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M24 6 C20 2 15 3 14 6 C18 8 22 8 24 6Z" fill="#3fae6f" />
      <path d="M24 5 C27 1 32 1 34 4 C30 7 26 7 24 5Z" fill="#2f8f5b" />
      {/* coin body */}
      <circle cx="24" cy="28" r="18" fill="#f2b632" />
      <circle cx="24" cy="28" r="18" fill="none" stroke="#d9971a" strokeWidth="2" />
      <circle cx="24" cy="28" r="15" fill="none" stroke="#c98a12" strokeWidth="1.4" strokeDasharray="1.6 2.6" opacity=".8" />
      <path d="M12 22 Q14 15 21 13" stroke="#fff3c4" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".7" />
      {/* cheeks */}
      <circle cx="15.5" cy="31" r="2.6" fill="#f08a6b" opacity=".55" />
      <circle cx="32.5" cy="31" r="2.6" fill="#f08a6b" opacity=".55" />
      {/* eyes */}
      {sleepy ? (
        <g stroke={ink} strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M16 25 Q19 27.5 22 25" />
          <path d="M26 25 Q29 27.5 32 25" />
        </g>
      ) : (
        <g fill={ink} className="cmp-blink">
          <ellipse cx="19" cy="25" rx="2.1" ry="2.6" />
          <ellipse cx="29" cy="25" rx="2.1" ry="2.6" />
        </g>
      )}
      {/* brows for worry */}
      {mood === "worried" && (
        <g stroke={ink} strokeWidth="1.8" strokeLinecap="round">
          <path d="M15.5 20.5 L21 19.5" />
          <path d="M32.5 20.5 L27 19.5" />
        </g>
      )}
      {/* mouth */}
      {mood === "cheer" || mood === "hello" ? (
        <path d="M18 31 Q24 41 30 31 Z" fill={ink} />
      ) : mood === "worried" ? (
        <path d="M19.5 35 Q24 31 28.5 35" stroke={ink} strokeWidth="2" strokeLinecap="round" fill="none" />
      ) : mood === "waiting" ? (
        <ellipse cx="24" cy="34" rx="2.2" ry="1.8" fill={ink} />
      ) : (
        <path d="M18.5 32 Q24 37.5 29.5 32" stroke={ink} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}

export default function Companion() {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];
  const [read, setRead] = useState<Read>({ mood: "happy", streak: 0 });
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const load = () => setRead(readMood());
    const first = setTimeout(() => {
      setMounted(true);
      load();
    }, 0);
    const events = ["transactionsUpdated", "dailyJourneyUpdated", "settingsUpdated"];

    events.forEach((name) => window.addEventListener(name, load));
    const every = setInterval(load, 60000);

    return () => {
      clearTimeout(first);
      clearInterval(every);
      events.forEach((name) => window.removeEventListener(name, load));
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function toggle() {
    if (timer.current) clearTimeout(timer.current);

    setOpen((was) => {
      if (!was) timer.current = setTimeout(() => setOpen(false), 6000);

      return !was;
    });
  }

  function nothing() {
    sayNothingSpent();
    setOpen(false);
    setRead(readMood());
  }

  function write() {
    setOpen(false);
    window.dispatchEvent(new Event("openAdd"));
  }

  const line = x[read.mood].replace("{n}", String(read.streak));
  const asks = read.mood === "waiting" || read.mood === "hello";

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-label={x.label}
        className="relative h-11 w-11 shrink-0 rounded-full bg-white/10"
      >
        <Face mood={read.mood} />
        {read.mood === "waiting" && (
          <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-[var(--forest)] bg-[var(--gold)]" />
        )}
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            role="status"
            className="toast-in fixed left-4 right-4 z-[60] max-w-xs rounded-2xl bg-[var(--card)] px-4 py-3 text-[var(--foreground)] shadow-[0_8px_24px_rgba(0,0,0,.22)]"
            style={{ top: "calc(4.6rem + env(safe-area-inset-top, 0px))" }}
          >
            <p className="text-[14px] font-semibold leading-snug">{line}</p>

            {asks && (
              <div className="mt-2.5 flex gap-2">
                {read.mood === "waiting" && (
                  <button type="button" onClick={nothing} className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-[13px] font-bold">
                    {x.none}
                  </button>
                )}
                <button type="button" onClick={write} className="rounded-xl bg-[var(--primary)] px-3 py-1.5 text-[13px] font-bold text-white">
                  {x.write}
                </button>
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
