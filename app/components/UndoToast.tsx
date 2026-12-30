"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { useLanguage } from "@/app/context/LanguageContext";
import { deleteTransaction } from "@/app/data/transactions";

/* A small "saved - Undo" note, so a wrong entry is one tap to reverse. */

export type UndoOffer = { id: number; text: string };

export function offerUndo(offer: UndoOffer) {
  window.dispatchEvent(new CustomEvent("undoOffer", { detail: offer }));
}

const TEXT = {
  en: { undo: "Undo", gone: "Removed", saved: "Saved" },
  bn: { undo: "ফেরত", gone: "মুছে ফেলা হয়েছে", saved: "সংরক্ষিত" },
};

export default function UndoToast() {
  const { language } = useLanguage();
  const t = TEXT[language === "bn" ? "bn" : "en"];
  const [offer, setOffer] = useState<UndoOffer | null>(null);
  const [removed, setRemoved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const show = (e: Event) => {
      const detail = (e as CustomEvent<UndoOffer>).detail;

      if (timer.current) clearTimeout(timer.current);
      setRemoved(false);
      setOffer(detail);
      timer.current = setTimeout(() => setOffer(null), 3000);
    };

    window.addEventListener("undoOffer", show);

    return () => {
      window.removeEventListener("undoOffer", show);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function undo() {
    if (!offer) return;

    deleteTransaction(offer.id);
    setRemoved(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOffer(null), 1500);
  }

  if (!offer) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-[1100] flex justify-center px-4"
      style={{ bottom: "calc(7.4rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <div
        role="status"
        className="toast-in pointer-events-auto relative flex w-full max-w-sm items-center gap-3 overflow-hidden rounded-2xl bg-[var(--foreground)] py-2.5 pl-3.5 pr-2 text-[var(--background)] shadow-[0_8px_24px_rgba(0,0,0,.28)]"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--success)] text-white">
          <Check size={14} strokeWidth={3} />
        </span>
        <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">
          {removed ? t.gone : `${t.saved} · ${offer.text}`}
        </span>
        {!removed && (
          <button
            type="button"
            onClick={undo}
            className="shrink-0 rounded-xl px-3 py-1.5 text-[14px] font-bold text-[var(--gold)]"
          >
            {t.undo}
          </button>
        )}
        {!removed && <span key={offer.id} className="toast-bar absolute inset-x-0 bottom-0 h-[3px] bg-[var(--gold)]/70" />}
      </div>
    </div>
  );
}
