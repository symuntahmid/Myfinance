"use client";

import CoverImage from "@/app/components/CoverImage";
import HeaderActions from "@/app/components/HeaderActions";
import NotificationBell from "@/app/components/NotificationBell";
import VoiceButton from "@/app/components/VoiceButton";
import WelcomeBanner from "@/app/components/WelcomeBanner";
import { useLanguage } from "@/app/context/LanguageContext";

/* The green top of Home: who you are, one question, and the voice/type bar.
   The three main actions float over its bottom edge (QuickActions). */

const QUESTION = {
  en: "What did you spend today?",
  bn: "আজ কী খরচ করলেন?",
} as const;

export default function HomeHeader() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";

  return (
    <header className="relative isolate overflow-hidden -mx-4 -mt-5 rounded-b-[32px] bg-[var(--forest)] px-4 pb-16 pt-5 text-[var(--on-forest)] sm:-mx-6 lg:mx-0 lg:mt-0 lg:rounded-[32px]">
      <CoverImage />

      <div className="flex items-center justify-between gap-3">
        <WelcomeBanner onDark />

        <div className="flex shrink-0 items-center gap-2">
          <HeaderActions onDark coachOnly />
          <NotificationBell onDark />
        </div>
      </div>

      <h1 className="mb-4 mt-5 text-balance text-[26px] font-bold leading-tight tracking-tight text-white">
        {QUESTION[lang]}
      </h1>

      <VoiceButton variant="header" />
    </header>
  );
}
