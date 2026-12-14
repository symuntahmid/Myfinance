"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useLanguage } from "@/app/context/LanguageContext";

const TABS = [
  { href: "/reports", en: "Reports", bn: "রিপোর্ট" },
  { href: "/cash-flow", en: "Cash flow", bn: "ক্যাশ ফ্লো" },
  { href: "/insights", en: "Progress", bn: "অগ্রগতি" },
  { href: "/coach", en: "Coach", bn: "কোচ" },
] as const;

export default function ReportTabs() {
  const pathname = usePathname();
  const { language } = useLanguage();
  const bn = language === "bn";

  return (
    <nav
      aria-label={bn ? "রিপোর্ট বিভাগ" : "Report sections"}
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
    >
      {TABS.map((tab) => {
        const active = pathname === tab.href;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              active
                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)]"
            }`}
          >
            {bn ? tab.bn : tab.en}
          </Link>
        );
      })}
    </nav>
  );
}
