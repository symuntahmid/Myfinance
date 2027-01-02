"use client";


import HomeHeader from "@/app/components/HomeHeader";
import HomeHero from "@/app/components/HomeHero";
import FriendCard from "@/app/components/FriendCard";
import FirstWeek from "@/app/components/FirstWeek";


import BudgetRings from "@/app/components/BudgetRings";
import ServicesGrid from "@/app/components/ServicesGrid";

import BackupNudge from "@/app/components/BackupNudge";
import InstallPrompt from "@/app/components/InstallPrompt";
import FirstRunWelcome from "@/app/components/FirstRunWelcome";

import PromoZone from "@/app/components/PromoZone";
import RecentTransactions from "../../components/RecentTransactions";


export default function Dashboard() {

  return (
    <>
      <HomeHeader />

      <div className="space-y-3 pt-3">
        <HomeHero />

        <FriendCard />

        <FirstWeek />

        <BudgetRings />

        <ServicesGrid />


        <RecentTransactions />


        <PromoZone />

        <BackupNudge />

        <InstallPrompt />
      </div>

      <FirstRunWelcome />

    </>
  );
}
