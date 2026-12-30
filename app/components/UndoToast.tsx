"use client";

import { useEffect, useRef, useState } from "react";
import { Undo2 } from "lucide-react";
import { useLanguage } from "@/app/context/LanguageContext";
import { deleteTransaction } from "@/app/data/transactions";

/* A small "saved - Undo" note, so a wrong entry is one tap to reverse. */

export type UndoOffer = { id: number; text: string };

export function offerUndo(offer: UndoOffer) {
  window.dispatchEvent(new CustomEvent("undoOffer", { detail: offer }));
}

const TEXT = {
  en: { undo: "Undo", gone: "Removed" },
  bn: { undo: "ফিরিয়ে নিন", gone: "মুছে ফেলা হয়েছে" },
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
      timer.current = setTimeout(() => setOffer(null), 6000);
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
      role="status"
      className="nudge-in fixed left-1/2 z-[1100] flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-[var(--foreground)] py-2 pl-4 pr-2 text-[13px] font-semibold text-[var(--background)] shadow-xl"
      style={{ bottom: "calc(5.5rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <span>{removed ? t.gone : offer.text}</span>
      {!removed && (
        <button
          type="button"
          onClick={undo}
          className="flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-[13px] font-bold"
        >
          <Undo2 size={14} />
          {t.undo}
        </button>
      )}
    </div>
  );
}
