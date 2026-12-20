"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Sunset } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { buildOpportunities } from "@/app/data/opportunities";

/* Home: the one next step from Opportunities, and a way into Retirement. */

const TEXT = {
  en: {
    head: "Your next step",
    all: "See all",
    retire: "Retirement",
    retireNew: "Find the number you need for a calm life later",
    retireSet: "See how ready you are",
  },
  bn: {
    head: "আপনার পরের ধাপ",
    all: "সব দেখুন",
    retire: "অবসর",
    retireNew: "নিশ্চিন্ত ভবিষ্যতের জন্য কত লাগবে জেনে নিন",
    retireSet: "কতটা প্রস্তুত দেখুন",
  },
} as const;

const EVENTS = ["transactionsUpdated", "accountsUpdated", "debtsUpdated", "goalsUpdated", "investmentsUpdated", "languageUpdated"];

export default function NextStepCard() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];

  const [title, setTitle] = useState<{ emoji: string; text: string } | null>(null);
  const [retireDone, setRetireDone] = useState(false);

  useEffect(() => {
    const load = () => {
      try {
        const focus = buildOpportunities(lang).focus;

        setTitle(focus ? { emoji: focus.emoji, text: focus.title } : null);
        setRetireDone(Boolean(JSON.parse(localStorage.getItem("myfinance-invest-retire") || "{}").done));
      } catch {
        setTitle(null);
      }
    };

    load();
    EVENTS.forEach((name) => window.addEventListener(name, load));

    return () => EVENTS.forEach((name) => window.removeEventListener(name, load));
  }, [lang]);

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
      {title && (
        <Link href="/opportunities" className="flex items-center gap-3 p-4">
          <span className="text-2xl" aria-hidden="true">{title.emoji}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-[var(--muted)]">{x.head}</span>
            <span className="mt-0.5 block text-sm font-bold leading-snug">{title.text}</span>
          </span>
          <ChevronRight size={16} className="text-[var(--muted)]" aria-hidden="true" />
        </Link>
      )}

      <Link href="/retire" className={`flex items-center gap-3 p-4 ${title ? "border-t border-[var(--border)]" : ""}`}>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--gold-soft)]" aria-hidden="true">
          <Sunset size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <b className="block text-sm">{x.retire}</b>
          <span className="block text-xs text-[var(--muted)]">{retireDone ? x.retireSet : x.retireNew}</span>
        </span>
        <ChevronRight size={16} className="text-[var(--muted)]" aria-hidden="true" />
      </Link>
    </section>
  );
}
