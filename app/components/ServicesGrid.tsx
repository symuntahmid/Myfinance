"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  BadgeCheck,
  Bell,
  CalendarOff,
  Calculator,
  ChartColumn,
  ChevronDown,
  ChevronUp,
  FileText,
  HandCoins,
  Lightbulb,
  Handshake,
  Landmark,
  Moon,
  Mountain,
  ReceiptText,
  Repeat,
  Settings,
  Sunset,
  Target,
  TrendingUp,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";

/* Every service, one tap from Home. The first eight are always shown.
   The rest sit behind "See more", like the grid people already know from bKash. */

type Item = { href: string; icon: LucideIcon; en: string; bn: string };

const ITEMS: Item[] = [
  { href: "/accounts", icon: Landmark, en: "Accounts", bn: "অ্যাকাউন্ট" },
  { href: "/recurring", icon: Repeat, en: "Recurring", bn: "নিয়মিত" },
  { href: "/goals", icon: Target, en: "Goals", bn: "লক্ষ্য" },
  { href: "/zakat", icon: HandCoins, en: "Zakat", bn: "যাকাত" },

  { href: "/tax", icon: FileText, en: "Tax", bn: "কর" },
  { href: "/calculators", icon: Calculator, en: "Calculators", bn: "ক্যালকুলেটর" },
  { href: "/trip-split", icon: UsersRound, en: "Trip split", bn: "ট্রিপ হিসাব" },
  { href: "/reminders", icon: Bell, en: "Reminders", bn: "রিমাইন্ডার" },

  { href: "/somiti", icon: Handshake, en: "Somiti", bn: "সমিতি" },
  { href: "/net-worth", icon: TrendingUp, en: "Net worth", bn: "মোট সম্পদ" },
  { href: "/cash-flow", icon: ArrowLeftRight, en: "Cash flow", bn: "ক্যাশ ফ্লো" },
  { href: "/reports", icon: ChartColumn, en: "Reports", bn: "রিপোর্ট" },
  { href: "/money/transactions", icon: ReceiptText, en: "Transactions", bn: "লেনদেন" },
  { href: "/vision", icon: Mountain, en: "Vision", bn: "স্বপ্ন" },
  { href: "/occasions", icon: Moon, en: "Festivals", bn: "উৎসব" },
  { href: "/debt-plan", icon: BadgeCheck, en: "Debt free", bn: "দেনামুক্ত" },
  { href: "/retire", icon: Sunset, en: "Retirement", bn: "অবসর" },
  { href: "/opportunities", icon: Lightbulb, en: "Opportunities", bn: "সুযোগ" },
  { href: "/bank-holidays", icon: CalendarOff, en: "Bank holidays", bn: "ব্যাংক ছুটি" },
  { href: "/settings", icon: Settings, en: "Settings", bn: "সেটিংস" },
];

const TEXT = {
  en: { title: "Quick access", more: "See more", less: "See less" },
  bn: { title: "দ্রুত খুলুন", more: "আরও দেখুন", less: "কম দেখুন" },
} as const;

export default function ServicesGrid() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const [open, setOpen] = useState(false);

  return (
    <section aria-label={x.title} className="rounded-3xl border border-[var(--border)] bg-[var(--card)] px-3 pb-3 pt-4">
      <h2 className="mb-3 px-1 text-sm font-bold">{x.title}</h2>

      {/* Closed: two full rows and a peek of the third, fading out under the button. */}
      <div className={`relative ${open ? "" : "max-h-[16.5rem] overflow-hidden"}`}>
        <ul className="grid grid-cols-4 gap-x-1 gap-y-3">
          {ITEMS.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.href} className="min-w-0">
                <Link href={item.href} className="flex h-[5.5rem] flex-col items-center gap-1.5 active:scale-95">
                  <span
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[var(--primary)]"
                    style={{ background: "color-mix(in srgb, var(--primary) 10%, var(--card))" }}
                  >
                    <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
                  </span>

                  <span className="line-clamp-2 w-full text-center text-xs font-medium leading-tight">{item[lang]}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        {!open && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
            style={{ background: "linear-gradient(to bottom, transparent, var(--card) 80%)" }}
          />
        )}
      </div>

      <div className={open ? "mt-2 flex justify-center" : "relative -mt-6 flex justify-center"}>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-semibold text-[var(--primary)] shadow-sm active:scale-95"
        >
          {open ? x.less : x.more}
          {open ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}
