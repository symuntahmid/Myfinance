"use client";

import PageHeader from "@/app/components/PageHeader";
import RetireTab from "@/app/components/invest/RetireTab";
import { useLanguage } from "@/app/context/LanguageContext";

export default function RetirePage() {
  const { language } = useLanguage();
  const bn = language === "bn";

  return (
    <div className="space-y-4 pb-24">
      <PageHeader title={bn ? "অবসরের পরিকল্পনা" : "Retirement plan"} />

      <RetireTab />
    </div>
  );
}
