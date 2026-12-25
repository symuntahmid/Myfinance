"use client";

import { ArrowLeftRight, MinusCircle, PlusCircle } from "lucide-react";

import VoiceButton from "@/app/components/VoiceButton";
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
    <div className="relative -mt-10 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-[0_6px_18px_rgba(14,59,43,.14)]">
      <VoiceButton variant="header" />

      <div className="mt-3 grid grid-cols-3">
        {ITEMS.map(({ kind, icon: Icon }) => (
          <button
            key={kind}
            type="button"
            onClick={() => onPick(kind)}
            className="flex flex-col items-center gap-1 text-xs font-semibold text-[var(--foreground)] active:scale-95"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--primary)_12%,var(--card))]">
              <Icon size={22} strokeWidth={1.9} className="text-[var(--primary)]" aria-hidden="true" />
            </span>
            {x[kind]}
          </button>
        ))}
      </div>
    </div>
  );
}
