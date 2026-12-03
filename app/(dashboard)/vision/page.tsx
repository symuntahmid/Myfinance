"use client";

import { useEffect, useState } from "react";
import { Check, Pencil } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { getNetWorthNow } from "@/app/data/overview";
import {
  DREAM_CHOICES,
  getVision,
  isoDay,
  lastSevenDays,
  milestones,
  nextMilestone,
  sayAmount,
  saveVision,
  stepDone,
  stepOfDay,
  toggleStep,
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
    identityTitle: "Who I am becoming",
    identityHint: "I am someone who…",
    identityHelp: "One sentence. You will see it each morning.",
    stepTitle: "Today's one step",
    stepDone: "Done. That is real progress.",
    stepButton: "I did it",
    stepUndo: "Undo",
    week: "{n} of the last 7 days",
    obstacleTitle: "What usually stops me",
    obstacleHint: "For example: I spend on food delivery late at night",
    planTitle: "If that happens, I will…",
    planHint: "For example: close the app and drink water",
    save: "Save",
    saved: "Saved",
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
    identityTitle: "আমি যে মানুষ হয়ে উঠছি",
    identityHint: "আমি এমন একজন, যে…",
    identityHelp: "একটি বাক্য। প্রতি সকালে এটি দেখতে পাবেন।",
    stepTitle: "আজকের একটি ধাপ",
    stepDone: "হয়ে গেছে। এটাই আসল অগ্রগতি।",
    stepButton: "করেছি",
    stepUndo: "ফিরিয়ে নিন",
    week: "গত ৭ দিনের {n} দিন",
    obstacleTitle: "সাধারণত কী আমাকে আটকায়",
    obstacleHint: "যেমন: রাতে খাবার অর্ডার করে ফেলি",
    planTitle: "তখন আমি করব…",
    planHint: "যেমন: অ্যাপ বন্ধ করে পানি খাব",
    save: "সেভ করুন",
    saved: "সেভ হয়েছে",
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
  const fill = (text: string, vars: Record<string, string>) =>
    text.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? "");

  const [vision, setVision] = useState<Vision | null>(null);
  const [worth, setWorth] = useState(0);
  const [changing, setChanging] = useState(false);
  const [custom, setCustom] = useState("");
  const [identity, setIdentity] = useState("");
  const [obstacle, setObstacle] = useState("");
  const [plan, setPlan] = useState("");
  const [savedNote, setSavedNote] = useState(false);

  useEffect(() => {
    const load = () => {
      const current = getVision();

      setVision(current);
      setWorth(Math.max(getNetWorthNow().netWorth, 0));
    };

    const first = setTimeout(() => {
      const current = getVision();

      setIdentity(current.identity);
      setObstacle(current.obstacle);
      setPlan(current.plan);
      load();
    }, 0);

    EVENTS.forEach((name) => window.addEventListener(name, load));

    return () => {
      clearTimeout(first);
      EVENTS.forEach((name) => window.removeEventListener(name, load));
    };
  }, []);

  if (!vision) return <div className="min-h-[60vh]" />;

  const dream = vision.dream;
  const picking = dream === null || changing;
  const done = stepDone(vision);
  const week = lastSevenDays(vision);

  const choose = (value: number) => {
    saveVision({ dream: value });
    setChanging(false);
    setCustom("");
  };

  const customValue = Number(custom.replace(/[^\d]/g, ""));

  const saveWords = () => {
    saveVision({ identity: identity.trim(), obstacle: obstacle.trim(), plan: plan.trim() });
    setSavedNote(true);
    setTimeout(() => setSavedNote(false), 2000);
  };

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
      ) : (
        <section className="rounded-2xl bg-[var(--forest)] p-4 text-[var(--on-forest)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm opacity-80">{x.dreamLabel}</p>
              <p className="text-3xl font-extrabold leading-tight">
                ৳ {sayAmount(dream, lang)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setChanging(true)}
              className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold"
            >
              <Pencil size={12} aria-hidden="true" />
              {x.edit}
            </button>
          </div>

          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-white/20"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, Math.round((worth / dream) * 100))}
          >
            <div
              className="h-full rounded-full bg-[var(--gold)]"
              style={{ width: `${Math.max(1.5, Math.min(100, (worth / dream) * 100))}%` }}
            />
          </div>

          <p className="mt-2 text-sm">
            {fill(x.youAreAt, { a: `৳ ${worth.toLocaleString(lang === "bn" ? "bn-BD" : "en-US")}` })}
          </p>

          <p className="text-sm opacity-80">
            {worth >= dream ? x.reached : fill(x.next, { a: `৳ ${sayAmount(nextMilestone(dream, worth), lang)}` })}
          </p>
        </section>
      )}

      {/* The way up */}

      {dream !== null && !picking && (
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
      )}

      {/* Who I am becoming */}

      <section className={card}>
        <h2 className="text-sm font-bold">{x.identityTitle}</h2>
        <p className="text-xs text-[var(--muted)]">{x.identityHelp}</p>

        <textarea
          rows={2}
          maxLength={140}
          value={identity}
          onChange={(e) => setIdentity(e.target.value)}
          placeholder={x.identityHint}
          className={field}
        />
      </section>

      {/* Today's one step */}

      <section className={card}>
        <h2 className="text-sm font-bold">{x.stepTitle}</h2>

        <p className="mt-2 text-base font-semibold leading-snug">{stepOfDay(lang)}</p>

        <button
          type="button"
          onClick={() => toggleStep()}
          className={`mt-3 w-full rounded-full px-4 py-3 text-sm font-bold ${
            done
              ? "border border-[var(--border)] text-[var(--muted)]"
              : "bg-[var(--primary)] text-white"
          }`}
        >
          {done ? x.stepUndo : x.stepButton}
        </button>

        {done && (
          <p className="mt-2 text-center text-sm font-medium text-[var(--primary)]">{x.stepDone}</p>
        )}

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden="true">
            {week.map((item) => (
              <span
                key={item.day}
                className={`h-3 w-3 rounded-full ${
                  item.done ? "bg-[var(--gold)]" : "bg-[var(--border)]"
                } ${item.day === isoDay() ? "ring-2 ring-[var(--primary)]/40" : ""}`}
              />
            ))}
          </div>

          <p className="text-xs text-[var(--muted)]">
            {fill(x.week, { n: week.filter((item) => item.done).length.toLocaleString(lang === "bn" ? "bn-BD" : "en-US") })}
          </p>
        </div>
      </section>

      {/* If-then plan */}

      <section className={card}>
        <h2 className="text-sm font-bold">{x.obstacleTitle}</h2>

        <textarea
          rows={2}
          maxLength={160}
          value={obstacle}
          onChange={(e) => setObstacle(e.target.value)}
          placeholder={x.obstacleHint}
          className={field}
        />

        <h2 className="mt-4 text-sm font-bold">{x.planTitle}</h2>

        <textarea
          rows={2}
          maxLength={160}
          value={plan}
          onChange={(e) => setPlan(e.target.value)}
          placeholder={x.planHint}
          className={field}
        />
      </section>

      <button
        type="button"
        onClick={saveWords}
        className="w-full rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white"
      >
        {savedNote ? x.saved : x.save}
      </button>

      <p className="px-1 text-xs leading-relaxed text-[var(--muted)]">{x.note}</p>
    </div>
  );
}
