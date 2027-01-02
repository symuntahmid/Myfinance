/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useLanguage } from "@/app/context/LanguageContext";
import { nothingWrittenToday, sayNothingSpent } from "@/app/data/checkIn";
import { getLiveStreak } from "@/app/data/dailyJourney";
import { getTransactions } from "@/app/data/transactions";
import { dayOf, todayLocal } from "@/app/utils/date";

/* The elephant friend, in the empty middle of the Home header.
   Its pose follows the user's real month. Tap it for one short line.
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
    label: "Your friend",
  },
  bn: {
    wave: "হ্যালো! প্রথম হিসাবটি একসাথে লিখি?",
    sleepy: "আজ কি কিছু খরচ হয়েছে?",
    worried: "এই মাসে আয়ের চেয়ে খরচ বেশি। একটু দেখে চলি।",
    cheer: "টানা {n} দিন লিখছেন। দারুণ!",
    happy: "সব ঠিক আছে। এভাবেই চলুন।",
    none: "কিছু খরচ হয়নি",
    write: "লিখি",
    label: "আপনার বন্ধু",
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

export default function FriendAvatar() {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];
  const [read, setRead] = useState<Read | null>(null);
  const [open, setOpen] = useState(false);
  const [poke, setPoke] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  if (!read) return <div className="h-16 w-16 shrink-0" />;

  const asks = read.mood === "sleepy" || read.mood === "wave";
  const line = x[read.mood].replace("{n}", String(read.streak));

  function toggle() {
    if (timer.current) clearTimeout(timer.current);

    setPoke((n) => n + 1);
    setOpen((was) => {
      if (!was) timer.current = setTimeout(() => setOpen(false), 7000);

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

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-label={x.label}
        className="friend-img relative flex h-16 w-16 shrink-0 items-end justify-center rounded-full bg-[#eaf5ee]/95"
      >
        <img
          key={`${read.mood}-${poke}`}
          src={`/friend/${read.mood}.webp`}
          alt=""
          width={482}
          height={520}
          className="friend-pop -mb-0.5 h-[72px] w-auto max-w-none"
          decoding="async"
        />
        {asks && (
          <span className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-[var(--forest)] bg-[var(--gold)]" />
        )}
      </button>

      {open &&
        createPortal(
          <div
            role="status"
            className="friend-bubble fixed inset-x-4 z-[60] mx-auto max-w-sm rounded-2xl bg-[var(--card)] px-4 py-3 text-[var(--foreground)] shadow-[0_8px_24px_rgba(0,0,0,.22)]"
            style={{ top: "calc(5.6rem + env(safe-area-inset-top, 0px))" }}
          >
            <p className="text-[14px] font-semibold leading-snug">{line}</p>

            {asks && (
              <div className="mt-2.5 flex gap-2">
                {read.mood === "sleepy" && (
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
