"use client";

import PageHeader from "@/app/components/PageHeader";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

import DreamRoad from "@/app/components/vision/DreamRoad";
import CheckIn from "@/app/components/vision/CheckIn";
import MonthFocus from "@/app/components/vision/MonthFocus";
import TrackTab from "@/app/components/vision/TrackTab";
import ManifestBoard from "@/app/components/vision/ManifestBoard";
import EmptyState from "@/app/components/EmptyState";
import { FarmScene } from "@/app/components/promo/scenes";
import ProgressLine from "@/app/components/vision/ProgressLine";
import ClarityCalculator from "@/app/components/vision/ClarityCalculator";
import { useLanguage } from "@/app/context/LanguageContext";
import { getPhotos, manifestYear } from "@/app/data/visionPhotos";
import { milestoneCard, shareOrSave } from "@/app/utils/shareCard";
import { recordJourney } from "@/app/data/journey";
import { highestReached } from "@/app/data/dreamRoad";
import { getNetWorthNow } from "@/app/data/overview";
import {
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
    know: "I already know my number",
    emptyTitle: "No vision yet",
    emptyText: "Your vision is the number you are building toward. Answer three simple questions and we will help you find it.",
    create: "Create my vision",
    cancel: "Cancel",
    start: "Set my dream",
    dreamLabel: "My dream",
    edit: "Change",
    youAreAt: "You are at {a}",
    next: "Next stop: {a}",
    reached: "You have reached your dream. Dream bigger?",
    ladder: "The way up",
    boardTitle: "Vision board",
    calcOpen: "Recalculate my number",
    pathTitle: "Where you are and where to go",
    hereTitle: "Where you are",
    ofDream: "of ৳ {d}",
    toGo: "৳ {a} to go",
    stepTitle: "Your step this month",
    planLine: "Save ৳ {m} a month and you arrive in {y}.",
    changePlan: "Change plan",
    arriveAsk: "When do you want to arrive?",
    details: "See the details",
    nextShort: "Next",
    noPlanYet: "Choose a plan to see what to save each month.",
    toPlan: "Choose a plan",
    reachedTitle: "You reached ৳ {a}",
    reachedBody: "A real step toward your dream. Be proud of it.",
    thanks: "Thank you",
    share: "Share",
    shareLine: "One step at a time.",
    reachedHidden: "A new milestone",
    shareText: "A milestone on my ShorolMoney journey.",
    note:
      "Dreaming gives you direction. The small steps do the work. Nobody can promise you wealth, so this page keeps both together.",
  },
  bn: {
    title: "আমার স্বপ্ন",
    askDream: "আপনি কত টাকা গড়ার স্বপ্ন দেখেন?",
    askHint: "একটা বেছে নিন, অথবা নিজের সংখ্যা টাকায় লিখুন।",
    custom: "নিজের সংখ্যা",
    know: "আমি আমার সংখ্যা জানি",
    emptyTitle: "এখনো কোনো স্বপ্ন নেই",
    emptyText: "আপনার স্বপ্ন হলো যে সংখ্যার দিকে আপনি এগোচ্ছেন। তিনটি সহজ প্রশ্নের উত্তর দিন, আমরা সংখ্যাটি খুঁজে পেতে সাহায্য করব।",
    create: "আমার স্বপ্ন তৈরি করুন",
    cancel: "বাতিল",
    start: "স্বপ্ন ঠিক করুন",
    dreamLabel: "আমার স্বপ্ন",
    edit: "বদলান",
    youAreAt: "আপনি এখন {a}-এ",
    next: "পরের ধাপ: {a}",
    reached: "আপনি স্বপ্নে পৌঁছে গেছেন। আরও বড় স্বপ্ন দেখবেন?",
    ladder: "ওঠার সিঁড়ি",
    boardTitle: "ভিশন বোর্ড",
    calcOpen: "আমার সংখ্যা আবার হিসাব করুন",
    pathTitle: "আপনি এখন কোথায়, কোথায় যাবেন",
    hereTitle: "আপনি এখন কোথায়",
    ofDream: "৳ {d}-এর মধ্যে",
    toGo: "আরও ৳ {a} বাকি",
    stepTitle: "এই মাসের ধাপ",
    planLine: "প্রতি মাসে ৳ {m} জমান, {y} সালে পৌঁছে যাবেন।",
    changePlan: "পরিকল্পনা বদলান",
    arriveAsk: "কবে পৌঁছাতে চান?",
    details: "বিস্তারিত দেখুন",
    nextShort: "পরের",
    noPlanYet: "প্রতি মাসে কত জমাবেন দেখতে একটি পরিকল্পনা বেছে নিন।",
    toPlan: "পরিকল্পনা বেছে নিন",
    reachedTitle: "আপনি ৳ {a} ছুঁয়েছেন",
    reachedBody: "স্বপ্নের দিকে একটি সত্যিকারের পদক্ষেপ। নিজেকে নিয়ে গর্ব করুন।",
    thanks: "ধন্যবাদ",
    share: "শেয়ার করুন",
    shareLine: "এক ধাপ করে এগিয়ে যাচ্ছি।",
    reachedHidden: "নতুন একটি ধাপ",
    shareText: "ShorolMoney যাত্রায় আমার একটি ধাপ।",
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
  const [more, setMore] = useState(false);
  const [replan, setReplan] = useState(false);
  const [calc, setCalc] = useState(false);
  const [know, setKnow] = useState(false);
  const [started, setStarted] = useState(false);
  const [board, setBoard] = useState(false);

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
  const picking = dream === null ? started : changing;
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
      <PageHeader title={x.title} />

      {/* The big number */}

      {dream === null && !started && (
        <div className="space-y-3">
          <EmptyState
            scene={<FarmScene />}
            title={x.emptyTitle}
            text={x.emptyText}
            action={{ label: x.create, onClick: () => setStarted(true) }}
          />

          <button
            type="button"
            onClick={() => {
              setStarted(true);
              setKnow(true);
            }}
            className="w-full text-center text-sm font-semibold text-[var(--primary)]"
          >
            {x.know}
          </button>
        </div>
      )}

      {picking && (
        <ClarityCalculator
          lang={lang}
          onUse={(value) => {
            choose(value);
          }}
        />
      )}

      {picking && (
        <section className={card + " !p-0"}>
          <button
            type="button"
            aria-expanded={know}
            onClick={() => setKnow(!know)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold"
          >
            {x.know}
            <ChevronDown size={18} aria-hidden="true" className={`transition ${know ? "rotate-180" : ""}`} />
          </button>

          {know && (
            <div className="border-t border-[var(--border)] p-4">
              <label className="block">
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
            </div>
          )}
        </section>
      )}

      {picking && (
        <button
          type="button"
          onClick={() => {
            setChanging(false);
            setStarted(false);
          }}
          className="w-full rounded-full border border-[var(--border)] py-3 text-sm font-semibold"
        >
          {x.cancel}
        </button>
      )}

      {dream !== null && !picking && (
        <>
          <CheckIn vision={vision} />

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
                    year: manifestYear().toLocaleString("en-US", { useGrouping: false }),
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

          {/* 1. the dream and where you are on the way to it, one slim row */}

          <section className={card}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--muted)]">{x.dreamLabel}</p>
                <p className="text-2xl font-bold [font-variant-numeric:tabular-nums]">
                  {vision.hideNumbers ? "৳ •••" : `৳ ${sayAmount(dream, lang)}`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setChanging(true)}
                className="shrink-0 rounded-full border border-[var(--border)] px-3.5 py-1.5 text-sm font-semibold active:scale-95"
              >
                {x.edit}
              </button>
            </div>

            <div className="mt-1">
              <ProgressLine dream={dream} worth={worth} lang={lang} hidden={vision.hideNumbers} />
            </div>

            {!vision.hideNumbers && (
              <p className="text-sm font-semibold text-[var(--primary)]">
                {worth >= dream
                  ? x.reached
                  : `${x.youAreAt.replace("{a}", `৳ ${Math.round(worth).toLocaleString("en-US")}`)} · ${x.next.replace("{a}", `৳ ${sayAmount(nextMilestone(dream, worth), lang)}`)} · ${x.toGo.replace("{a}", Math.max(nextMilestone(dream, worth) - worth, 0).toLocaleString("en-US", { maximumFractionDigits: 0 }))}`}
              </p>
            )}
          </section>

          {/* 2. the clarity calculator, when you want to recalculate */}

          <section className={card + " !p-0"}>
            <button
              type="button"
              aria-expanded={calc}
              onClick={() => setCalc(!calc)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold"
            >
              {x.calcOpen}
              <ChevronDown size={18} aria-hidden="true" className={`transition ${calc ? "rotate-180" : ""}`} />
            </button>

            {calc && (
              <div className="border-t border-[var(--border)] p-2">
                <ClarityCalculator lang={lang} onUse={(value) => choose(value)} />
              </div>
            )}
          </section>

          {/* 3. the one step for this month */}

          <section className={card}>
            <h2 className="text-base font-bold">{x.stepTitle}</h2>

            {vision.road && !replan ? (
              <div className="mt-3 space-y-3">
                <MonthFocus road={vision.road} />

                <p className="text-sm text-[var(--muted)]">
                  {x.planLine
                    .replace("{m}", Math.round(vision.road.monthly).toLocaleString("en-US"))
                    .replace("{y}", (new Date(vision.road.startDay).getFullYear() + vision.road.years).toLocaleString("en-US", { useGrouping: false }))}
                </p>

                <button
                  type="button"
                  onClick={() => setReplan(true)}
                  className="text-sm font-bold text-[var(--primary)]"
                >
                  {x.changePlan}
                </button>
              </div>
            ) : (
              <div className="mt-3">
                <DreamRoad
                  dream={dream}
                  vision={{ ...vision, road: null }}
                  mode="pick"
                  onStarted={() => setReplan(false)}
                />
              </div>
            )}
          </section>

          {/* 4. the numbers, when you want them */}

          <section className={card + " !p-0"}>
            <button
              type="button"
              aria-expanded={more}
              onClick={() => setMore(!more)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold"
            >
              {x.details}
              <ChevronDown size={18} aria-hidden="true" className={`transition ${more ? "rotate-180" : ""}`} />
            </button>

            {more && (
              <div className="space-y-4 border-t border-[var(--border)] p-4">
                <DreamRoad dream={dream} vision={vision} mode="details" />

                {vision.road && <TrackTab road={vision.road} onPlan={() => setReplan(true)} hideFocus />}
              </div>
            )}
          </section>

          {/* 5. the picture board, kept out of the way until you open it */}

          <section className={card + " !p-0"}>
            <button
              type="button"
              aria-expanded={board}
              onClick={() => setBoard(!board)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold"
            >
              {x.boardTitle}
              <ChevronDown size={18} aria-hidden="true" className={`transition ${board ? "rotate-180" : ""}`} />
            </button>

            {board && (
              <div className="border-t border-[var(--border)] p-3">
                <ManifestBoard
                  dream={dream}
                  worth={worth}
                  identity={vision.identity}
                  hidden={vision.hideNumbers}
                  onChange={() => setChanging(true)}
                />
              </div>
            )}
          </section>
        </>
      )}

      <p className="px-1 text-xs leading-relaxed text-[var(--muted)]">{x.note}</p>
    </div>
  );
}
