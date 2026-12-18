"use client";

import Link from "next/link";
import { BadgeCheck, Mountain, Moon, Sunset, Target, Users } from "lucide-react";

import PageHeader from "@/app/components/PageHeader";
import { useLanguage } from "@/app/context/LanguageContext";

/* Plan ahead: one big, easy tile for each planner. */
const TEXT = {
  en: {
    title: "Plan ahead",
    sub: "Decide where your money goes, and see where it takes you.",
    items: [
      { href: "/vision", icon: Mountain, name: "My Vision", about: "Your dream, one small step a day" },
      { href: "/goals", icon: Target, name: "Savings goals", about: "A trip, a phone, anything you want" },
      { href: "/occasions", icon: Moon, name: "Eid and festivals", about: "Put aside for the big days" },
      { href: "/debt-plan", icon: BadgeCheck, name: "Debt free", about: "Pay off what you owe, smartly" },
      { href: "/somiti", icon: Users, name: "Somiti", about: "Who paid, and whose turn" },
      { href: "/retire", icon: Sunset, name: "Retirement plan", about: "Live well after work" },
    ],
  },
  bn: {
    title: "সামনের পরিকল্পনা",
    sub: "টাকা কোথায় যাবে ঠিক করুন, আর দেখুন সামনে কী হতে পারে।",
    items: [
      { href: "/vision", icon: Mountain, name: "আমার স্বপ্ন", about: "বড় স্বপ্ন, প্রতিদিন এক ধাপ" },
      { href: "/goals", icon: Target, name: "সঞ্চয়ের লক্ষ্য", about: "ভ্রমণ, ফোন, যা চান" },
      { href: "/occasions", icon: Moon, name: "ঈদ ও উৎসব", about: "বড় দিনের জন্য আলাদা করুন" },
      { href: "/debt-plan", icon: BadgeCheck, name: "দেনামুক্ত", about: "দেনা শোধ করুন বুদ্ধি করে" },
      { href: "/somiti", icon: Users, name: "সমিতি", about: "কে দিল, কার পালা" },
      { href: "/retire", icon: Sunset, name: "অবসরের পরিকল্পনা", about: "কাজের পরে ভালো থাকুন" },
    ],
  },
} as const;

export default function AheadPage() {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];

  return (
    <div className="space-y-4 pb-24">
      <PageHeader title={x.title} sub={x.sub} />

      <ul className="grid grid-cols-2 gap-3">
        {x.items.map((item) => {
          const Icon = item.icon;

          return (
            <li key={item.href} className="min-w-0">
              <Link
                href={item.href}
                className="flex h-full min-h-[11rem] flex-col rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-[0_1px_0_rgba(11,42,63,0.04)] transition-transform active:scale-[0.98]"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--background)] text-[var(--primary)]">
                  <Icon size={26} strokeWidth={1.9} aria-hidden="true" />
                </span>

                <b className="mt-4 block text-base font-bold leading-snug">{item.name}</b>
                <span className="mt-1 block text-sm leading-snug text-[var(--muted)]">{item.about}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
