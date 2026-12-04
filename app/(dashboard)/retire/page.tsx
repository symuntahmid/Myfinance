"use client";

import RetireTab from "@/app/components/invest/RetireTab";
import { useLanguage } from "@/app/context/LanguageContext";

export default function RetirePage() {
  const { language } = useLanguage();
  const bn = language === "bn";

  return (
    <div className="space-y-4 pb-24">
      <header>
        <h1 className="text-xl font-bold">{bn ? "অবসরের পরিকল্পনা" : "Retirement plan"}</h1>
        <p className="text-sm text-[var(--muted)]">
          {bn
            ? "কাজ ছাড়ার পরও জীবন চালাতে কত লাগবে, আর এখন কত জমাতে হবে।"
            : "How much you need to live well after work, and what to save now."}
        </p>
      </header>

      <RetireTab />
    </div>
  );
}
