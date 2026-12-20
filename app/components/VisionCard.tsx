"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Mountain } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import CheckIn from "@/app/components/vision/CheckIn";
import MonthFocus from "@/app/components/vision/MonthFocus";
import { getNetWorthNow } from "@/app/data/overview";
import ProgressLine from "@/app/components/vision/ProgressLine";
import {
  getVision,
  sayAmount,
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
    toward: "At ৳ {a}",
    dream: "My dream",
  },
  bn: {
    empty: "আপনি কী গড়তে চান?",
    emptyHint: "আপনার বড় সংখ্যাটি ঠিক করুন। এক মিনিটের কাজ।",
    step: "আজকের ধাপ",
    did: "করেছি",
    done: "আজ হয়ে গেছে",
    toward: "এখন ৳ {a}",
    dream: "আমার স্বপ্ন",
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

  return (
    <div className="space-y-3">
      <CheckIn vision={vision} />

      <section className={shell}>
        <Link href="/vision" className="flex items-center justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-[var(--muted)]">{x.dream}</span>
            <span className="block text-xl font-bold leading-tight [font-variant-numeric:tabular-nums]">
              {vision.hideNumbers ? "৳ ••••••" : `৳ ${sayAmount(vision.dream, lang)}`}
            </span>
          </span>

          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--muted)]">
            {!vision.hideNumbers && x.toward.replace("{a}", sayAmount(worth, lang))}
            <ChevronRight size={16} aria-hidden="true" />
          </span>
        </Link>

        <ProgressLine dream={vision.dream} worth={worth} lang={lang} hidden={vision.hideNumbers} compact />

        {vision.road && (
          <div className="mt-1 border-t border-[var(--border)] pt-3">
            <MonthFocus road={vision.road} />
          </div>
        )}
      </section>
    </div>
  );
}
