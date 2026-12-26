"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { getTransactions } from "@/app/data/transactions";
import { isoDay } from "@/app/data/format";

/* A small friendly bubble above the Add button, every time the app is opened.
   One line to say hello, seven dashes for the last seven days you wrote something down.
   It never scolds: no entry today is an invitation, an entry today is a thank you. */

/* Lives only as long as the page: a new app open starts it fresh, moving between pages does not. */
let shownThisOpen = false;

const AWAY_MS = 60_000;
const SHOW_AFTER_MS = 2200;
const HIDE_AFTER_MS = 9000;

const TEXT = {
  en: {
    first: ["Start here", "Add your first expense"],
    none: ["Hi! Anything today?", "Write one expense. 5 seconds."],
    done: ["Nice, today is done", "Add the next one when it comes."],
    full: ["A full week!", "Every day written. Keep going."],
    days: (n: number) => `${n} of 7 days`,
    close: "Close",
  },
  bn: {
    first: ["এখান থেকে শুরু", "প্রথম খরচটা লিখুন"],
    none: ["আজ কিছু লিখেছেন?", "একটা খরচ লিখুন। ৫ সেকেন্ড।"],
    done: ["দারুণ, আজকেরটা হয়েছে", "পরেরটা হলে লিখে ফেলুন।"],
    full: ["পুরো সপ্তাহ!", "প্রতিদিন লিখেছেন। চালিয়ে যান।"],
    days: (n: number) => `${n}/৭ দিন`,
    close: "বন্ধ করুন",
  },
} as const;

type Look = { title: string; sub: string; days: boolean[]; count: number };

function lastSevenDays(): string[] {
  const out: string[] = [];

  for (let back = 6; back >= 0; back -= 1) {
    const day = new Date();
    day.setDate(day.getDate() - back);
    out.push(isoDay(day));
  }

  return out;
}

export default function NudgeBubble({ enabled, onOpen }: { enabled: boolean; onOpen: () => void }) {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const [look, setLook] = useState<Look | null>(null);
  const [comeBack, setComeBack] = useState(0);

  /* Back in the app after a minute or more away counts as opening it again. */
  useEffect(() => {
    let leftAt = 0;

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        leftAt = Date.now();
        return;
      }

      if (leftAt && Date.now() - leftAt >= AWAY_MS) {
        shownThisOpen = false;
        setComeBack((value) => value + 1);
      }

      leftAt = 0;
    };

    document.addEventListener("visibilitychange", onVisibility);

    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const load = () => {
      if (shownThisOpen) {
        return;
      }

      const entries = getTransactions();
      const week = lastSevenDays();
      const days = week.map((day) => entries.some((entry) => String(entry.date).slice(0, 10) === day));
      const count = days.filter(Boolean).length;
      const today = days[6];

      let pick: readonly [string, string];

      if (entries.length === 0) {
        pick = x.first;
      } else if (count === 7) {
        pick = x.full;
      } else if (today) {
        pick = x.done;
      } else {
        pick = x.none;
      }

      setLook({ title: pick[0], sub: pick[1], days, count });

      shownThisOpen = true;

      hideTimer = setTimeout(() => setLook(null), HIDE_AFTER_MS);
    };

    const showTimer = setTimeout(load, SHOW_AFTER_MS);

    return () => {
      clearTimeout(showTimer);

      if (hideTimer) {
        clearTimeout(hideTimer);
      }

      setLook(null);
    };
  }, [enabled, x, comeBack]);

  if (!enabled || !look || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="nudge-in fixed left-1/2 z-[45] w-[min(18.5rem,calc(100vw-2rem))] lg:hidden"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 7.6rem)" }}
      role="status"
    >
      <div className="relative rounded-2xl bg-[var(--primary)] px-4 py-3 text-white shadow-[0_8px_22px_rgba(0,0,0,.22)]">
        <button
          type="button"
          onClick={() => {
            setLook(null);
            onOpen();
          }}
          className="block w-full pr-5 text-left"
        >
          <span className="block text-sm font-bold leading-snug">{look.title}</span>
          <span className="mt-0.5 block text-xs leading-snug opacity-90">{look.sub}</span>

          <span className="mt-2 flex items-center gap-2">
            <span className="flex gap-1" aria-hidden="true">
              {look.days.map((on, index) => (
                <span key={index} className={`h-1.5 w-4 rounded-full ${on ? "bg-white" : "bg-white/35"}`} />
              ))}
            </span>

            <span className="text-[11px] opacity-90">{x.days(look.count)}</span>
          </span>
        </button>

        <button
          type="button"
          aria-label={x.close}
          onClick={() => setLook(null)}
          className="absolute right-1.5 top-1.5 rounded-full p-1.5 opacity-80 active:opacity-100"
        >
          <X size={14} aria-hidden="true" />
        </button>

        {/* The tail points at the Add button. */}
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-[var(--primary)]"
        />
      </div>
    </div>,
    document.body
  );
}
