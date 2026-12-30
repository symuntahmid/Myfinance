"use client";

import { Plus } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";

/* A small empty state for lists: one kind line and one button that opens the Add sheet. */
export default function EmptyAdd({
  text,
  label: given,
  onClick,
}: {
  text: string;
  label?: string;
  onClick?: () => void;
}) {
  const { language } = useLanguage();
  const label = given ?? (language === "bn" ? "প্রথম হিসাব যোগ করুন" : "Add your first entry");

  return (
    <div className="flex flex-col items-center gap-3 py-5 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--gold-soft)] text-[var(--gold)]">
        <Plus size={22} strokeWidth={2.5} />
      </span>
      <p className="text-sm text-[var(--muted)]">{text}</p>
      <button
        type="button"
        onClick={onClick ?? (() => window.dispatchEvent(new Event("openAdd")))}
        className="rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-bold text-white"
      >
        {label}
      </button>
    </div>
  );
}
