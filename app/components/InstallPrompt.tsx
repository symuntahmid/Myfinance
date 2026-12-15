"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { getTransactions } from "@/app/data/transactions";

const SNOOZE_KEY = "myfinance-install-snooze";
const DAY = 86_400_000;

const TEXT = {
  en: {
    title: "Put ShorolMoney on your home screen",
    body: "Opens like an app, even without internet.",
    add: "Add to home screen",
    ios: "Tap the Share button, then Add to Home Screen.",
    later: "Not now",
  },
  bn: {
    title: "ShorolMoney হোম স্ক্রিনে রাখুন",
    body: "অ্যাপের মতো খুলবে, ইন্টারনেট ছাড়াও।",
    add: "হোম স্ক্রিনে যোগ করুন",
    ios: "শেয়ার বাটনে চাপ দিন, তারপর Add to Home Screen।",
    later: "এখন না",
  },
} as const;

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export default function InstallPrompt() {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];

  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (standalone) return;

    let snoozed = false;

    try {
      snoozed = Date.now() < Number(localStorage.getItem(SNOOZE_KEY) || 0);
    } catch {
      /* fine */
    }

    // Ask only after the person has seen value: a few entries logged.
    if (snoozed || getTransactions().length < 3) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
      setShow(true);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);

    const isIos =
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !/crios|fxios/i.test(navigator.userAgent);

    const timer = isIos
      ? setTimeout(() => {
          setIos(true);
          setShow(true);
        }, 0)
      : undefined;

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);

      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!show) return null;

  const hide = (days: number) => {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + days * DAY));
    } catch {
      /* fine */
    }

    setShow(false);
  };

  return (
    <section className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3.5">
      <Image src="/icon-192.png" alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-xl" />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{x.title}</p>
        <p className="text-xs text-[var(--muted)]">{ios ? x.ios : x.body}</p>

        {event && (
          <button
            type="button"
            onClick={async () => {
              await event.prompt();

              const choice = await event.userChoice;

              hide(choice.outcome === "accepted" ? 365 : 14);
            }}
            className="mt-2 rounded-full bg-[var(--primary)] px-4 py-1.5 text-xs font-bold text-white"
          >
            {x.add}
          </button>
        )}
      </div>

      <button
        type="button"
        aria-label={x.later}
        onClick={() => hide(14)}
        className="shrink-0 p-1 text-[var(--muted)]"
      >
        <X size={16} />
      </button>
    </section>
  );
}
