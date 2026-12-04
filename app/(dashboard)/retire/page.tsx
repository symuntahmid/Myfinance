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
      </header>

      <RetireTab />
    </div>
  );
}
