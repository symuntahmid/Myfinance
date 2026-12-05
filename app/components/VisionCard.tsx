"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Mountain } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import CheckIn from "@/app/components/vision/CheckIn";
import MonthFocus from "@/app/components/vision/MonthFocus";
import { getNetWorthNow } from "@/app/data/overview";
import { getPhotos, manifestYear } from "@/app/data/visionPhotos";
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
    toward: "You are at ৳ {a}",
  },
  bn: {
    empty: "আপনি কী গড়তে চান?",
    emptyHint: "আপনার বড় সংখ্যাটি ঠিক করুন। এক মিনিটের কাজ।",
    step: "আজকের ধাপ",
    did: "করেছি",
    done: "আজ হয়ে গেছে",
    toward: "আপনি এখন ৳ {a}-এ",
  },
} as const;

export default function VisionCard() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];

  const [vision, setVision] = useState<Vision | null>(null);
  const [worth, setWorth] = useState(0);
  const [photo, setPhoto] = useState<string | null>(null);

  useEffect(() => {
    const load = () => {
      setVision(getVision());
      setWorth(Math.max(getNetWorthNow().netWorth, 0));
      setPhoto(getPhotos()[0]?.src ?? null);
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

  const percent = Math.min(100, (worth / vision.dream) * 100);
  const gold = "#D9B76A";
  const serif = "var(--font-tiro), Georgia, serif";

  return (
    <div className="space-y-3">
    <CheckIn vision={vision} />
    <section className={`relative flex overflow-hidden rounded-2xl bg-[#08261D] text-white ${photo ? "min-h-[200px] items-end" : ""}`}>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-[#04140F]/10 via-[#04140F]/20 to-[#04140F]/90" />

      <div className="relative w-full p-4">
        <Link href="/vision" className="flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-xs font-medium tracking-[0.28em]" style={{ color: gold, fontFamily: serif }}>
              {manifestYear().toLocaleString("en-US", { useGrouping: false })} MANIFEST
            </span>

            <span className="mt-1 block text-2xl font-semibold leading-tight" style={{ color: gold, fontFamily: serif }}>
              {vision.hideNumbers ? "৳ ••••••" : `৳ ${sayAmount(vision.dream, lang)}`}
            </span>

            {!vision.hideNumbers && (
              <span className="block text-xs text-white/70">
                {x.toward.replace("{a}", sayAmount(worth, lang))}
              </span>
            )}

            {vision.identity && (
              <span className="mt-1.5 block truncate text-sm italic text-white/90" style={{ fontFamily: serif }}>
                {vision.identity}
              </span>
            )}
          </span>

          <ChevronRight size={18} className="mt-1 shrink-0 text-white/60" aria-hidden="true" />
        </Link>

        {vision.road ? (
          <div className="mt-3 border-t border-white/15 pt-3">
            <MonthFocus road={vision.road} dark />
          </div>
        ) : (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full" style={{ width: `${Math.max(1.5, percent)}%`, background: gold }} />
          </div>
        )}

      </div>
    </section>
    </div>
  );
}
