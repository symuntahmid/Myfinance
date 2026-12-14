"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Calculator,
  Compass,
  FileText,
  Landmark,
  PiggyBank,
  Repeat,
  Target,
  Users,
  Wallet,
} from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";

type Slide = {
  href: string;
  icon: typeof Wallet;
  tag: { en: string; bn: string };
  title: { en: string; bn: string };
  line: { en: string; bn: string };
  go: { en: string; bn: string };
  from: string;
  to: string;
};

/* Every slide introduces one service and opens it. */
const SLIDES: Slide[] = [
  {
    href: "/budget",
    icon: Wallet,
    tag: { en: "Budget", bn: "বাজেট" },
    title: { en: "Give every taka a job", bn: "প্রতিটি টাকার হিসাব রাখুন" },
    line: { en: "Set a limit for food, rent and bills. See what is left each day.", bn: "খাবার, ভাড়া আর বিলের সীমা ঠিক করুন। প্রতিদিন দেখুন কত বাকি।" },
    go: { en: "Plan my month", bn: "মাসের পরিকল্পনা করুন" },
    from: "#0B2A3F",
    to: "#0B7F66",
  },
  {
    href: "/recurring",
    icon: Repeat,
    tag: { en: "Recurring", bn: "নিয়মিত" },
    title: { en: "Add it once, never again", bn: "একবার যোগ করুন, বারবার নয়" },
    line: { en: "Salary, rent and bills are added for you on the right day.", bn: "বেতন, ভাড়া আর বিল ঠিক দিনে নিজে থেকেই যোগ হবে।" },
    go: { en: "Set up repeats", bn: "নিয়মিত যোগ করুন" },
    from: "#0A3A44",
    to: "#13946F",
  },
  {
    href: "/tax",
    icon: FileText,
    tag: { en: "Tax and e-TIN", bn: "কর ও ই-টিআইএন" },
    title: { en: "Tax, made simple", bn: "কর এখন সহজ" },
    line: { en: "Estimate your income tax, get your e-TIN steps and a return checklist.", bn: "আয়কর হিসাব করুন, ই-টিআইএনের ধাপ আর রিটার্নের তালিকা দেখুন।" },
    go: { en: "Check my tax", bn: "আমার কর দেখুন" },
    from: "#102A52",
    to: "#0B6E8A",
  },
  {
    href: "/trip-split",
    icon: Users,
    tag: { en: "Trip split", bn: "ট্রিপ হিসাব" },
    title: { en: "Travel together, split fairly", bn: "একসাথে ঘুরুন, ভাগ করুন ন্যায্যভাবে" },
    line: { en: "Track what each friend paid and settle up in a few taps.", bn: "কে কত দিল তা লিখুন, কয়েক ট্যাপে হিসাব মিটিয়ে ফেলুন।" },
    go: { en: "Start a trip", bn: "ট্রিপ শুরু করুন" },
    from: "#0B2A3F",
    to: "#2B7A5B",
  },
  {
    href: "/somiti",
    icon: Landmark,
    tag: { en: "Somiti", bn: "সমিতি" },
    title: { en: "Your somiti, in your pocket", bn: "আপনার সমিতি, আপনার পকেটে" },
    line: { en: "Members, monthly deposits and who gets the turn, all in one place.", bn: "সদস্য, মাসিক জমা আর কার পালা, সব এক জায়গায়।" },
    go: { en: "Open somiti", bn: "সমিতি খুলুন" },
    from: "#173B4D",
    to: "#0B7F66",
  },
  {
    href: "/goals",
    icon: Target,
    tag: { en: "Goals", bn: "লক্ষ্য" },
    title: { en: "Save for what matters", bn: "যা জরুরি তার জন্য জমান" },
    line: { en: "A new phone, Hajj, a wedding. Watch each goal fill up.", bn: "নতুন ফোন, হজ, বিয়ে। প্রতিটি লক্ষ্য ভরে উঠতে দেখুন।" },
    go: { en: "Make a goal", bn: "লক্ষ্য ঠিক করুন" },
    from: "#0B2A3F",
    to: "#1B8A6B",
  },
  {
    href: "/debt-plan",
    icon: PiggyBank,
    tag: { en: "Debt free", bn: "ঋণমুক্তি" },
    title: { en: "Pay off debt, step by step", bn: "ধাপে ধাপে ঋণ শোধ করুন" },
    line: { en: "See the fastest order to clear what you owe.", bn: "দেখুন কোন ক্রমে শোধ করলে সবচেয়ে দ্রুত ঋণমুক্ত হবেন।" },
    go: { en: "Make a plan", bn: "পরিকল্পনা করুন" },
    from: "#0E2F45",
    to: "#0B7F66",
  },
  {
    href: "/retire",
    icon: Compass,
    tag: { en: "Retirement", bn: "অবসর" },
    title: { en: "Know your number", bn: "আপনার লক্ষ্যসংখ্যা জানুন" },
    line: { en: "How much to save each month for a calm life later.", bn: "নিশ্চিন্ত ভবিষ্যতের জন্য প্রতি মাসে কত জমাতে হবে।" },
    go: { en: "Try the calculator", bn: "হিসাব করে দেখুন" },
    from: "#102A52",
    to: "#13946F",
  },
  {
    href: "/calculators",
    icon: Calculator,
    tag: { en: "Calculators", bn: "ক্যালকুলেটর" },
    title: { en: "Every sum you need", bn: "যত হিসাব দরকার, সব এখানে" },
    line: { en: "Savings, DPS, loans and trip budgets, worked out for you.", bn: "সঞ্চয়, ডিপিএস, ঋণ আর ট্রিপের বাজেট, হিসাব করে দেবে।" },
    go: { en: "Open calculators", bn: "ক্যালকুলেটর খুলুন" },
    from: "#0B2A3F",
    to: "#0B6E8A",
  },
];

const GOLD = "#E3AE31";

export default function PromoZone() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";

  const scroller = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const [index, setIndex] = useState(0);

  function goTo(i: number) {
    const el = scroller.current;

    if (!el) return;

    el.scrollTo({ left: el.clientWidth * i, behavior: "smooth" });
  }

  /* Move on every 6 seconds, unless the person is touching it
     or asked their phone for less motion. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      const el = scroller.current;

      if (!el || paused.current || document.hidden) return;

      const now = Math.round(el.scrollLeft / el.clientWidth);

      el.scrollTo({ left: el.clientWidth * ((now + 1) % SLIDES.length), behavior: "smooth" });
    }, 6000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section aria-label={lang === "bn" ? "মাইফাইন্যান্স ঘুরে দেখুন" : "Explore MyFinance"} className="pt-1">
      <h2 className="mb-2 px-1 text-sm font-semibold text-[var(--muted)]">
        {lang === "bn" ? "ঘুরে দেখুন" : "Explore MyFinance"}
      </h2>

      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;

          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
        onPointerDown={() => (paused.current = true)}
        onPointerUp={() => (paused.current = false)}
        onPointerLeave={() => (paused.current = false)}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {SLIDES.map((slide) => {
          const Icon = slide.icon;

          return (
            <Link
              key={slide.href}
              href={slide.href}
              className="relative block min-w-full snap-center px-0.5"
            >
              <div
                className="relative flex min-h-[210px] items-center gap-4 overflow-hidden rounded-3xl p-5 sm:min-h-[240px] sm:gap-8 sm:p-8"
                style={{
                  background: `linear-gradient(135deg, ${slide.from}, ${slide.to})`,
                  border: `3px solid ${GOLD}`,
                }}
              >
                {/* Soft rings behind the icon */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-10 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full border border-white/10"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-2 top-1/2 h-36 w-36 -translate-y-1/2 rounded-full border border-white/10"
                />

                <span
                  className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full sm:h-32 sm:w-32"
                  style={{ background: "rgba(255,255,255,0.12)", boxShadow: `inset 0 0 0 2px ${GOLD}66` }}
                >
                  <Icon size={44} strokeWidth={1.7} color={GOLD} />
                </span>

                <div className="relative min-w-0 flex-1 text-white">
                  <p className="text-xs font-semibold tracking-wide" style={{ color: GOLD }}>
                    {slide.tag[lang]}
                  </p>
                  <h3 className="mt-1 text-xl font-bold leading-snug sm:text-3xl">{slide.title[lang]}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-white/80 sm:text-base">{slide.line[lang]}</p>

                  <span
                    className="mt-3 inline-block rounded-full px-4 py-2 text-xs font-bold sm:text-sm"
                    style={{ background: GOLD, color: "#0B2A3F" }}
                  >
                    {slide.go[lang]}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-3 flex justify-center gap-2" role="tablist" aria-label={lang === "bn" ? "স্লাইড" : "Slides"}>
        {SLIDES.map((slide, i) => (
          <button
            key={slide.href}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={slide.tag[lang]}
            onClick={() => goTo(i)}
            className="h-2.5 rounded-full transition-all"
            style={{
              width: i === index ? 22 : 10,
              background: i === index ? "var(--primary)" : "var(--border)",
            }}
          />
        ))}
      </div>
    </section>
  );
}
