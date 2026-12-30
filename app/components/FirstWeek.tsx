"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { getSettings } from "@/app/data/settings";
import { getTransactions } from "@/app/data/transactions";
import { getGoals } from "@/app/data/goals";
import { PLAN_KEY } from "@/app/data/plan";

/* Three small steps for a new user, picked from what they said matters most.
   Each ticks itself from real data. It goes away when all three are done. */

const OFF = "myfinance-firstweek-off";
const WELCOME = "myfinance-welcome";
const HISTORY = "myfinance-streak-history";

type Step = { id: string; done: boolean; text: string; href?: string };

const TEXT = {
  en: {
    title: "Your first week",
    first: "Write your first entry",
    goal: "Set your first goal",
    budget: "Set your budget",
    days: "Write on 3 different days",
  },
  bn: {
    title: "আপনার প্রথম সপ্তাহ",
    first: "প্রথম হিসাবটি লিখুন",
    goal: "প্রথম লক্ষ্য ঠিক করুন",
    budget: "বাজেট ঠিক করুন",
    days: "৩ আলাদা দিন হিসাব লিখুন",
  },
} as const;

function read(): { steps: boolean[]; focus: string | null } | null {
  try {
    if (localStorage.getItem(OFF) || !localStorage.getItem(WELCOME)) return null;

    const history = JSON.parse(localStorage.getItem(HISTORY) || "[]");
    const focus = getSettings().focus ?? null;

    return {
      focus,
      steps: [
        getTransactions().length > 0,
        focus === "save" ? getGoals().length > 0 : focus === "control" ? !!localStorage.getItem(PLAN_KEY) : false,
        Array.isArray(history) && history.length >= 3,
      ],
    };
  } catch {
    return null;
  }
}

export default function FirstWeek() {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];
  const [state, setState] = useState<{ steps: boolean[]; focus: string | null } | null>(null);

  useEffect(() => {
    const load = () => setState(read());

    load();

    const events = ["transactionsUpdated", "goalsUpdated", "planUpdated", "dailyJourneyUpdated", "settingsUpdated"];

    events.forEach((name) => window.addEventListener(name, load));

    return () => events.forEach((name) => window.removeEventListener(name, load));
  }, []);

  if (!state) return null;

  const { steps: done, focus } = state;
  const middle: Step | null =
    focus === "save"
      ? { id: "goal", done: done[1], text: x.goal, href: "/goals" }
      : focus === "control"
        ? { id: "budget", done: done[1], text: x.budget, href: "/budget" }
        : null;

  const steps: Step[] = [
    { id: "first", done: done[0], text: x.first },
    ...(middle ? [middle] : []),
    { id: "days", done: done[2], text: x.days },
  ];

  if (steps.every((s) => s.done)) return null;

  const count = steps.filter((s) => s.done).length;

  function close() {
    try {
      localStorage.setItem(OFF, "1");
    } catch {}
    setState(null);
  }

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-bold text-[var(--foreground)]">{x.title}</h2>
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-semibold text-[var(--muted)]">
            {count}/{steps.length}
          </span>
          <button type="button" aria-label="Close" onClick={close} className="p-1 text-[var(--muted)]">
            <X size={14} />
          </button>
        </div>
      </div>

      <ul className="mt-2 space-y-1.5">
        {steps.map((s) => {
          const row = (
            <>
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  s.done ? "border-transparent bg-[var(--success)] text-white" : "border-[var(--border)]"
                }`}
              >
                {s.done && <Check size={12} strokeWidth={3} />}
              </span>
              <span className={`text-[13.5px] ${s.done ? "text-[var(--muted)] line-through" : "font-semibold text-[var(--foreground)]"}`}>
                {s.text}
              </span>
            </>
          );

          return (
            <li key={s.id}>
              {s.href && !s.done ? (
                <Link href={s.href} className="flex items-center gap-2.5">
                  {row}
                </Link>
              ) : (
                <div className="flex items-center gap-2.5">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
