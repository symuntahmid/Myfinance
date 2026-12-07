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
    <div className="relative isolate space-y-4 pb-24">
      <div className="aura pointer-events-none absolute -inset-x-4 -top-8 -z-10 sm:-inset-x-6 lg:inset-x-0 h-[520px]" aria-hidden="true" />

      <div className="grid grid-cols-[40px_1fr_40px] items-center">
        <span />

        <h1 className="text-center text-base font-semibold">{t("ivTitle")}</h1>

        {tab === "portfolio" ? (
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("openAddInvestment"))}
            aria-label={t("ivAdd")}
            title={t("ivAdd")}
            className="glass flex h-10 w-10 items-center justify-center rounded-xl text-[var(--foreground)] active:scale-95"
          >
            <Plus size={20} />
          </button>
        ) : (
          <span />
        )}
      </div>

      <div className="flex justify-center">
        <div role="tablist" className="glass flex gap-1 rounded-full p-1 text-sm">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-full px-5 py-1.5 font-semibold ${
                tab === id ? "bg-[var(--foreground)] text-[var(--background)]" : "text-[var(--muted)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "portfolio" && <PortfolioTab />}
      {tab === "learn" && <LearnTab />}
    </div>
  );
}
