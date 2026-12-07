"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import PortfolioTab from "@/app/components/invest/PortfolioTab";
import LearnTab from "@/app/components/invest/LearnTab";
import { useLanguage } from "@/app/context/LanguageContext";

type Tab = "portfolio" | "learn";

export default function InvestmentsPage() {
  const { t } = useLanguage();

  const [tab, setTab] = useState<Tab>("portfolio");

  const tabs: [Tab, string][] = [
    ["portfolio", t("ivTabPortfolio")],
    ["learn", t("ivTabLearn")],
  ];

  return (
    <div className="space-y-5 pb-24">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{t("ivTitle")}</h1>

        {tab === "portfolio" && (
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("openAddInvestment"))}
            aria-label={t("ivAdd")}
            title={t("ivAdd")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-white active:scale-95"
          >
            <Plus size={22} />
          </button>
        )}
      </div>

      <div role="tablist" className="-mt-2 flex gap-5 border-b border-[var(--border)] text-sm">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`-mb-px border-b-2 py-2 ${
              tab === id ? "border-[var(--primary)] font-bold" : "border-transparent text-[var(--muted)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "portfolio" && <PortfolioTab />}
      {tab === "learn" && <LearnTab />}
    </div>
  );
}
