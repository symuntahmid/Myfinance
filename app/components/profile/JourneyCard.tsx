"use client";

import { useEffect, useState } from "react";

import { useLanguage } from "@/app/context/LanguageContext";
import { buildJourney, type JourneyItem } from "@/app/data/journey";

/* The person's story, newest first. No points, just what really happened. */

const TEXT = {
  en: { title: "My journey", empty: "Your story starts with your first entry. Add one today." },
  bn: { title: "আমার যাত্রা", empty: "আপনার গল্প শুরু হবে প্রথম হিসাব লেখা থেকে। আজই একটি লিখুন।" },
} as const;

const EVENTS = ["transactionsUpdated", "debtsUpdated", "visionUpdated", "journeyUpdated", "languageUpdated"];

export default function JourneyCard() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];

  const [items, setItems] = useState<JourneyItem[] | null>(null);

  useEffect(() => {
    const load = () => setItems(buildJourney(lang));
    const timer = setTimeout(load, 0);

    EVENTS.forEach((name) => window.addEventListener(name, load));

    return () => {
      clearTimeout(timer);
      EVENTS.forEach((name) => window.removeEventListener(name, load));
    };
  }, [lang]);

  if (!items) return null;

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
      <h2 className="text-base font-bold">{x.title}</h2>

      {items.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--muted)]">{x.empty}</p>
      ) : (
        <ol className="mt-3 space-y-0">
          {items.map((item, index) => (
            <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
              {index < items.length - 1 && (
                <span className="absolute left-[5px] top-4 h-full w-px bg-[var(--border)]" aria-hidden="true" />
              )}

              <span className="relative mt-1 h-3 w-3 shrink-0 rounded-full bg-[var(--gold)]" aria-hidden="true" />

              <div className="min-w-0">
                <p className="text-sm font-semibold leading-snug">{item.title}</p>
                <p className="text-xs text-[var(--muted)]">
                  {new Date(`${item.day}T12:00:00`).toLocaleDateString(lang === "bn" ? "bn-BD-u-nu-latn" : "en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
