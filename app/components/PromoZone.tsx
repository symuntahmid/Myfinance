"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";

import {
  DhakaScene,
  EconomyScene,
  FarmScene,
  HalkhataScene,
  PadmaScene,
  RiverScene,
  SomitiScene,
  StMartinScene,
} from "@/app/components/promo/scenes";
import { useLanguage } from "@/app/context/LanguageContext";

type Text = { en: string; bn: string };

type Slide = {
  href: string;
  /* the service name on the small button */
  service: Text;
  /* a photo, if you have one. Otherwise the illustrated scene is shown */
  photo?: string;
  scene?: ReactNode;
  /* the title: a small first line, a big second line, and one sentence */
  top?: Text;
  big?: Text;
  line?: Text;
  mark?: string;
  /* the picture already has its own words (no title on top) */
  textless?: boolean;
};

/* Each slide shows one side of Bangladesh and opens one service. */
const SLIDES: Slide[] = [
  {
    href: "/budget",
    service: { en: "Budget", bn: "বাজেট" },
    scene: <FarmScene />,
    top: { en: "Plowing", bn: "টাকার জন্য" },
    big: { en: "new ground", bn: "নতুন জমি" },
    line: { en: "for your Taka. Smart budgeting for Bangladesh.", bn: "বাংলাদেশের জন্য স্মার্ট বাজেট। প্রতিটি টাকার হিসাব রাখুন।" },
    mark: "🌱",
  },
  {
    href: "/recurring",
    service: { en: "Recurring", bn: "নিয়মিত" },
    scene: <DhakaScene />,
    top: { en: "Modern Dhaka", bn: "আধুনিক ঢাকা" },
    big: { en: "runs on routine", bn: "চলে নিয়মে" },
    line: {
      en: "Add salary, rent and bills once. They repeat on time.",
      bn: "বেতন, ভাড়া আর বিল একবার যোগ করুন। সময়মতো নিজে থেকেই হবে।",
    },
    mark: "⏱️",
  },
  {
    href: "/trip-split",
    service: { en: "Trip split", bn: "ট্রিপ হিসাব" },
    scene: <StMartinScene />,
    top: { en: "Dream trip to", bn: "স্বপ্নের ভ্রমণ" },
    big: { en: "Saint Martin", bn: "সেন্ট মার্টিন" },
    line: {
      en: "Travel with friends. Split every taka fairly.",
      bn: "বন্ধুদের সাথে ঘুরুন, প্রতিটি টাকা ন্যায্যভাবে ভাগ করুন।",
    },
    mark: "🏝️",
  },
  {
    href: "/tax",
    service: { en: "Tax and e-TIN", bn: "কর ও ই-টিআইএন" },
    scene: <HalkhataScene />,
    top: { en: "Like Halkhata,", bn: "হালখাতার মতো" },
    big: { en: "a fresh ledger", bn: "নতুন খাতা" },
    line: {
      en: "Know your tax, get your e-TIN, file with confidence.",
      bn: "আয়কর জানুন, ই-টিআইএন নিন, আত্মবিশ্বাসে রিটার্ন দিন।",
    },
    mark: "📒",
  },
  {
    href: "/somiti",
    service: { en: "Somiti", bn: "সমিতি" },
    scene: <SomitiScene />,
    top: { en: "Together we", bn: "সবাই মিলে" },
    big: { en: "save more", bn: "জমাই বেশি" },
    line: {
      en: "Members, deposits and turns, all in one place.",
      bn: "সদস্য, জমা আর পালা, সব এক জায়গায়।",
    },
    mark: "🤝",
  },
  {
    href: "/goals",
    service: { en: "Goals", bn: "লক্ষ্য" },
    scene: <PadmaScene />,
    top: { en: "Build your bridge", bn: "গড়ুন আপনার সেতু" },
    big: { en: "to tomorrow", bn: "আগামীর পথে" },
    line: { en: "Set a goal and watch it grow, one deposit at a time.", bn: "একটি লক্ষ্য ঠিক করুন, প্রতিটি জমায় তা বড় হতে দেখুন।" },
    mark: "🌉",
  },
  {
    href: "/investments",
    service: { en: "Investments", bn: "বিনিয়োগ" },
    scene: <EconomyScene />,
    top: { en: "Made in Bangladesh,", bn: "মেড ইন বাংলাদেশ" },
    big: { en: "grown by you", bn: "বাড়ুক আপনার হাতে" },
    line: { en: "Track your DPS, sanchayapatra and shares in one place.", bn: "ডিপিএস, সঞ্চয়পত্র আর শেয়ার, সব এক জায়গায় দেখুন।" },
    mark: "📈",
  },
  {
    href: "/retire",
    service: { en: "Retirement", bn: "অবসর" },
    scene: <RiverScene />,
    top: { en: "Calm waters", bn: "শান্ত নদীর মতো" },
    big: { en: "ahead", bn: "নিশ্চিন্ত ভবিষ্যৎ" },
    line: { en: "Know how much to save each month for a peaceful life.", bn: "শান্তির জীবনের জন্য প্রতি মাসে কত জমাবেন, জেনে নিন।" },
    mark: "🌾",
  },
];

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

      el.scrollTo({
        left: el.clientWidth * ((now + 1) % SLIDES.length),
        behavior: "smooth",
      });
    }, 6000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-label={lang === "bn" ? "মাইফাইন্যান্স ঘুরে দেখুন" : "Explore MyFinance"}
      className="pt-1"
    >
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
        {SLIDES.map((slide) => (
          <Link
            key={slide.href}
            href={slide.href}
            className="relative block min-w-full snap-center px-0.5"
          >
            <div className="relative aspect-[2/1] min-h-[190px] w-full overflow-hidden rounded-3xl bg-[#17394B] sm:min-h-0">
              {slide.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={slide.photo}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                slide.scene
              )}

              {/* Colour grade: warm light on top, teal in the shadows, soft dark at the base */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255,176,70,0.16) 0%, rgba(255,176,70,0) 40%), linear-gradient(0deg, rgba(6,28,38,0.55) 0%, rgba(6,28,38,0) 46%), radial-gradient(120% 90% at 50% 40%, rgba(0,0,0,0) 55%, rgba(4,20,30,0.38) 100%)",
                }}
              />

              {!slide.textless && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[70%]"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(6,28,38,0.5) 0%, rgba(6,28,38,0.22) 60%, rgba(6,28,38,0) 100%)",
                  }}
                />
              )}

              {!slide.textless && (
                <div className="absolute inset-y-0 left-0 flex w-[62%] flex-col justify-center pl-5 text-white sm:pl-9">
                  <p className="text-[15px] font-bold leading-tight [text-shadow:0_2px_10px_rgba(0,0,0,0.45)] sm:text-2xl">
                    {slide.top?.[lang]}
                  </p>
                  <h3 className="mt-0.5 text-[28px] font-extrabold leading-[1.05] tracking-tight [text-shadow:0_3px_14px_rgba(0,0,0,0.5)] sm:text-5xl">
                    {slide.big?.[lang]}{" "}
                    <span className="text-2xl sm:text-4xl">{slide.mark}</span>
                  </h3>
                  <p className="mt-2 max-w-[17rem] text-[12px] font-medium leading-snug text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)] sm:max-w-md sm:text-base">
                    {slide.line?.[lang]}
                  </p>
                </div>
              )}

              {/* The app's mark, top right, like a channel badge */}
              {!slide.textless && (
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 p-1 shadow">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo-mark.svg" alt="" className="h-full w-full" />
                </span>
              )}

              {/* The service this opens, bottom right, like a duration tag */}
              <span className="absolute bottom-3 right-3 flex items-center gap-0.5 rounded-lg bg-black/60 px-2.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-sm sm:text-sm">
                {slide.service[lang]}
                <ChevronRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div
        className="mt-3 flex justify-center gap-2"
        role="tablist"
        aria-label={lang === "bn" ? "স্লাইড" : "Slides"}
      >
        {SLIDES.map((slide, i) => (
          <button
            key={slide.href}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={slide.service[lang]}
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
