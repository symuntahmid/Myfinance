"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Wallet } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import CoachCharacter from "@/app/components/CoachCharacter";
import { buildCoach } from "@/app/data/coach";

/* Three quiet shortcuts in the top bar: Coach, Cash flow, Accounts.
   Same round buttons as the bell. A small gold dot on Coach appears only
   when it has something worth a look. */

const TEXT = {
  en: { coach: "Coach", flow: "Cash flow", accounts: "Accounts", dot: "has a new tip" },
  bn: { coach: "কোচ", flow: "অর্থপ্রবাহ", accounts: "অ্যাকাউন্ট", dot: "নতুন পরামর্শ আছে" },
} as const;

const EVENTS = [
  "transactionsUpdated",
  "accountsUpdated",
  "billsUpdated",
  "goalsUpdated",
  "languageUpdated",
];

export default function HeaderActions({ onDark = false, coachOnly = false }: { onDark?: boolean; coachOnly?: boolean } = {}) {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];

  const [coachDot, setCoachDot] = useState(false);

  useEffect(() => {
    const load = () => {
      try {
        setCoachDot(buildCoach(lang).tips.some((tip) => tip.tone === "warn"));
      } catch {
        setCoachDot(false);
      }
    };

    load();

    EVENTS.forEach((name) => window.addEventListener(name, load));

    return () => EVENTS.forEach((name) => window.removeEventListener(name, load));
  }, [lang]);

  const button = onDark
    ? "relative flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition active:scale-95"
    : "relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--primary)] transition active:scale-95";

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/coach"
        aria-label={coachDot ? `${x.coach}, ${x.dot}` : x.coach}
        title={x.coach}
        className={button}
      >
        <span className={coachDot ? "coach-attn flex" : "flex"}>
          <CoachCharacter mood={coachDot ? "alert" : "happy"} size={26} face />
        </span>

        {coachDot && (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[var(--gold)] ring-2 ring-[var(--card)]"
          />
        )}
      </Link>

      {!coachOnly && (
        <>
          <Link href="/cash-flow" aria-label={x.flow} title={x.flow} className={button}>
            <ArrowLeftRight size={18} aria-hidden="true" />
          </Link>

          <Link href="/accounts" aria-label={x.accounts} title={x.accounts} className={button}>
            <Wallet size={18} aria-hidden="true" />
          </Link>
        </>
      )}
    </div>
  );
}
