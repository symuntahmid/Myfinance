"use client";

import Companion from "@/app/components/Companion";
import CoverImage from "@/app/components/CoverImage";
import HeaderActions from "@/app/components/HeaderActions";
import NotificationBell from "@/app/components/NotificationBell";
import WelcomeBanner from "@/app/components/WelcomeBanner";

/* The green top of Home: just who you are. Say-or-type lives in the Add sheet. */

export default function HomeHeader() {
  return (
    <header className="relative isolate overflow-hidden -mx-4 -mt-5 rounded-b-[32px] bg-[var(--forest)] px-4 pb-5 pt-5 text-[var(--on-forest)] sm:-mx-6 lg:mx-0 lg:mt-0 lg:rounded-[32px]">
      <CoverImage />

      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Companion />
          <WelcomeBanner onDark />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <HeaderActions onDark coachOnly />
          <NotificationBell onDark />
        </div>
      </div>

    </header>
  );
}
