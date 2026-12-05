"use client";

import { ArrowLeftRight, MinusCircle, PlusCircle } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";

/* The three main jobs, one tap each. Floats over the bottom edge of the green header. */

type Kind = "expense" | "income" | "transfer";

const TEXT = {
  en: { expense: "Add expense", income: "Add income", transfer: "Transfer" },
  bn: { expense: "খরচ", income: "আয়", transfer: "ট্রান্সফার" },
} as const;

const ITEMS = [
  { kind: "expense", icon: MinusCircle },
  { kind: "income", icon: PlusCircle },
  { kind: "transfer", icon: ArrowLeftRight },
] as const;

export default function QuickActions({ onPick }: { onPick: (kind: Kind) => void }) {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];

  return (
    <div className="relative -mt-9 grid grid-cols-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] py-3 shadow-[0_6px_18px_rgba(14,59,43,.14)]">
      {ITEMS.map(({ kind, icon: Icon }, index) => (
        <button
          key={kind}
          type="button"
          onClick={() => onPick(kind)}
          className={`flex flex-col items-center gap-1.5 text-xs font-semibold text-[var(--foreground)] active:scale-95 ${
            index > 0 ? "border-l border-[var(--border)]" : ""
          }`}
        >
          <Icon size={26} strokeWidth={1.8} className="text-[var(--primary)]" aria-hidden="true" />
          {x[kind]}
        </button>
      ))}
    </div>
  );
}
