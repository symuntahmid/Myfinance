"use client";

import { useState } from "react";
import { BookOpen, ChevronLeft, Plus } from "lucide-react";

import PortfolioTab from "@/app/components/invest/PortfolioTab";
import LearnTab from "@/app/components/invest/LearnTab";
import { useLanguage } from "@/app/context/LanguageContext";

type Tab = "portfolio" | "learn";

export default function InvestmentsPage() {
  const { t } = useLanguage();

  const [tab, setTab] = useState<Tab>("portfolio");

  return (
    <div className="aura -mx-4 -mt-5 space-y-3 px-4 pb-24 pt-5 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-0 lg:px-0 lg:pt-0">

      <div className="grid grid-cols-[40px_1fr_40px] items-center">
        <button
          type="button"
          onClick={() => setTab(tab === "portfolio" ? "learn" : "portfolio")}
          aria-label={tab === "portfolio" ? t("ivTabLearn") : t("ivTabPortfolio")}
          title={tab === "portfolio" ? t("ivTabLearn") : t("ivTabPortfolio")}
          className="glass flex h-10 w-10 items-center justify-center rounded-xl text-[var(--foreground)] active:scale-95"
        >
          {tab === "portfolio" ? <BookOpen size={19} /> : <ChevronLeft size={20} />}
        </button>

        <h1 className="text-center text-base font-semibold">
          {tab === "portfolio" ? t("ivTitle") : t("ivTabLearn")}
        </h1>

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

      {tab === "portfolio" && <PortfolioTab />}
      {tab === "learn" && <LearnTab />}
    </div>
  );
}
