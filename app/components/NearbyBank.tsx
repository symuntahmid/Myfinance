"use client";

import { Banknote, Landmark } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";

/* Two buttons that open the phone's maps app, already searching.
   The app never sees the person's location: Google Maps does. */

const TEXT = {
  en: {
    atm: "ATM near me",
    bank: "Bank near me",
    hint: "Opens Google Maps",
  },
  bn: {
    atm: "কাছের এটিএম",
    bank: "কাছের ব্যাংক",
    hint: "গুগল ম্যাপ খুলবে",
  },
} as const;

const url = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export default function NearbyBank({ note }: { note?: string }) {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];

  const link =
    "flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-3 py-3 text-sm font-bold active:scale-[0.98]";

  return (
    <section>
      {note && <p className="mb-2 text-sm text-[var(--muted)]">{note}</p>}

      <div className="flex gap-3">
        <a href={url("ATM near me")} target="_blank" rel="noopener noreferrer" className={link}>
          <Banknote size={18} aria-hidden="true" className="text-[var(--primary)]" />
          {x.atm}
        </a>

        <a href={url("bank near me")} target="_blank" rel="noopener noreferrer" className={link}>
          <Landmark size={18} aria-hidden="true" className="text-[var(--primary)]" />
          {x.bank}
        </a>
      </div>

      <p className="mt-1.5 text-center text-[11px] text-[var(--muted)]">{x.hint}</p>
    </section>
  );
}
