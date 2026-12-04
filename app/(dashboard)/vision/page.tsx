"use client";

import { useEffect, useState } from "react";
import { Check, Mountain, Route, TrendingUp } from "lucide-react";

import DreamRoad from "@/app/components/vision/DreamRoad";
import CheckIn from "@/app/components/vision/CheckIn";
import MonthFocus from "@/app/components/vision/MonthFocus";
import TrackTab from "@/app/components/vision/TrackTab";
import ManifestBoard from "@/app/components/vision/ManifestBoard";
import { useLanguage } from "@/app/context/LanguageContext";
import { getPhotos, manifestYear } from "@/app/data/visionPhotos";
import { milestoneCard, shareOrSave } from "@/app/utils/shareCard";
import { recordJourney } from "@/app/data/journey";
import { highestReached } from "@/app/data/dreamRoad";
import { getNetWorthNow } from "@/app/data/overview";
import {
  DREAM_CHOICES,
  getVision,
  milestones,
  nextMilestone,
  sayAmount,
  saveVision,
  type Vision,
} from "@/app/data/vision";

const TEXT = {
  en: {
    title: "My Vision",
    askDream: "How much do you dream of building?",
    askHint: "Pick one or type your own number in taka.",
    custom: "Your own number",
    start: "Set my dream",
    dreamLabel: "My dream",
    edit: "Change",
    youAreAt: "You are at {a}",
    next: "Next stop: {a}",
    reached: "You have reached your dream. Dream bigger?",
    ladder: "The way up",
    tabs: ["Dream", "Plan", "Track"],
    noPlanYet: "Choose a plan to see what to save each month.",
    toPlan: "Choose a plan",
    reachedTitle: "You reached ৳ {a}",
    reachedBody: "A real step toward your dream. Be proud of it.",
    thanks: "Thank you",
    share: "Share",
    shareLine: "One step at a time.",
    reachedHidden: "A new milestone",
    shareText: "A milestone on my MyFinance journey.",
    note:
      "Dreaming gives you direction. The small steps do the work. Nobody can promise you wealth, so this page keeps both together.",
  },
  bn: {
    title: "আমার স্বপ্ন",
    askDream: "আপনি কত টাকা গড়ার স্বপ্ন দেখেন?",
    askHint: "একটা বেছে নিন, অথবা নিজের সংখ্যা টাকায় লিখুন।",
    custom: "নিজের সংখ্যা",
    start: "স্বপ্ন ঠিক করুন",
    dreamLabel: "আমার স্বপ্ন",
    edit: "বদলান",
    youAreAt: "আপনি এখন {a}-এ",
    next: "পরের ধাপ: {a}",
    reached: "আপনি স্বপ্নে পৌঁছে গেছেন। আরও বড় স্বপ্ন দেখবেন?",
    ladder: "ওঠার সিঁড়ি",
    tabs: ["স্বপ্ন", "পরিকল্পনা", "ট্র্যাক"],
    noPlanYet: "প্রতি মাসে কত জমাবেন দেখতে একটি পরিকল্পনা বেছে নিন।",
    toPlan: "পরিকল্পনা বেছে নিন",
    reachedTitle: "আপনি ৳ {a} ছুঁয়েছেন",
    reachedBody: "স্বপ্নের দিকে একটি সত্যিকারের পদক্ষেপ। নিজেকে নিয়ে গর্ব করুন।",
    thanks: "ধন্যবাদ",
    share: "শেয়ার করুন",
    shareLine: "এক ধাপ করে এগিয়ে যাচ্ছি।",
    reachedHidden: "নতুন একটি ধাপ",
    shareText: "MyFinance যাত্রায় আমার একটি ধাপ।",
    note:
      "স্বপ্ন দেয় দিক, ছোট ছোট ধাপ করে কাজ। ধনী হওয়ার নিশ্চয়তা কেউ দিতে পারে না, তাই এই পাতায় দুটো একসাথে রাখা হয়েছে।",
  },
} as const;

const EVENTS = ["visionUpdated", "accountsUpdated", "transactionsUpdated", "debtsUpdated", "goalsUpdated", "investmentsUpdated"];

const card = "rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4";
const field =
  "mt-2 w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none focus:border-[var(--primary)]";

export default function VisionPage() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];

  const [vision, setVision] = useState<Vision | null>(null);
  const [worth, setWorth] = useState(0);
  const [changing, setChanging] = useState(false);
  const [custom, setCustom] = useState("");
  const [tab, setTab] = useState<0 | 1 | 2 | null>(null);

  useEffect(() => {
    const load = () => {
      const current = getVision();

      setVision(current);
      setWorth(Math.max(getNetWorthNow().netWorth, 0));
    };

    const first = setTimeout(() => {
      load();
    }, 0);

    EVENTS.forEach((name) => window.addEventListener(name, load));

    return () => {
      clearTimeout(first);
      EVENTS.forEach((name) => window.removeEventListener(name, load));
    };
  }, []);

  const celebratedNow = vision?.celebrated ?? null;
  const topReached =
    vision && vision.dream !== null ? highestReached(milestones(vision.dream), worth) : 0;

  useEffect(() => {
    // First visit: remember what is already reached so only new milestones are celebrated.
    if (vision && vision.dream !== null && celebratedNow === null) {
      saveVision({ celebrated: topReached });
    }
  }, [vision, celebratedNow, topReached]);

  if (!vision) return <div className="min-h-[60vh]" />;

  const dream = vision.dream;
  const picking = dream === null || changing;
  const tabNow = tab ?? (vision.road ? 2 : 0);
  const TAB_ICONS = [Mountain, Route, TrendingUp];
  const celebrate = celebratedNow !== null && topReached > celebratedNow ? topReached : 0;

  const choose = (value: number) => {
    saveVision({ dream: value });
    recordJourney("dream", value, value);
    setChanging(false);
    setCustom("");
  };

  const customValue = Number(custom.replace(/[^\d]/g, ""));

  return (
    <div className="space-y-3 pb-24">
      <h1 className="text-xl font-bold">{x.title}</h1>

      {/* The big number */}

      {picking ? (
        <section className={card}>
          <h2 className="text-base font-bold">{x.askDream}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{x.askHint}</p>

          <div className="mt-3 flex flex-wrap gap-2">
            {DREAM_CHOICES.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => choose(value)}
                className="rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-sm font-bold active:scale-95"
              >
                ৳ {sayAmount(value, lang)}
              </button>
            ))}
          </div>

          <label className="mt-4 block">
            <span className="text-sm font-semibold">{x.custom}</span>
            <input
              inputMode="numeric"
              value={custom}
              onChange={(e) => setCustom(e.target.value.replace(/[^\d]/g, ""))}
              placeholder="50000000"
              className={`${field} h-11`}
            />
          </label>

          {customValue > 0 && (
            <p className="mt-2 text-sm font-semibold text-[var(--primary)]">
              ৳ {sayAmount(customValue, lang)}
            </p>
          )}

          <button
            type="button"
            disabled={customValue <= 0}
            onClick={() => choose(customValue)}
            className="mt-4 w-full rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white disabled:opacity-40"
          >
            {x.start}
          </button>
        </section>
      ) : null}

      {dream !== null && !picking && (
        <>
          <CheckIn vision={vision} />

          {/* The one thing to do (the Track tab already shows it) */}

          {!(tabNow === 2 && vision.road) && (
          <section className={card}>
            {vision.road ? (
              <MonthFocus road={vision.road} />
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">{x.noPlanYet}</p>

                <button
                  type="button"
                  onClick={() => setTab(1)}
                  className="shrink-0 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  {x.toPlan}
                </button>
              </div>
            )}
          </section>
          )}

          <nav className="grid grid-cols-3 gap-1 rounded-2xl bg-[var(--border)]/60 p-1">
            {TAB_ICONS.map((Icon, index) => (
              <button
                key={index}
                type="button"
                aria-pressed={tabNow === index}
                onClick={() => setTab(index as 0 | 1 | 2)}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-2 text-[11px] font-bold ${
                  tabNow === index ? "bg-[var(--card)] text-[var(--primary)] shadow-sm" : "text-[var(--muted)]"
                }`}
              >
                <Icon size={18} aria-hidden="true" />
                {x.tabs[index]}
              </button>
            ))}
          </nav>

          {tabNow === 0 && (
            <div className="space-y-3">
              {celebrate > 0 && (
                <section className="rounded-2xl bg-[var(--forest)] p-4 text-center text-[var(--on-forest)]">
                  <p className="text-lg font-bold" style={{ color: "#D9B76A" }}>
                    {x.reachedTitle.replace("{a}", sayAmount(celebrate, lang))}
                  </p>

                  <p className="mt-1 text-sm opacity-90">{x.reachedBody}</p>

                  <button
                    type="button"
                    onClick={() => {
                      recordJourney("rung", celebrate, celebrate);
                      saveVision({ celebrated: celebrate });
                    }}
                    className="mt-3 rounded-full bg-[#D9B76A] px-5 py-2 text-sm font-bold text-[#08261D]"
                  >
                    {x.thanks}
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      const blob = await milestoneCard({
                        title: vision.hideNumbers
                          ? x.reachedHidden
                          : x.reachedTitle.replace("{a}", sayAmount(celebrate, lang)),
                        line: x.shareLine,
                        year: manifestYear().toLocaleString(lang === "bn" ? "bn-BD" : "en-US", { useGrouping: false }),
                        photo: getPhotos()[0]?.src,
                      });

                      if (blob) await shareOrSave(blob, "myfinance-milestone.png", x.shareText);
                    }}
                    className="ml-2 mt-3 rounded-full border border-[#D9B76A] px-5 py-2 text-sm font-bold text-[#D9B76A]"
                  >
                    {x.share}
                  </button>
                </section>
              )}

              <ManifestBoard
                dream={dream}
                worth={worth}
                identity={vision.identity}
                hidden={vision.hideNumbers}
                onChange={() => setChanging(true)}
              />

              <section className={card}>
                <h2 className="text-sm font-bold">{x.ladder}</h2>

                <ol className="mt-3 flex flex-wrap gap-2">
                  {milestones(dream).map((step) => {
                    const reached = worth >= step;
                    const isNext = !reached && step === nextMilestone(dream, worth);

                    return (
                      <li
                        key={step}
                        className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                          reached
                            ? "bg-[var(--primary)] text-white"
                            : isNext
                              ? "border-2 border-[var(--gold)] text-[var(--foreground)]"
                              : "border border-[var(--border)] text-[var(--muted)]"
                        }`}
                      >
                        {reached && <Check size={12} aria-hidden="true" />}
                        ৳ {sayAmount(step, lang)}
                      </li>
                    );
                  })}
                </ol>
              </section>
            </div>
          )}

          {tabNow === 1 && <DreamRoad dream={dream} vision={vision} onStarted={() => setTab(2)} />}

          {tabNow === 2 && <TrackTab road={vision.road} onPlan={() => setTab(1)} />}
        </>
      )}

      <p className="px-1 text-xs leading-relaxed text-[var(--muted)]">{x.note}</p>
    </div>
  );
}
