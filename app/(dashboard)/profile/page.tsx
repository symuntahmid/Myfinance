"use client";

import { useState } from "react";
import Link from "next/link";

import PageHeader from "@/app/components/PageHeader";
import ProfileOverview from "@/app/components/profile/ProfileOverview";
import JourneyCard from "@/app/components/profile/JourneyCard";
import { useLanguage } from "@/app/context/LanguageContext";

export default function ProfilePage() {
  const { t } = useLanguage();

  // Developer tools are hidden. Tap the title 5 times to show them.
  const [taps, setTaps] = useState(0);


  return (
    <div className="space-y-4 pb-6">
      <PageHeader
        title={t("myProfile")}
        onTitleClick={() => setTaps((value) => value + 1)}
        action={
          <Link
            href="/profile/edit"
            className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)]"
          >
            {t("editProfile")}
          </Link>
        }
      />

      <ProfileOverview />

      <JourneyCard />

      {process.env.NODE_ENV !== "production" && taps >= 5 && (
        <Link
          href="/profile/developer"
          className="block text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          {t("developerMode")}
        </Link>
      )}
    </div>
  );
}
