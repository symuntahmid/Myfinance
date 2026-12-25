"use client";

import VoiceButton from "@/app/components/VoiceButton";

/* The say-or-type bar, floating over the bottom edge of the green header.
   Adding an expense, income or transfer is the Add button in the bottom bar. */

export default function QuickActions() {
  return (
    <div className="relative -mt-10 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-3 shadow-[0_6px_18px_rgba(14,59,43,.14)]">
      <VoiceButton variant="header" />
    </div>
  );
}
