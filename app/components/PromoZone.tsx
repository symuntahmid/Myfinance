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
  ZakatScene,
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
  /* the picture already has its own words (no title on top) */
  textless?: boolean;
};

/* Each slide shows one side of Bangladesh and opens one service. */
const SLIDES: Slide[] = [
  {
    href: "/budget",
    service: { en: "Plan my month", bn: "মাসের পরিকল্পনা করুন" },
    scene: <FarmScene />,
    top: { en: "Budget", bn: "বাজেট" },
    big: { en: "Give every taka a job", bn: "প্রতিটি টাকার হিসাব রাখুন" },
    line: {
      en: "Set a limit for food, rent and bills. See what is left each day.",
      bn: "খাবার, ভাড়া আর বিলের সীমা ঠিক করুন। প্রতিদিন দেখুন কত বাকি।",
    },
  },
  {
    href: "/recurring",
    service: { en: "Set up repeats", bn: "নিয়মিত যোগ করুন" },
    scene: <DhakaScene />,
    top: { en: "Recurring", bn: "নিয়মিত" },
    big: { en: "Add it once, never again", bn: "একবার যোগ করুন, বারবার নয়" },
    line: {
      en: "Salary, rent and bills are added for you on the right day.",
      bn: "বেতন, ভাড়া আর বিল ঠিক দিনে নিজে থেকেই যোগ হবে।",
    },
  },
  {
    href: "/trip-split",
    service: { en: "Start a trip", bn: "ট্রিপ শুরু করুন" },
    scene: <StMartinScene />,
    top: { en: "Trip split", bn: "ট্রিপ হিসাব" },
    big: {
      en: "Travel together, split fairly",
      bn: "একসাথে ঘুরুন, ভাগ করুন ন্যায্যভাবে",
    },
    line: {
      en: "Track what each friend paid and settle up in a few taps.",
      bn: "কে কত দিল তা লিখুন, কয়েক ট্যাপে হিসাব মিটিয়ে ফেলুন।",
    },
  },
  {
    href: "/tax",
    service: { en: "Check my tax", bn: "আমার কর দেখুন" },
    scene: <HalkhataScene />,
    top: { en: "Tax and e-TIN", bn: "কর ও ই-টিআইএন" },
    big: { en: "Tax, made simple", bn: "কর এখন সহজ" },
    line: {
      en: "Estimate your income tax, get your e-TIN steps and a return checklist.",
      bn: "আয়কর হিসাব করুন, ই-টিআইএনের ধাপ আর রিটার্নের তালিকা দেখুন।",
    },
  },
  {
    href: "/zakat",
    service: { en: "Calculate Zakat", bn: "যাকাত হিসাব করুন" },
    scene: <ZakatScene />,
    top: { en: "Zakat", bn: "যাকাত" },
    big: { en: "Give with confidence", bn: "নিশ্চিন্তে যাকাত দিন" },
    line: {
      en: "Add what you own and see your Zakat, with every step shown.",
      bn: "যা আছে লিখুন, প্রতিটি ধাপসহ যাকাতের হিসাব দেখুন।",
    },
  },
  {
    href: "/somiti",
    service: { en: "Open somiti", bn: "সমিতি খুলুন" },
    scene: <SomitiScene />,
    top: { en: "Somiti", bn: "সমিতি" },
    big: { en: "Your somiti, in your pocket", bn: "আপনার সমিতি, আপনার পকেটে" },
    line: {
      en: "Members, monthly deposits and who gets the turn, all in one place.",
      bn: "সদস্য, মাসিক জমা আর কার পালা, সব এক জায়গায়।",
    },
  },
  {
    href: "/goals",
    service: { en: "Make a goal", bn: "লক্ষ্য ঠিক করুন" },
    scene: <PadmaScene />,
    top: { en: "Goals", bn: "লক্ষ্য" },
    big: { en: "Save for what matters", bn: "যা জরুরি তার জন্য জমান" },
    line: {
      en: "A new phone, Hajj, a wedding. Watch each goal fill up.",
      bn: "নতুন ফোন, হজ, বিয়ে। প্রতিটি লক্ষ্য ভরে উঠতে দেখুন।",
    },
  },
  {
    href: "/investments",
    service: { en: "See my investments", bn: "আমার বিনিয়োগ দেখুন" },
    scene: <EconomyScene />,
    top: { en: "Investments", bn: "বিনিয়োগ" },
    big: { en: "Watch your savings grow", bn: "আপনার সঞ্চয় বাড়তে দেখুন" },
    line: {
      en: "Track your DPS, sanchayapatra and shares in one place.",
      bn: "ডিপিএস, সঞ্চয়পত্র আর শেয়ার, সব এক জায়গায় দেখুন।",
    },
  },
  {
    href: "/retire",
    service: { en: "Try the calculator", bn: "হিসাব করে দেখুন" },
    scene: <RiverScene />,
    top: { en: "Retirement", bn: "অবসর" },
    big: { en: "Know your number", bn: "আপনার লক্ষ্যসংখ্যা জানুন" },
    line: {
      en: "How much to save each month for a calm life later.",
      bn: "নিশ্চিন্ত ভবিষ্যতের জন্য প্রতি মাসে কত জমাতে হবে।",
    },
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
      aria-label={lang === "bn" ? "সরলমানি ঘুরে দেখুন" : "Explore ShorolMoney"}
      className="pt-1"
    >
      <h2 className="mb-2 px-1 text-sm font-semibold text-[var(--muted)]">
        {lang === "bn" ? "ঘুরে দেখুন" : "Explore ShorolMoney"}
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
                  <p className="text-[13px] font-bold leading-tight text-[#F4C95D] [text-shadow:0_2px_10px_rgba(0,0,0,0.45)] sm:text-xl">
                    {slide.top?.[lang]}
                  </p>
                  <h3 className="mt-0.5 text-[24px] font-extrabold leading-[1.1] tracking-tight [text-shadow:0_3px_14px_rgba(0,0,0,0.5)] sm:text-4xl">
                    {slide.big?.[lang]}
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
