"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ChevronDown, Lock, Plus } from "lucide-react";

import AppLogo from "@/app/components/AppLogo";
import { useLanguage } from "@/app/context/LanguageContext";
import { CASH_SOURCE, accountName, getAccounts, getBalances } from "@/app/data/accounts";
import { addCustomReminder } from "@/app/data/customReminders";
import { getInvestments } from "@/app/data/investments";
import { getDebts } from "@/app/data/netWorth";
import { addTransaction } from "@/app/data/transactions";
import {
  DEFAULT_GOLD_22K,
  DEFAULT_SILVER,
  EMPTY_FORM,
  NISAB_GOLD_VORI,
  NISAB_SILVER_VORI,
  PRICES_DATE,
  VORI_GRAM,
  computeZakat,
  loadForm,
  num,
  saveForm,
  type Basis,
  type ZakatForm,
} from "@/app/data/zakat";
import { formatCurrency } from "@/app/utils/currency";
import { todayLocal } from "@/app/utils/date";

const TEXT = {
  en: {
    eyebrow: "For your Zakat",
    head1: "Know What You Owe, ",
    head2: "Calmly and Correctly",
    sub: "Add what you own, take off what you owe, and see your Zakat with every step shown. Your numbers stay on this phone.",
    cta: "Calculate Zakat",
    note: "Fill in what you own.\nWe do the maths.",
    mock: { cash: "Cash and bank", metal: "Gold and silver", biz: "Business and more", debt: "Debts due", pay: "Zakat to pay" },
    badges: { gold: "GOLD", cash: "CASH", biz: "BUSINESS" },
    chips: ["Stays on your phone", "Every step shown", "2.5% of net wealth"],
    fillApp: "Fill from my ShorolMoney data",
    fillNote: "Review every number. The app cannot know your gold, business stock or money you lent.",
    own: "What you own",
    owe: "What you owe",
    cash: "Cash in hand",
    bank: "Bank and mobile wallets",
    gold: "Gold",
    goldHint: "Weight in vori. 1 vori = 11.664 g",
    silver: "Silver",
    silverHint: "Weight in vori",
    business: "Business goods for sale",
    businessHint: "Stock you hold to sell, at today's price",
    invest: "Savings and investments",
    investHint: "Shares, FDR, DPS, savings certificates, funds",
    lent: "Money others owe you",
    lentHint: "Only what you expect to get back",
    other: "Anything else you own",
    debts: "Debts you must pay soon",
    debtsHint: "Loans, instalments and bills that are due now or within the year",
    karat: "Purity",
    vori: "vori",
    gram: "g",
    check: "Your Zakat",
    due: "Zakat due",
    notDue: "No Zakat due",
    notYear: "Not due yet",
    notYearBody: "Zakat is paid after you have held this wealth for one lunar year. It would be {a} then.",
    belowBody: "Your net wealth is {a} below the nisab, so no Zakat is due.",
    aboveBody: "Your net wealth is above the nisab. 2.5% of {a} is your Zakat.",
    emptyBody: "Add what you own to see your Zakat.",
    held: "Have you held this wealth for one full lunar year?",
    yes: "Yes",
    no: "Not yet",
    basis: "Nisab to use",
    silverBasis: "Silver",
    goldBasis: "Gold",
    basisHint: "Silver is the lower limit and is the common choice, because it helps more people receive Zakat.",
    working: "How it is worked out",
    wAssets: "Everything you own",
    wDebts: "Debts due",
    wNet: "Net wealth",
    wNisab: "Nisab ({a} vori of {b})",
    wRate: "2.5% of net wealth",
    silverName: "silver",
    goldName: "gold",
    pay: "Record my payment",
    payTitle: "Zakat paid",
    payFrom: "Paid from",
    payAmount: "Amount",
    payDone: "Saved in your expenses under Zakat.",
    save: "Save",
    cancel: "Cancel",
    remind: "Remind me in one lunar year",
    reminded: "Reminder added for your next Zakat check.",
    prices: "Gold and silver prices",
    pricesBody: "Sample market rates per vori from {a}. Prices change every day, so enter today's rate from bajus.info.",
    gold22: "Gold price, 22K per vori",
    silverPrice: "Silver price per vori",
    reset: "Use the sample rates again",
    trust: "Why you can trust this",
    points: [
      ["Standard figures", "Zakat is 2.5% of net wealth above the nisab, held for one lunar year. The nisab is 52.5 vori of silver (612.36 g) or 7.5 vori of gold (87.48 g)."],
      ["Nothing leaves your phone", "There is no account and no server. What you type is saved only on this phone."],
      ["You can check it", "Every number has its working shown. Change a price or a number and it updates at once."],
    ],
    disclaimer:
      "This is a guide, not a fatwa. Some cases are different, such as provident funds, rented property and jewellery you wear. If you are unsure, ask a scholar you trust. ShorolMoney is not connected to BAJUS or any religious body.",
  },
  bn: {
    eyebrow: "আপনার যাকাতের জন্য",
    head1: "কত যাকাত দেবেন জানুন, ",
    head2: "সহজে ও নির্ভুলভাবে",
    sub: "যা আছে যোগ করুন, যা দেনা আছে বাদ দিন, আর প্রতিটি ধাপসহ যাকাতের হিসাব দেখুন। আপনার সংখ্যা এই ফোনেই থাকে।",
    cta: "যাকাত হিসাব করুন",
    note: "যা আছে লিখুন।\nহিসাব আমরা করব।",
    mock: { cash: "নগদ ও ব্যাংক", metal: "সোনা ও রুপা", biz: "ব্যবসা ও অন্যান্য", debt: "দেনা", pay: "যাকাত দিতে হবে" },
    badges: { gold: "সোনা", cash: "নগদ", biz: "ব্যবসা" },
    chips: ["ফোনেই থাকে", "প্রতিটি ধাপ দেখা যায়", "নিট সম্পদের ২.৫%"],
    fillApp: "আমার ShorolMoney থেকে ভরে দিন",
    fillNote: "প্রতিটি সংখ্যা মিলিয়ে নিন। আপনার সোনা, ব্যবসার মাল বা ধার দেওয়া টাকা অ্যাপ জানে না।",
    own: "আপনার যা আছে",
    owe: "আপনার যা দেনা",
    cash: "হাতে নগদ",
    bank: "ব্যাংক ও মোবাইল ওয়ালেট",
    gold: "সোনা",
    goldHint: "ভরিতে ওজন। ১ ভরি = ১১.৬৬৪ গ্রাম",
    silver: "রুপা",
    silverHint: "ভরিতে ওজন",
    business: "বিক্রির জন্য ব্যবসার মাল",
    businessHint: "আজকের দামে বিক্রির জন্য রাখা মাল",
    invest: "সঞ্চয় ও বিনিয়োগ",
    investHint: "শেয়ার, এফডিআর, ডিপিএস, সঞ্চয়পত্র, ফান্ড",
    lent: "অন্যের কাছে পাওনা টাকা",
    lentHint: "শুধু যা ফেরত পাবেন আশা করেন",
    other: "অন্য যা কিছু আছে",
    debts: "শিগগির শোধ করতে হবে এমন দেনা",
    debtsHint: "ঋণ, কিস্তি ও বিল, যা এখন বা এক বছরের মধ্যে দিতে হবে",
    karat: "ক্যারেট",
    vori: "ভরি",
    gram: "গ্রাম",
    check: "আপনার যাকাত",
    due: "যাকাত দিতে হবে",
    notDue: "যাকাত লাগবে না",
    notYear: "এখনো সময় হয়নি",
    notYearBody: "এই সম্পদ এক চান্দ্র বছর থাকলে যাকাত দিতে হয়। তখন যাকাত হবে {a}।",
    belowBody: "আপনার নিট সম্পদ নিসাবের চেয়ে {a} কম, তাই যাকাত লাগবে না।",
    aboveBody: "আপনার নিট সম্পদ নিসাবের বেশি। {a}-এর ২.৫% আপনার যাকাত।",
    emptyBody: "যাকাত দেখতে যা আছে তা যোগ করুন।",
    held: "এই সম্পদ কি পুরো এক চান্দ্র বছর আপনার কাছে আছে?",
    yes: "হ্যাঁ",
    no: "এখনো না",
    basis: "কোন নিসাব ধরবেন",
    silverBasis: "রুপা",
    goldBasis: "সোনা",
    basisHint: "রুপার নিসাব কম, তাই এটাই বেশি ধরা হয়। এতে বেশি মানুষ যাকাত পান।",
    working: "হিসাব কীভাবে হলো",
    wAssets: "আপনার মোট সম্পদ",
    wDebts: "দেনা",
    wNet: "নিট সম্পদ",
    wNisab: "নিসাব ({a} ভরি {b})",
    wRate: "নিট সম্পদের ২.৫%",
    silverName: "রুপা",
    goldName: "সোনা",
    pay: "আমার যাকাত দেওয়া লিখে রাখুন",
    payTitle: "যাকাত দিলাম",
    payFrom: "যেখান থেকে দিলেন",
    payAmount: "পরিমাণ",
    payDone: "যাকাত নামে আপনার খরচে যোগ হয়েছে।",
    save: "সেভ করুন",
    cancel: "বাদ দিন",
    remind: "এক চান্দ্র বছর পরে মনে করিয়ে দিন",
    reminded: "পরের যাকাত দেখার জন্য রিমাইন্ডার যোগ হয়েছে।",
    prices: "সোনা ও রুপার দাম",
    pricesBody: "{a} তারিখের প্রতি ভরির নমুনা বাজারদর। দাম রোজ বদলায়, তাই bajus.info থেকে আজকের দাম লিখুন।",
    gold22: "সোনার দাম, ২২ ক্যারেট, ভরি",
    silverPrice: "রুপার দাম, ভরি",
    reset: "নমুনা দাম আবার বসান",
    trust: "কেন ভরসা করবেন",
    points: [
      ["প্রচলিত হিসাব", "নিসাবের বেশি নিট সম্পদ এক চান্দ্র বছর থাকলে তার ২.৫% যাকাত। নিসাব ৫২.৫ ভরি রুপা (৬১২.৩৬ গ্রাম) বা ৭.৫ ভরি সোনা (৮৭.৪৮ গ্রাম)।"],
      ["ফোনের বাইরে কিছু যায় না", "কোনো অ্যাকাউন্ট নেই, কোনো সার্ভার নেই। যা লিখবেন তা শুধু এই ফোনে থাকে।"],
      ["নিজে মিলিয়ে নিন", "প্রতিটি সংখ্যার হিসাব দেখানো আছে। দাম বা সংখ্যা বদলালে সঙ্গে সঙ্গে নতুন হিসাব হয়।"],
    ],
    disclaimer:
      "এটি একটি গাইড, ফতোয়া নয়। কিছু ক্ষেত্র আলাদা, যেমন প্রভিডেন্ট ফান্ড, ভাড়ার সম্পত্তি, ব্যবহারের গয়না। নিশ্চিত না হলে বিশ্বস্ত আলেমকে জিজ্ঞেস করুন। ShorolMoney বাজুস বা কোনো ধর্মীয় প্রতিষ্ঠানের সঙ্গে যুক্ত নয়।",
  },
} as const;

type Text = (typeof TEXT)["en"] | (typeof TEXT)["bn"];

const CARD = "rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4";
const ACCENT = "color-mix(in srgb, var(--gold) 62%, #C2410C)";
const PAPER = "color-mix(in srgb, var(--gold-soft) 48%, var(--card))";

function tint(color: string) {
  return `color-mix(in srgb, ${color} 16%, var(--card))`;
}

/* ---------- small building blocks (outside the page so they keep state) ---------- */

function Field({
  emoji,
  label,
  hint,
  value,
  onChange,
  unit,
  children,
}: {
  emoji: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
  children?: ReactNode;
}) {
  return (
    <div className="py-3">
      <label className="flex items-center gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg"
          style={{ background: tint("var(--gold)") }}
        >
          {emoji}
        </span>

        <span className="min-w-0 flex-1">
          <b className="block text-sm font-semibold">{label}</b>
          {hint && <span className="block text-xs text-[var(--muted)]">{hint}</span>}
        </span>

        <span className="flex w-32 shrink-0 items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 focus-within:border-[var(--primary)]">
          <input
            inputMode="decimal"
            value={value}
            placeholder="0"
            onChange={(event) => onChange(event.target.value.replace(/[^0-9.]/g, ""))}
            className="w-full min-w-0 bg-transparent text-right text-sm font-semibold outline-none [font-variant-numeric:tabular-nums]"
          />
          {unit && <span className="text-xs text-[var(--muted)]">{unit}</span>}
        </span>
      </label>

      {children}
    </div>
  );
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: [T, string][];
}) {
  return (
    <div className="flex gap-1 rounded-full bg-[var(--background)] p-1">
      {options.map(([key, label]) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className={`flex-1 rounded-full px-3 py-2 text-sm font-semibold ${
            value === key ? "bg-[var(--primary)] text-white" : "text-[var(--muted)]"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Badge({
  emoji,
  label,
  className,
}: {
  emoji: string;
  label: string;
  className: string;
}) {
  return (
    <div className={`absolute z-10 flex flex-col items-center ${className}`} aria-hidden>
      <span
        className="flex h-16 w-16 items-center justify-center rounded-full border-[3px] text-3xl shadow-md"
        style={{ background: tint("var(--gold)"), borderColor: "var(--card)" }}
      >
        {emoji}
      </span>
      <span
        className="-mt-2 rounded-full bg-[var(--card)] px-2.5 py-0.5 text-[9px] font-bold shadow"
        style={{ color: ACCENT, outline: `1px solid color-mix(in srgb, ${ACCENT} 45%, transparent)` }}
      >
        {label}
      </span>
    </div>
  );
}

function Skeleton({ w }: { w: string }) {
  return <span className="block h-1.5 rounded-full bg-[var(--border)]" style={{ width: w }} />;
}

function MockRow({ emoji, label, value, minus }: { emoji: string; label: string; value: number; minus?: boolean }) {
  return (
    <li className="flex items-center gap-2 py-2">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm" style={{ background: tint("var(--primary)") }}>
        {emoji}
      </span>
      <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-[var(--muted)]">{label}</span>
      <b className="shrink-0 text-xs [font-variant-numeric:tabular-nums]">
        {value > 0 ? `${minus ? "-" : ""}${formatCurrency(value)}` : "-"}
      </b>
    </li>
  );
}

function WorkRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-3 py-2 text-sm ${strong ? "font-bold" : ""}`}>
      <span className={strong ? "" : "opacity-70"}>{label}</span>
      <span className="[font-variant-numeric:tabular-nums]">{value}</span>
    </div>
  );
}

/* ---------- the hero in the "show the product" style ---------- */

function Hero({
  x,
  form,
  result,
  bn,
}: {
  x: Text;
  form: ZakatForm;
  result: ReturnType<typeof computeZakat>;
  bn: boolean;
}) {
  const cashBank = num(form.cash) + num(form.bank);
  const metals = result.goldValue + result.silverValue;
  const more = num(form.business) + num(form.investments) + num(form.lent) + num(form.other);

  return (
    <section className="mx-auto w-full max-w-xl overflow-hidden rounded-[28px] px-4 pb-7 pt-6" style={{ background: PAPER }}>
      {/* the stage: a small live app window with things floating around it */}
      <div className="relative mb-12 mt-2">
        <div className="mr-7 overflow-hidden rounded-2xl bg-[var(--card)] shadow-[0_18px_40px_-18px_rgba(11,42,63,0.45)]">
          <div className="flex items-center gap-2 bg-[var(--forest)] px-3 py-2">
            <AppLogo size={20} />
            <span className="h-1.5 w-10 rounded-full bg-white/35" />
            <span className="h-1.5 w-8 rounded-full bg-white/25" />
            <span className="h-1.5 w-12 rounded-full bg-white/25" />
            <span className="ml-auto h-3 w-3 rounded-full bg-white/35" />
          </div>

          <div className="flex items-center justify-between px-4 pb-2 pt-3">
            <b className="text-lg font-semibold">{bn ? "আমার যাকাত" : "My Zakat"}</b>
            <span className="rounded-md bg-[var(--primary)] px-2 py-1 text-[10px] font-bold text-white">2.5%</span>
          </div>

          <div className="flex gap-3 border-t border-[var(--border)] bg-[var(--background)] p-3">
            <div className="w-14 shrink-0 space-y-3 pt-2">
              <Skeleton w="100%" />
              <Skeleton w="70%" />
              <Skeleton w="85%" />
            </div>

            <div className="min-w-0 flex-1 rounded-xl bg-[var(--card)] px-3 py-1">
              <ul className="divide-y divide-[var(--border)]">
                <MockRow emoji="💵" label={x.mock.cash} value={cashBank} />
                <MockRow emoji="🪙" label={x.mock.metal} value={metals} />
                <MockRow emoji="🏪" label={x.mock.biz} value={more} />
                <MockRow emoji="🧾" label={x.mock.debt} value={result.debts} minus />
              </ul>
              <div className="flex items-center justify-between border-t border-[var(--border)] py-2.5">
                <span className="text-[11px] font-bold">{x.mock.pay}</span>
                <b className="text-sm [font-variant-numeric:tabular-nums]" style={{ color: ACCENT }}>
                  {formatCurrency(result.due)}
                </b>
              </div>
            </div>
          </div>
        </div>

        <Badge emoji="🪙" label={x.badges.gold} className="-left-2 top-[118px]" />
        <Badge emoji="🏪" label={x.badges.biz} className="-left-1 -bottom-9" />

        {/* round badge at the corner, where the dashed line ends */}
        <span
          aria-hidden
          className="absolute -top-3 right-0 z-10 flex h-14 w-14 items-center justify-center rounded-full text-2xl text-white shadow-lg"
          style={{ background: ACCENT }}
        >
          🌙
        </span>

        {/* dashed line from the button up to the corner badge */}
        <svg
          aria-hidden
          viewBox="0 0 70 300"
          className="pointer-events-none absolute -bottom-4 right-0 z-[5] h-[300px] w-[70px]"
          fill="none"
        >
          <path
            d="M4 288 C 44 288, 56 258, 44 226 S 14 176, 38 134 S 60 80, 36 46"
            stroke={ACCENT}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="5 7"
          />
          <path d="M30 160 h12 M36 154 v12" stroke={ACCENT} strokeWidth="2.6" strokeLinecap="round" />
        </svg>

        <a
          href="#calc"
          className="absolute -bottom-6 right-12 z-10 flex items-center gap-2 rounded-full bg-[var(--card)] px-5 py-3 text-sm font-bold shadow-[0_10px_24px_-8px_rgba(11,42,63,0.5)] active:scale-95"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full text-white" style={{ background: ACCENT }}>
            <Plus size={14} strokeWidth={3} />
          </span>
          {x.cta}
        </a>
      </div>

      {/* handwritten note */}
      <div className="relative mb-6 flex items-start justify-end gap-2 pr-6">
        <p
          className="whitespace-pre-line text-right text-[26px] leading-[1.05] [font-family:var(--font-hand),var(--font-hind),cursive] [transform:rotate(-3deg)]"
          style={{ color: ACCENT }}
        >
          {x.note}
        </p>
        <svg aria-hidden viewBox="0 0 40 40" className="mt-1 h-9 w-9 shrink-0" fill="none" stroke={ACCENT} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 34 C 6 18, 18 10, 32 8" />
          <path d="M24 3 L33 8 L26 15" />
        </svg>
      </div>

      {/* words */}
      <p className={`text-xs font-medium ${bn ? "" : "tracking-[0.18em]"}`} style={{ color: ACCENT }}>
        {bn ? x.eyebrow : x.eyebrow.toUpperCase()}
      </p>

      <h1 className="mt-2 text-[34px] leading-[1.1] text-[var(--primary-dark)] [font-family:var(--font-anthropic-serif)] [text-wrap:balance]">
        {x.head1}
        <em>{x.head2}</em>
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{x.sub}</p>

      <ul className="mt-4 flex flex-wrap gap-2">
        {x.chips.map((chip, i) => (
          <li key={chip} className="flex items-center gap-1.5 rounded-full bg-[var(--card)] px-3 py-1.5 text-xs font-semibold">
            {i === 0 ? <Lock size={12} className="text-[var(--primary)]" /> : <Check size={12} className="text-[var(--primary)]" />}
            {chip}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- page ---------- */

export default function ZakatPage() {
  const { language } = useLanguage();
  const bn = language === "bn";
  const x: Text = TEXT[bn ? "bn" : "en"];

  const [form, setForm] = useState<ZakatForm>(EMPTY_FORM);
  const [ready, setReady] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payAmount, setPayAmount] = useState("");
  const [payFrom, setPayFrom] = useState(CASH_SOURCE);
  const [message, setMessage] = useState("");
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    const load = () => {
      setForm(loadForm());
      setReady(true);
    };

    load();
  }, []);

  useEffect(() => {
    if (ready) saveForm(form);
  }, [form, ready]);

  const set = <K extends keyof ZakatForm>(key: K, value: ZakatForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const result = useMemo(() => computeZakat(form), [form]);
  const accounts = useMemo(() => (ready ? getAccounts() : []), [ready]);

  const empty = result.assets === 0;
  const status = empty ? "empty" : !result.above ? "below" : !form.heldYear ? "wait" : "due";

  const fillFromApp = () => {
    const balances = getBalances();
    let cash = 0;
    let bank = 0;

    getAccounts().forEach((account) => {
      const amount = Math.max(balances[account.id] ?? 0, 0);

      if (account.source === CASH_SOURCE) cash += amount;
      else bank += amount;
    });

    // Property and retirement funds are left out. Ask a scholar about those.
    const invested = getInvestments()
      .filter((item) => item.type !== "Real Estate" && item.type !== "Retirement")
      .reduce((sum, item) => sum + Math.max(item.currentValue, 0), 0);

    // Only what is due soon is taken off, not the whole loan.
    const dueSoon = getDebts().reduce((sum, debt) => sum + Math.max(debt.minPay ?? 0, 0), 0);

    setForm((current) => ({
      ...current,
      cash: cash ? String(Math.round(cash)) : current.cash,
      bank: bank ? String(Math.round(bank)) : current.bank,
      investments: invested ? String(Math.round(invested)) : current.investments,
      debts: dueSoon ? String(Math.round(dueSoon)) : current.debts,
    }));
    setFilled(true);
  };

  const openPay = () => {
    setPayAmount(String(result.amount || ""));
    setPaying(true);
    setMessage("");
  };

  const savePayment = () => {
    const amount = num(payAmount);

    if (amount <= 0) return;

    addTransaction({
      id: Date.now(),
      type: "Expense",
      source: payFrom,
      category: "🤲 Zakat",
      amount,
      date: todayLocal(),
      note: "Zakat",
      autoRepeat: false,
      reminder: false,
    });

    setPaying(false);
    setMessage(x.payDone);
  };

  const addYearReminder = () => {
    const date = new Date();

    date.setDate(date.getDate() + 354); // a lunar year

    addCustomReminder({
      title: bn ? "যাকাত হিসাব দেখুন" : "Check your Zakat",
      date: todayLocal(date),
      repeat: "once",
    });

    setMessage(x.reminded);
  };

  const basisName = form.basis === "gold" ? x.goldName : x.silverName;
  const basisVori = form.basis === "gold" ? NISAB_GOLD_VORI : NISAB_SILVER_VORI;

  const headline =
    status === "due"
      ? formatCurrency(result.due)
      : status === "wait"
        ? formatCurrency(result.amount)
        : formatCurrency(0);

  const body =
    status === "empty"
      ? x.emptyBody
      : status === "below"
        ? x.belowBody.replace("{a}", formatCurrency(result.gapToNisab))
        : status === "wait"
          ? x.notYearBody.replace("{a}", formatCurrency(result.amount))
          : x.aboveBody.replace("{a}", formatCurrency(result.net));

  return (
    <div className="space-y-5 pb-28">
      <Hero x={x} form={form} result={result} bn={bn} />

      <div id="calc" className="mx-auto w-full max-w-xl scroll-mt-4 space-y-4">
        {/* live result stays in view while typing */}
        <div className="sticky top-2 z-20 flex items-center justify-between rounded-full bg-[var(--forest)] px-5 py-2.5 text-[var(--on-forest)] shadow-lg">
          <span className="text-xs opacity-80">{status === "wait" ? x.notYear : x.due}</span>
          <b className="text-base [font-variant-numeric:tabular-nums]">{headline}</b>
        </div>

        <section className={CARD}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-base font-bold">{x.own}</h2>
          </div>

          <button
            type="button"
            onClick={fillFromApp}
            className="mt-3 w-full rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold active:scale-[0.99]"
          >
            {filled ? "✓ " : ""}
            {x.fillApp}
          </button>
          <p className="mt-2 text-xs text-[var(--muted)]">{x.fillNote}</p>

          <div className="mt-2 divide-y divide-[var(--border)]">
            <Field emoji="💵" label={x.cash} value={form.cash} onChange={(v) => set("cash", v)} />
            <Field emoji="🏦" label={x.bank} value={form.bank} onChange={(v) => set("bank", v)} />

            <Field
              emoji="🪙"
              label={x.gold}
              hint={x.goldHint}
              value={form.goldVori}
              onChange={(v) => set("goldVori", v)}
              unit={x.vori}
            >
              <div className="mt-2 flex items-center gap-2 pl-[52px]">
                <span className="text-xs text-[var(--muted)]">{x.karat}</span>
                <Segmented
                  value={form.goldKarat}
                  onChange={(v) => set("goldKarat", v)}
                  options={[["24", "24K"], ["22", "22K"], ["21", "21K"], ["18", "18K"]]}
                />
              </div>
              {num(form.goldVori) > 0 && (
                <p className="mt-1 pl-[52px] text-xs text-[var(--muted)]">
                  {(num(form.goldVori) * VORI_GRAM).toFixed(1)} {x.gram} · {formatCurrency(result.goldValue)}
                </p>
              )}
            </Field>

            <Field
              emoji="🥈"
              label={x.silver}
              hint={x.silverHint}
              value={form.silverVori}
              onChange={(v) => set("silverVori", v)}
              unit={x.vori}
            />
            <Field emoji="🏪" label={x.business} hint={x.businessHint} value={form.business} onChange={(v) => set("business", v)} />
            <Field emoji="📈" label={x.invest} hint={x.investHint} value={form.investments} onChange={(v) => set("investments", v)} />
            <Field emoji="🤝" label={x.lent} hint={x.lentHint} value={form.lent} onChange={(v) => set("lent", v)} />
            <Field emoji="📦" label={x.other} value={form.other} onChange={(v) => set("other", v)} />
          </div>
        </section>

        <section className={CARD}>
          <h2 className="text-base font-bold">{x.owe}</h2>
          <Field emoji="🧾" label={x.debts} hint={x.debtsHint} value={form.debts} onChange={(v) => set("debts", v)} />
        </section>

        <section className={`${CARD} space-y-3`}>
          <div>
            <h2 className="mb-2 text-sm font-bold">{x.basis}</h2>
            <Segmented<Basis>
              value={form.basis}
              onChange={(v) => set("basis", v)}
              options={[
                ["silver", `${x.silverBasis} · ${formatCurrency(result.nisabSilver)}`],
                ["gold", `${x.goldBasis} · ${formatCurrency(result.nisabGold)}`],
              ]}
            />
            <p className="mt-2 text-xs text-[var(--muted)]">{x.basisHint}</p>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-bold">{x.held}</h2>
            <Segmented<"yes" | "no">
              value={form.heldYear ? "yes" : "no"}
              onChange={(v) => set("heldYear", v === "yes")}
              options={[["yes", x.yes], ["no", x.no]]}
            />
          </div>
        </section>

        {/* the answer */}
        <section className="rounded-3xl bg-[var(--forest)] p-5 text-[var(--on-forest)]">
          <p className="text-sm opacity-80">{x.check}</p>
          <p className="mt-1 text-4xl font-bold [font-variant-numeric:tabular-nums]">{headline}</p>
          <p className="mt-1 text-sm font-semibold" style={{ color: "var(--gold)" }}>
            {status === "due" ? x.due : status === "wait" ? x.notYear : status === "below" ? x.notDue : ""}
          </p>
          <p className="mt-1 text-sm opacity-85">{body}</p>

          {!empty && (
            <div className="mt-4 rounded-2xl bg-white/10 px-4 py-2 divide-y divide-white/10">
              <p className="py-2 text-xs font-semibold opacity-80">{x.working}</p>
              <WorkRow label={x.wAssets} value={formatCurrency(result.assets)} />
              <WorkRow label={x.wDebts} value={`-${formatCurrency(result.debts)}`} />
              <WorkRow label={x.wNet} value={formatCurrency(result.net)} strong />
              <WorkRow
                label={x.wNisab.replace("{a}", String(basisVori)).replace("{b}", basisName)}
                value={formatCurrency(result.nisab)}
              />
              <WorkRow label={x.wRate} value={formatCurrency(result.amount)} strong />
            </div>
          )}

          {result.amount > 0 && (
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={openPay}
                className="w-full rounded-full bg-[var(--gold)] py-3 text-sm font-bold text-[#0B2A3F] active:scale-[0.99]"
              >
                {x.pay}
              </button>
              <button
                type="button"
                onClick={addYearReminder}
                className="w-full rounded-full border border-white/25 py-3 text-sm font-semibold active:scale-[0.99]"
              >
                {x.remind}
              </button>
            </div>
          )}

          {message && <p className="mt-3 text-sm font-semibold" style={{ color: "var(--gold)" }}>{message}</p>}
        </section>

        {paying && (
          <section className={CARD}>
            <h2 className="text-base font-bold">{x.payTitle}</h2>

            <label className="mt-3 block text-xs font-semibold text-[var(--muted)]">{x.payAmount}</label>
            <input
              inputMode="decimal"
              value={payAmount}
              onChange={(event) => setPayAmount(event.target.value.replace(/[^0-9.]/g, ""))}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm font-semibold outline-none focus:border-[var(--primary)]"
            />

            <label className="mt-3 block text-xs font-semibold text-[var(--muted)]">{x.payFrom}</label>
            <select
              value={payFrom}
              onChange={(event) => setPayFrom(event.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none"
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.source}>
                  {account.emoji} {accountName(account, bn ? "bn" : "en")}
                </option>
              ))}
            </select>

            <div className="mt-4 flex gap-2">
              <button type="button" onClick={savePayment} className="flex-1 rounded-full bg-[var(--primary)] py-3 text-sm font-bold text-white">
                {x.save}
              </button>
              <button type="button" onClick={() => setPaying(false)} className="flex-1 rounded-full border border-[var(--border)] py-3 text-sm font-semibold">
                {x.cancel}
              </button>
            </div>
          </section>
        )}

        <details className={`${CARD} group`}>
          <summary className="flex cursor-pointer list-none items-center justify-between text-base font-bold">
            {x.prices}
            <ChevronDown size={18} className="text-[var(--muted)] transition-transform group-open:rotate-180" />
          </summary>

          <p className="mt-2 text-xs text-[var(--muted)]">{x.pricesBody.replace("{a}", PRICES_DATE)}</p>

          <div className="divide-y divide-[var(--border)]">
            <Field emoji="🪙" label={x.gold22} value={form.gold22Price} onChange={(v) => set("gold22Price", v)} />
            <Field emoji="🥈" label={x.silverPrice} value={form.silverPrice} onChange={(v) => set("silverPrice", v)} />
          </div>

          <button
            type="button"
            onClick={() => setForm((c) => ({ ...c, gold22Price: String(DEFAULT_GOLD_22K), silverPrice: String(DEFAULT_SILVER) }))}
            className="mt-2 text-xs font-semibold text-[var(--primary)]"
          >
            {x.reset}
          </button>
        </details>

        <section className={CARD}>
          <h2 className="text-base font-bold">{x.trust}</h2>

          <ul className="mt-3 space-y-3">
            {x.points.map(([title, text]) => (
              <li key={title} className="flex gap-3">
                <span
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white"
                  style={{ background: "var(--primary)" }}
                >
                  <Check size={14} strokeWidth={3} />
                </span>
                <span className="min-w-0 text-sm">
                  <b className="block">{title}</b>
                  <span className="text-[var(--muted)]">{text}</span>
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-4 rounded-2xl bg-[var(--background)] p-3 text-xs leading-relaxed text-[var(--muted)]">{x.disclaimer}</p>
        </section>
      </div>
    </div>
  );
}
