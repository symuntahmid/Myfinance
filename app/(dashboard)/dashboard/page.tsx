"use client";

import { useState } from "react";

import HomeHeader from "@/app/components/HomeHeader";
import QuickActions from "@/app/components/QuickActions";
import HomeHero from "@/app/components/HomeHero";
import QuickAddSheet from "@/app/components/QuickAddSheet";


import BudgetRings from "@/app/components/BudgetRings";
import ServicesGrid from "@/app/components/ServicesGrid";

import BackupNudge from "@/app/components/BackupNudge";
import InstallPrompt from "@/app/components/InstallPrompt";
import FirstRunWelcome from "@/app/components/FirstRunWelcome";

import VisionCard from "@/app/components/VisionCard";
import PromoZone from "@/app/components/PromoZone";
import RecentTransactions from "../../components/RecentTransactions";


export default function Dashboard() {
  const [quick, setQuick] = useState<"expense" | "income" | "transfer" | null>(null);

  return (
    <>
      <HomeHeader />

      <div className="space-y-3">
        <QuickActions onPick={setQuick} />

        <HomeHero />

        <BudgetRings />

        <ServicesGrid />

        <RecentTransactions />

        <VisionCard />

        <PromoZone />

        <BackupNudge />

        <InstallPrompt />
      </div>

      <FirstRunWelcome />

      <QuickAddSheet
        open={quick !== null}
        initialKind={quick ?? undefined}
        onClose={() => setQuick(null)}
      />
    </>
  );
}
