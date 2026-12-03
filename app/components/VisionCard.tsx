"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Mountain } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { getNetWorthNow } from "@/app/data/overview";
import {
  getVision,
  sayAmount,
  stepDone,
  stepOfDay,
  toggleStep,
  type Vision,
} from "@/app/data/vision";

/* A calm home card: the dream, the identity line, and today's one step. */

const TEXT = {
  en: {
    empty: "What are you building?",
    emptyHint: "Set your big number. It takes a minute.",
    step: "Today's step",
    did: "I did it",
    done: "Done today",
    toward: "of ৳ {a}",
  },
  bn: {
    empty: "আপনি কী গড়তে চান?",
    emptyHint: "আপনার বড় সংখ্যাটি ঠিক করুন। এক মিনিটের কাজ।",
    step: "আজকের ধাপ",
    did: "করেছি",
    done: "আজ হয়ে গেছে",
    toward: "৳ {a}-এর মধ্যে",
  },
} as const;

export default function VisionCard() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];

  const [vision, setVision] = useState<Vision | null>(null);
  const [worth, setWorth] = useState(0);

  useEffect(() => {
    const load = () => {
      setVision(getVision());
      setWorth(Math.max(getNetWorthNow().netWorth, 0));
    };

    const timer = setTimeout(load, 0);
    const events = ["visionUpdated", "accountsUpdated", "transactionsUpdated", "debtsUpdated"];

    events.forEach((name) => window.addEventListener(name, load));

    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, load));
    };
  }, []);

  if (!vision) return null;

  const shell = "block rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3.5";

  if (vision.dream === null) {
    return (
      <Link href="/vision" className={`${shell} flex items-center gap-3`}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--background)] text-[var(--primary)]">
          <Mountain size={20} aria-hidden="true" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">{x.empty}</span>
          <span className="block text-xs text-[var(--muted)]">{x.emptyHint}</span>
        </span>

        <ChevronRight size={18} className="text-[var(--muted)]" aria-hidden="true" />
      </Link>
    );
  }

  const done = stepDone(vision);
  const percent = Math.min(100, (worth / vision.dream) * 100);

  return (
    <section className={shell}>
      <Link href="/vision" className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-lg font-extrabold leading-tight">
            ৳ {sayAmount(worth, lang)}{" "}
            <span className="text-xs font-semibold text-[var(--muted)]">
              {x.toward.replace("{a}", sayAmount(vision.dream, lang))}
            </span>
          </span>

          {vision.identity && (
            <span className="mt-0.5 block truncate text-xs text-[var(--muted)]">
              {vision.identity}
            </span>
          )}
        </span>

        <ChevronRight size={18} className="mt-1 shrink-0 text-[var(--muted)]" aria-hidden="true" />
      </Link>

      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full rounded-full bg-[var(--gold)]"
          style={{ width: `${Math.max(1.5, percent)}%` }}
        />
      </div>

      <div className="mt-3 flex items-center gap-3">
        <p className="min-w-0 flex-1 text-sm font-medium leading-snug">
          <span className="text-xs text-[var(--muted)]">{x.step}: </span>
          {stepOfDay(lang)}
        </p>

        <button
          type="button"
          onClick={() => toggleStep()}
          className={`flex shrink-0 items-center gap-1 rounded-full px-3.5 py-2 text-xs font-bold ${
            done ? "bg-[var(--primary)]/10 text-[var(--primary)]" : "bg-[var(--primary)] text-white"
          }`}
        >
          {done && <Check size={13} aria-hidden="true" />}
          {done ? x.done : x.did}
        </button>
      </div>
    </section>
  );
}
