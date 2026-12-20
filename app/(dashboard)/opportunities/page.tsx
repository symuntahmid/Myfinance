"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, ShieldAlert } from "lucide-react";

import PageHeader from "@/app/components/PageHeader";
import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import { buildOpportunities, type Opportunities, type Step } from "@/app/data/opportunities";

const TEXT = {
  en: {
    title: "Opportunities",
    sub: "Next steps from your own numbers, and honest ways to earn more.",
    picture: "Your picture",
    cushion: "Safety saved",
    months: "{n} months",
    kept: "Kept from income",
    owed: "Debts",
    none: "None",
    focus: "Your focus now",
    more: "Also worth doing",
    allSet: "Your basics look covered. Keep going, and look at the ways to earn more below.",
    empty: "Add a few entries and this page will pick steps that fit you.",
    grow: "Ways to grow your income",
    growSub: "Tap one to see how to start and what to watch out for.",
    start: "How to start",
    watch: "Watch out",
    fake: "Spot a fake opportunity",
    fakeEnd: "If two or more are true, stop and ask a bank or the regulator before you pay anything.",
    note: "A general guide from your own numbers, not financial advice. Nothing here is a promise of income.",
  },
  bn: {
    title: "সুযোগ",
    sub: "আপনার নিজের হিসাব থেকে পরের ধাপ, আর বেশি আয়ের সৎ উপায়।",
    picture: "আপনার অবস্থা",
    cushion: "নিরাপত্তা সঞ্চয়",
    months: "{n} মাস",
    kept: "আয় থেকে জমেছে",
    owed: "দেনা",
    none: "নেই",
    focus: "এখন সবচেয়ে জরুরি",
    more: "আরও যা করা ভালো",
    allSet: "আপনার মৌলিক বিষয়গুলো ঠিক আছে। এগিয়ে চলুন, আর নিচে বেশি আয়ের উপায়গুলো দেখুন।",
    empty: "কয়েকটি এন্ট্রি যোগ করুন, এই পাতা আপনার জন্য মানানসই ধাপ বেছে দেবে।",
    grow: "আয় বাড়ানোর উপায়",
    growSub: "একটিতে ছুঁয়ে দেখুন কীভাবে শুরু করবেন আর কী থেকে সাবধান থাকবেন।",
    start: "কীভাবে শুরু করবেন",
    watch: "সাবধান",
    fake: "ভুয়া সুযোগ চেনার উপায়",
    fakeEnd: "দুটি বা বেশি মিললে থামুন, টাকা দেওয়ার আগে ব্যাংক বা নিয়ন্ত্রক সংস্থার কাছে জেনে নিন।",
    note: "আপনার নিজের হিসাব থেকে সাধারণ দিকনির্দেশ, আর্থিক পরামর্শ নয়। এখানে কোনো আয়ের প্রতিশ্রুতি নেই।",
  },
} as const;

type Idea = {
  emoji: string;
  title: { en: string; bn: string };
  start: { en: string; bn: string };
  watch: { en: string; bn: string };
};

const IDEAS: Idea[] = [
  {
    emoji: "💻",
    title: { en: "Online freelancing", bn: "অনলাইন ফ্রিল্যান্সিং" },
    start: {
      en: "Pick one skill such as writing, design, video editing or data entry. Learn it with free courses, make 2 or 3 sample works, then apply for small jobs first.",
      bn: "লেখা, ডিজাইন, ভিডিও এডিটিং বা ডেটা এন্ট্রির মতো একটি দক্ষতা বেছে নিন। বিনামূল্যের কোর্সে শিখুন, 2-3টি নমুনা কাজ বানান, তারপর ছোট কাজ দিয়ে শুরু করুন।",
    },
    watch: {
      en: "Never pay anyone to give you work. Real clients pay you, not the other way round.",
      bn: "কাজ পাওয়ার জন্য কাউকে টাকা দেবেন না। আসল ক্লায়েন্ট আপনাকে টাকা দেয়, উল্টোটা নয়।",
    },
  },
  {
    emoji: "🛍️",
    title: { en: "Sell online or locally", bn: "অনলাইনে বা এলাকায় বিক্রি" },
    start: {
      en: "Start with what you know: food, clothes, handmade items or farm goods. A Facebook page, mobile money and cash on delivery are enough to begin.",
      bn: "যা চেনেন তা দিয়ে শুরু করুন: খাবার, পোশাক, হাতের কাজ বা খামারের পণ্য। একটি ফেসবুক পেজ, মোবাইল ব্যাংকিং আর ক্যাশ অন ডেলিভারিই শুরুর জন্য যথেষ্ট।",
    },
    watch: {
      en: "Keep business money apart from home money, and write down every sale.",
      bn: "ব্যবসার টাকা সংসারের টাকা থেকে আলাদা রাখুন, আর প্রতিটি বিক্রি লিখে রাখুন।",
    },
  },
  {
    emoji: "📚",
    title: { en: "Teach or tutor", bn: "পড়ানো বা টিউশন" },
    start: {
      en: "Students pay for help with school subjects, English or computers. Start with 2 or 3 students nearby or online.",
      bn: "স্কুলের বিষয়, ইংরেজি বা কম্পিউটারে সাহায্যের জন্য শিক্ষার্থীরা টাকা দেয়। কাছাকাছি বা অনলাইনে 2-3 জন দিয়ে শুরু করুন।",
    },
    watch: {
      en: "Agree the fee and the days before you begin.",
      bn: "শুরুর আগেই ফি আর দিন ঠিক করে নিন।",
    },
  },
  {
    emoji: "🔧",
    title: { en: "Learn a trade", bn: "হাতের কাজ বা ট্রেড শেখা" },
    start: {
      en: "Government youth training centres and technical institutes offer low-cost or free courses in sewing, electrical work, mobile servicing and computers. Ask at your upazila Youth Development office.",
      bn: "সরকারি যুব প্রশিক্ষণ কেন্দ্র ও কারিগরি প্রতিষ্ঠানে সেলাই, ইলেকট্রিক কাজ, মোবাইল সার্ভিসিং ও কম্পিউটারের কম খরচের বা বিনামূল্যের কোর্স থাকে। উপজেলা যুব উন্নয়ন অফিসে জিজ্ঞেস করুন।",
    },
    watch: {
      en: "Choose a skill that people near you already pay for.",
      bn: "এমন দক্ষতা বেছে নিন যার জন্য আপনার আশেপাশের মানুষ আগে থেকেই টাকা দেয়।",
    },
  },
  {
    emoji: "🐔",
    title: { en: "Farming and small animals", bn: "চাষ ও ছোট প্রাণিসম্পদ" },
    start: {
      en: "Poultry, fish, goats or a vegetable garden can add income. Upazila agriculture, livestock and fisheries offices give advice and training.",
      bn: "হাঁস-মুরগি, মাছ, ছাগল বা সবজি বাগান থেকে বাড়তি আয় হতে পারে। উপজেলা কৃষি, প্রাণিসম্পদ ও মৎস্য অফিস পরামর্শ ও প্রশিক্ষণ দেয়।",
    },
    watch: {
      en: "Start small. Disease and price drops are common in the first season.",
      bn: "ছোট করে শুরু করুন। প্রথম মৌসুমে রোগ আর দাম পড়ে যাওয়া সাধারণ ঘটনা।",
    },
  },
  {
    emoji: "✈️",
    title: { en: "Work abroad the safe way", bn: "নিরাপদে বিদেশে কাজ" },
    start: {
      en: "Register with BMET and use only licensed recruiting agencies. Ask for the job, salary and total cost in writing.",
      bn: "বিএমইটিতে নিবন্ধন করুন এবং শুধু লাইসেন্সপ্রাপ্ত রিক্রুটিং এজেন্সি ব্যবহার করুন। কাজ, বেতন ও মোট খরচ লিখিত চেয়ে নিন।",
    },
    watch: {
      en: "Do not borrow heavily or sell land for a job you cannot check.",
      bn: "যাচাই করা যায় না এমন কাজের জন্য বড় ঋণ নেবেন না বা জমি বেচবেন না।",
    },
  },
];

const FAKE = {
  en: [
    "Asks you to pay first to earn, or to \"activate\" a job",
    "Promises fixed, very high or guaranteed returns",
    "Earns mainly by bringing in more members (pyramid or MLM)",
    "Cannot show a licence: banks and finance companies come under Bangladesh Bank, share market firms under BSEC, insurance under IDRA, cooperatives under the Cooperatives Department, NGO microcredit under MRA",
    "Pushes you to decide today, or to keep it secret from family",
  ],
  bn: [
    "আয় করতে বা কাজ \"চালু\" করতে আগে টাকা দিতে বলে",
    "নির্দিষ্ট, অনেক বেশি বা নিশ্চিত মুনাফার কথা বলে",
    "আয় মূলত আরও সদস্য আনার ওপর নির্ভর করে (পিরামিড বা এমএলএম)",
    "লাইসেন্স দেখাতে পারে না: ব্যাংক ও আর্থিক প্রতিষ্ঠান বাংলাদেশ ব্যাংকের, শেয়ারবাজারের প্রতিষ্ঠান বিএসইসির, বিমা আইডিআরএর, সমবায় সমিতি সমবায় অধিদপ্তরের, এনজিও ক্ষুদ্রঋণ এমআরএর অধীনে",
    "আজই সিদ্ধান্ত নিতে চাপ দেয়, বা পরিবারের কাছ থেকে গোপন রাখতে বলে",
  ],
} as const;

function StepBody({ step, onDark = false }: { step: Step; onDark?: boolean }) {
  return (
    <>
      <p className={`mt-2 text-sm leading-relaxed ${onDark ? "text-white/85" : ""}`}>{step.why}</p>
      <ul className={`mt-3 space-y-1.5 text-sm ${onDark ? "text-white/90" : ""}`}>
        {step.how.map((line) => (
          <li key={line} className="flex gap-2">
            <span aria-hidden className={onDark ? "text-[var(--gold)]" : "text-[var(--primary)]"}>•</span>
            <span className="min-w-0">{line}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function OpportunitiesPage() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];

  const [data, setData] = useState<Opportunities | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const load = () => setData(buildOpportunities(lang));

    load();

    const events = [
      "transactionsUpdated",
      "accountsUpdated",
      "goalsUpdated",
      "debtsUpdated",
      "investmentsUpdated",
      "settingsUpdated",
      "currencyUpdated",
      "languageUpdated",
    ];

    events.forEach((name) => window.addEventListener(name, load));

    return () => events.forEach((name) => window.removeEventListener(name, load));
  }, [lang]);

  if (!data) return null;

  const { picture, focus, more } = data;

  return (
    <div className="space-y-5 pb-24">
      <PageHeader title={x.title} sub={x.sub} />

      {/* Where you are, in your own numbers only */}
      {picture.hasData && (
        <section>
          <h2 className="mb-2 text-sm font-bold">{x.picture}</h2>
          <div className="grid grid-cols-3 gap-2">
            {[
              {
                label: x.cushion,
                value: picture.cushionMonths === null ? "-" : x.months.replace("{n}", String(Math.round(picture.cushionMonths * 10) / 10)),
              },
              { label: x.kept, value: picture.keptPct === null ? "-" : `${picture.keptPct}%` },
              { label: x.owed, value: picture.owed > 0 ? formatCurrency(picture.owed) : x.none },
            ].map((tile) => (
              <div key={tile.label} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3">
                <p className="text-[11px] text-[var(--muted)]">{tile.label}</p>
                <p className="mt-1 text-base font-bold leading-tight">{tile.value}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* The one thing to do now */}
      {focus ? (
        <section className="rounded-3xl bg-[var(--forest)] p-5 text-[var(--on-forest)]">
          <p className="text-xs text-white/75">{x.focus}</p>
          <h2 className="mt-1 flex items-start gap-2 text-lg font-bold text-white">
            <span aria-hidden>{focus.emoji}</span>
            <span className="min-w-0">{focus.title}</span>
          </h2>
          <StepBody step={focus} onDark />
          <Link
            href={focus.cta.href}
            className="mt-4 inline-flex items-center gap-1 rounded-full bg-[var(--gold)] px-5 py-2.5 text-sm font-bold text-[#14211B] active:scale-95"
          >
            {focus.cta.label}
            <ChevronRight size={16} />
          </Link>
        </section>
      ) : (
        <p className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-5 text-center text-sm text-[var(--muted)]">
          {picture.hasData ? x.allSet : x.empty}
        </p>
      )}

      {more.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-bold">{x.more}</h2>
          <ul className="space-y-2">
            {more.map((step) => (
              <li key={step.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
                <h3 className="flex items-start gap-2 text-sm font-bold">
                  <span aria-hidden>{step.emoji}</span>
                  <span className="min-w-0">{step.title}</span>
                </h3>
                <StepBody step={step} />
                <Link href={step.cta.href} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                  {step.cta.label}
                  <ChevronRight size={14} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Honest ways to earn more: the same for everyone */}
      <section>
        <h2 className="text-sm font-bold">{x.grow}</h2>
        <p className="mb-2 text-xs text-[var(--muted)]">{x.growSub}</p>

        <ul className="space-y-2">
          {IDEAS.map((idea, index) => {
            const on = open === index;

            return (
              <li key={idea.title.en} className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setOpen(on ? null : index)}
                  className="flex w-full items-center gap-3 p-4 text-left"
                >
                  <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-xl">
                    {idea.emoji}
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-bold">{idea.title[lang]}</span>
                  <ChevronDown size={18} className={`shrink-0 text-[var(--muted)] transition ${on ? "rotate-180" : ""}`} />
                </button>

                {on && (
                  <div className="space-y-3 px-4 pb-4 text-sm leading-relaxed">
                    <div>
                      <p className="text-xs font-semibold text-[var(--muted)]">{x.start}</p>
                      <p>{idea.start[lang]}</p>
                    </div>
                    <div className="rounded-xl border-l-4 border-[var(--gold)] bg-[var(--gold-soft)] p-3">
                      <p className="text-xs font-semibold text-[var(--muted)]">{x.watch}</p>
                      <p>{idea.watch[lang]}</p>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Safety first: pyramid and fake-job traps are common */}
      <section className="rounded-2xl border border-[var(--gold)] bg-[var(--card)] p-4">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <ShieldAlert size={18} className="text-[var(--gold)]" aria-hidden />
          {x.fake}
        </h2>
        <ul className="mt-3 space-y-2 text-sm">
          {FAKE[lang].map((line) => (
            <li key={line} className="flex gap-2">
              <span aria-hidden className="text-[var(--gold)]">!</span>
              <span className="min-w-0">{line}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs font-semibold">{x.fakeEnd}</p>
      </section>

      <p className="text-xs text-[var(--muted)]">{x.note}</p>
    </div>
  );
}
