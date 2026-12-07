"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Check, ChevronDown, ListChecks, Plus, SlidersHorizontal, Wallet } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { requestNotificationPermission } from "@/app/services/browserNotification";
import { formatCurrency } from "@/app/utils/currency";
import TrackTimeline from "@/app/components/debt/TrackTimeline";
import {
  Employee,
  RiceField,
  Shopkeeper,
  stageOf,
} from "@/app/components/debt/DebtArt";
import {
  addDebt,
  deleteDebt,
  getDebts,
  updateDebt,
  type Debt,
} from "@/app/data/netWorth";
import {
  allocation,
  daysToDue,
  getDebtPlan,
  paidInMonth,
  schedule,
  payDebt,
  saveDebtPlan,
  simulate,
  storyNumbers,
  syncReminders,
  type DebtPlanState,
  type Strategy,
} from "@/app/data/debtPlan";

/* ---------- words ---------- */

const TEXT = {
  en: {
    title: "Debt Planner",
    sub: "One debt at a time, until you are free",
    left: "left to pay",
    paidPct: "{p}% paid",
    freeBy: "Free by {d}",
    needPay: "Tell us what you can pay each month to see your free date.",
    stages: [
      "Every field starts with a seed. Today you begin.",
      "Green shoots! Keep going.",
      "Halfway grown. You are doing it.",
      "Almost harvest time.",
      "Harvest day. You are debt free!",
    ],
    empty: "No debts here yet. Add one and your field begins to grow.",
    yourDebts: "Your debts",
    addDebt: "Add a debt",
    focus: "Pay this first",
    edit: "Edit",
    paidBtn: "I paid {a}",
    otherAmt: "Other amount",
    amountLabel: "Amount paid",
    savePay: "Save payment",
    cleared: "Cleared",
    dueToday: "Due today",
    dueIn: "Due in {n} days",
    lastPaid: "Last paid {d}: {a}",
    flash: "Done. {a} off, {left} to go.",
    flashClear: "{name} is paid off!",
    newTitle: "Add a debt",
    editTitle: "Edit debt",
    who: "Who do you owe?",
    name: "Name",
    howMuch: "How much is left to pay?",
    more: "More details (optional)",
    moreHint: "Not sure? Skip these. You can add them later.",
    rate: "Interest (% a year). Friends and shops are often 0",
    min: "The least you must pay each month",
    dueDay: "Due day (1-31)",
    save: "Save",
    remove: "Remove this debt",
    removeSure: "Tap again to remove",
    kinds: [
      ["🏦", "Bank loan"],
      ["🤝", "Friend or family"],
      ["🏪", "Shop (baki)"],
      ["📱", "Mobile or EMI"],
      ["💳", "Credit card"],
      ["🧾", "Other"],
    ],
    planTitle: "Your plan",
    extraLabel: "Extra you can pay each month",
    payLabel: "What you can pay each month",
    another: "Another amount",
    which: "Which debt first?",
    avalanche: "Highest interest first",
    avalancheHint: "Costs you the least",
    snowball: "Smallest debt first",
    snowballHint: "Quick wins keep you going",
    saves: "The extra saves you {saved} and {months} months.",
    never: "At this payment the debt never ends. Pay a little more each month.",
    interest: "Interest you will pay",
    order: "Order you will be free",
    inMonths: "month {n}",
    remind: "Remind me every month",
    remindOn: "Reminders are on.",
    remindNeed: "Add a due day to a debt first.",
    yes: "Yes",
    tabs: ["Debts", "Plan", "Track"],
    intro: [
      "Add everything you owe. Just a name and an amount to begin.",
      "Drag to see how much sooner you can be free.",
      "Pay and watch your field grow.",
    ],
    next: "Next: {t}",
    addFirst: "Add your first debt to continue",
    bestSave: "Saves the most money",
    bestWin: "Quick wins keep you going",
    freeLine: "Free by {d}",
    intLine: "Interest {i}",
    oneDebt: "You have one debt, so there is no order to choose. Just decide how much you can pay each month.",
    thisMonth: "Pay this month",
    total: "Total this month",
    ratePill: "{r}% a year",
    minPill: "Min {a} a month",
    duePill: "Due on day {n}",
    nothingYet: "Nothing to pay yet.",
    paidSoFar: "{a} already paid",
    leftShort: "{a} left",
    dayOne: "Day one. Your field starts here.",
    freeHeading: "You will be free by",
    plusMore: "{a} more each month",
    guessRate: "We guessed {r}% interest a year. Change it under more details.",
    guessNone: "We guessed no interest. Change it under more details.",
  },
  bn: {
    title: "ঋণ পরিকল্পনা",
    sub: "একবারে একটি ঋণ, মুক্ত হওয়া পর্যন্ত",
    left: "শোধ বাকি",
    paidPct: "{p}% শোধ হয়েছে",
    freeBy: "মুক্তি: {d}",
    needPay: "প্রতি মাসে কত দিতে পারবেন তা লিখুন, মুক্তির মাস দেখতে পাবেন।",
    stages: [
      "প্রতিটি ফসল একটি বীজ থেকে শুরু হয়। আজ আপনার শুরু।",
      "সবুজ চারা উঠেছে! চালিয়ে যান।",
      "অর্ধেক পথ পার। দারুণ চলছে।",
      "ফসল তোলার সময় প্রায় হয়ে এল।",
      "ফসল তোলার দিন। আপনি ঋণমুক্ত!",
    ],
    empty: "এখনো কোনো ঋণ নেই। একটি যোগ করুন, আপনার মাঠ বাড়তে শুরু করবে।",
    yourDebts: "আপনার ঋণ",
    addDebt: "ঋণ যোগ করুন",
    focus: "আগে এটি শোধ করুন",
    edit: "বদলান",
    paidBtn: "{a} দিলাম",
    otherAmt: "অন্য অংক",
    amountLabel: "কত দিয়েছেন",
    savePay: "পেমেন্ট লিখুন",
    cleared: "শোধ হয়েছে",
    dueToday: "আজ দেওয়ার দিন",
    dueIn: "{n} দিন পরে দেওয়ার দিন",
    lastPaid: "শেষ দিয়েছেন {d}: {a}",
    flash: "হয়ে গেছে। {a} কমল, বাকি {left}।",
    flashClear: "{name} শোধ হয়ে গেছে!",
    newTitle: "ঋণ যোগ করুন",
    editTitle: "ঋণ বদলান",
    who: "কার কাছে ঋণ?",
    name: "নাম",
    howMuch: "কত টাকা শোধ বাকি?",
    more: "আরও তথ্য (ইচ্ছা হলে)",
    moreHint: "নিশ্চিত না হলে বাদ দিন। পরে দিতে পারবেন।",
    rate: "বছরে সুদ (%)। বন্ধু বা দোকানের বাকিতে প্রায়ই ০",
    min: "মাসে অন্তত কত দিতেই হবে",
    dueDay: "মাসের কত তারিখে (১-৩১)",
    save: "সংরক্ষণ",
    remove: "এই ঋণ মুছুন",
    removeSure: "মুছতে আবার চাপ দিন",
    kinds: [
      ["🏦", "ব্যাংক ঋণ"],
      ["🤝", "বন্ধু বা পরিবার"],
      ["🏪", "দোকানের বাকি"],
      ["📱", "মোবাইল বা কিস্তি"],
      ["💳", "ক্রেডিট কার্ড"],
      ["🧾", "অন্য"],
    ],
    planTitle: "আপনার পরিকল্পনা",
    extraLabel: "প্রতি মাসে বাড়তি কত দিতে পারবেন",
    payLabel: "প্রতি মাসে কত দিতে পারবেন",
    another: "অন্য অংক",
    which: "কোন ঋণ আগে?",
    avalanche: "সবচেয়ে বেশি সুদ আগে",
    avalancheHint: "সবচেয়ে কম খরচ হয়",
    snowball: "সবচেয়ে ছোট ঋণ আগে",
    snowballHint: "দ্রুত জয় চালিয়ে যেতে সাহস দেয়",
    saves: "বাড়তি টাকায় {saved} আর {months} মাস বাঁচবে।",
    never: "এই অংকে ঋণ কখনো শেষ হবে না। মাসে একটু বেশি দিন।",
    interest: "মোট সুদ দিতে হবে",
    order: "যে ক্রমে মুক্ত হবেন",
    inMonths: "{n} মাসে",
    remind: "প্রতি মাসে মনে করিয়ে দিন",
    remindOn: "রিমাইন্ডার চালু হয়েছে।",
    remindNeed: "আগে কোনো ঋণে মাসের তারিখ দিন।",
    yes: "হ্যাঁ",
    tabs: ["ঋণ", "পরিকল্পনা", "হিসাব"],
    intro: [
      "যা ঋণ আছে সব যোগ করুন। শুরুতে শুধু নাম আর অংক লাগবে।",
      "টেনে দেখুন কত আগে মুক্ত হতে পারেন।",
      "শোধ করুন আর মাঠ বাড়তে দেখুন।",
    ],
    next: "পরের ধাপ: {t}",
    addFirst: "এগোতে প্রথম ঋণটি যোগ করুন",
    bestSave: "সবচেয়ে বেশি টাকা বাঁচে",
    bestWin: "দ্রুত জয় চালিয়ে যেতে সাহস দেয়",
    freeLine: "মুক্তি: {d}",
    intLine: "সুদ {i}",
    oneDebt: "আপনার একটিই ঋণ, তাই ক্রম বাছার কিছু নেই। শুধু ঠিক করুন মাসে কত দিতে পারবেন।",
    thisMonth: "এই মাসে দিতে হবে",
    total: "এই মাসে মোট",
    ratePill: "বছরে {r}%",
    minPill: "মাসে কমপক্ষে {a}",
    duePill: "{n} তারিখে দিতে হয়",
    nothingYet: "এখনো কিছু দেওয়ার নেই।",
    paidSoFar: "{a} শোধ হয়েছে",
    leftShort: "বাকি {a}",
    dayOne: "প্রথম দিন। আপনার মাঠ এখান থেকে শুরু।",
    freeHeading: "আপনি মুক্ত হবেন",
    plusMore: "প্রতি মাসে আরও {a}",
    guessRate: "আমরা বছরে {r}% সুদ ধরেছি। বদলাতে চাইলে আরও তথ্যে দিন।",
    guessNone: "আমরা সুদ নেই ধরেছি। বদলাতে চাইলে আরও তথ্যে দিন।",
  },
} as const;

const fill = (text: string, vars: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? "");

const toNum = (value: string) => {
  const n = Number(value);

  return Number.isFinite(n) && n > 0 ? n : 0;
};

const digits = (value: string) => value.replace(/[^0-9.]/g, "");

const TEXT_LATE = { en: "Past due", bn: "মেয়াদ পেরিয়েছে" } as const;

const daysUntil = (day: number) => daysToDue(day);

const TAB_ICONS = [Wallet, CalendarDays, ListChecks];

const NEW = {
  en: {
    tabs: ["This month", "Schedule", "Debts"],
    toPay: "To pay this month",
    allPaid: "All paid for this month. Well done!",
    paid: "Paid",
    tapPaid: "Tap the circle when you pay",
    planLine: "Plan: {a} extra a month",
    planNone: "Plan: minimums only",
    noRows: "Add a monthly payment in your plan to see what to pay.",
    freeBy: "Free by",
    owed: "left",
  },
  bn: {
    tabs: ["এই মাস", "সূচি", "ঋণ"],
    toPay: "এই মাসে দেয়",
    allPaid: "এই মাসের সব শোধ। সাবাশ!",
    paid: "শোধ",
    tapPaid: "দিলে গোল চিহ্নে চাপুন",
    planLine: "পরিকল্পনা: মাসে বাড়তি {a}",
    planNone: "পরিকল্পনা: শুধু নূন্যতম",
    noRows: "কী দিতে হবে দেখতে পরিকল্পনায় মাসিক অংক দিন।",
    freeBy: "মুক্ত হবেন",
    owed: "বাকি",
  },
} as const;

/* A sensible guess so most people only type a name and an amount. */
const DEFAULT_RATE: Record<string, number> = {
  "🏦": 12,
  "🤝": 0,
  "🏪": 0,
  "📱": 0,
  "💳": 24,
  "🧾": 0,
};

/* ---------- add / edit sheet ---------- */

function DebtSheet({
  debt,
  onClose,
  language,
}: {
  debt?: Debt;
  onClose: () => void;
  language: "en" | "bn";
}) {
  const L = TEXT[language];

  const [emoji, setEmoji] = useState(debt?.emoji ?? "");
  const [name, setName] = useState(debt?.name ?? "");
  const [amount, setAmount] = useState(debt ? String(debt.amount || "") : "");
  const [rate, setRate] = useState(debt?.rate ? String(debt.rate) : "");
  const [minPay, setMinPay] = useState(debt?.minPay ? String(debt.minPay) : "");
  const [dueDay, setDueDay] = useState(debt?.dueDay ? String(debt.dueDay) : "");
  const [more, setMore] = useState(Boolean(debt?.rate || debt?.minPay || debt?.dueDay));
  const [sure, setSure] = useState(false);
  const [rateTouched, setRateTouched] = useState(Boolean(debt));

  const ready = name.trim().length > 0 && toNum(amount) > 0;

  const save = () => {
    if (!ready) return;

    const day = Math.min(Math.round(toNum(dueDay)), 31) || undefined;

    if (debt) {
      updateDebt(debt.id, {
        name: name.trim(),
        emoji: emoji || debt.emoji,
        amount: toNum(amount),
        rate: toNum(rate),
        minPay: toNum(minPay),
        dueDay: day,
      });
    } else {
      addDebt({
        name: name.trim(),
        emoji: emoji || "🧾",
        amount: toNum(amount),
        rate: toNum(rate),
        minPay: toNum(minPay),
        dueDay: day,
      });
    }

    onClose();
  };

  const box =
    "w-full rounded-xl border-2 border-[var(--ink)]/15 bg-white/80 px-3 py-2.5 text-base font-semibold outline-none focus:border-[var(--pen)]";

  return (
    <div className="fixed inset-0 z-[90]">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />

      <div className="absolute inset-x-0 bottom-0 mx-auto max-h-[92dvh] max-w-md space-y-4 overflow-y-auto rounded-t-3xl bg-[var(--paper)] p-5 pb-8 text-[var(--ink)]">
        <h2 className="font-hand text-3xl text-[var(--pen)]">
          {debt ? L.editTitle : L.newTitle}
        </h2>

        <div>
          <p className="mb-2 text-sm font-semibold">{L.who}</p>

          <div className="flex flex-wrap gap-2">
            {L.kinds.map(([icon, label]) => (
              <button
                key={label}
                type="button"
                aria-pressed={emoji === icon}
                onClick={() => {
                  setEmoji(icon);
                  if (!rateTouched) {
                    const guess = DEFAULT_RATE[icon] ?? 0;

                    setRate(guess ? String(guess) : "");
                  }
                  if (!name.trim() || L.kinds.some(([, k]) => k === name)) setName(label);
                }}
                className={`rounded-full border-2 px-3 py-1.5 text-sm font-semibold ${
                  emoji === icon
                    ? "border-[var(--pen)] bg-[var(--pen)] text-white"
                    : "border-[var(--ink)]/15 bg-white/70"
                }`}
              >
                {icon} {label}
              </button>
            ))}
          </div>
        </div>

        {!debt && emoji && !rateTouched && (
          <p className="-mt-2 text-xs opacity-70">
            {DEFAULT_RATE[emoji]
              ? fill(L.guessRate, { r: String(DEFAULT_RATE[emoji]) })
              : L.guessNone}
          </p>
        )}

        <label className="block">
          <span className="mb-1 block text-sm font-semibold">{L.name}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className={box} />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-semibold">{L.howMuch}</span>
          <input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(digits(e.target.value))}
            className={`${box} text-2xl`}
          />
        </label>

        <div>
          <button
            type="button"
            aria-expanded={more}
            onClick={() => setMore(!more)}
            className="text-sm font-bold text-[var(--pen)]"
          >
            {more ? "−" : "+"} {L.more}
          </button>

          {more && (
            <div className="mt-3 space-y-3">
              <p className="text-xs opacity-70">{L.moreHint}</p>

              {(
                [
                  [L.rate, rate, setRate],
                  [L.min, minPay, setMinPay],
                  [L.dueDay, dueDay, setDueDay],
                ] as const
              ).map(([label, value, set]) => (
                <label key={label} className="block">
                  <span className="mb-1 block text-xs font-semibold opacity-70">{label}</span>
                  <input
                    inputMode="decimal"
                    value={value}
                    onChange={(e) => {
                      if (set === setRate) setRateTouched(true);
                      set(digits(e.target.value));
                    }}
                    className={box}
                  />
                </label>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={!ready}
          onClick={save}
          className="w-full rounded-full bg-[var(--pen)] px-5 py-3 text-base font-bold text-white disabled:opacity-40"
        >
          {L.save}
        </button>

        {debt && (
          <button
            type="button"
            onClick={() => {
              if (!sure) return setSure(true);
              deleteDebt(debt.id);
              onClose();
            }}
            className="block w-full text-center text-sm font-semibold text-red-600"
          >
            {sure ? L.removeSure : L.remove}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function DebtPlanPage() {
  const { t, language } = useLanguage();
  const lang: "en" | "bn" = language === "bn" ? "bn" : "en";
  const L = TEXT[lang];
  const N = NEW[lang];

  const [state, setState] = useState<DebtPlanState | null>(null);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [slide, setSlide] = useState(0);
  const [tab, setTab] = useState<0 | 1 | 2 | null>(null);
  const [sheet, setSheet] = useState<"new" | string | null>(null);
  const [flash, setFlash] = useState<{ id: string; text: string } | null>(null);
  const [planOpen, setPlanOpen] = useState(false);
  const [openDebt, setOpenDebt] = useState<string | null>(null);
  const [remindMsg, setRemindMsg] = useState<"on" | "needDay" | null>(null);

  useEffect(() => {
    const load = () => {
      setState(getDebtPlan());
      setDebts(getDebts());
    };

    load();

    window.addEventListener("debtsUpdated", load);

    return () => window.removeEventListener("debtsUpdated", load);
  }, []);

  useEffect(() => {
    if (!flash) return;

    const timer = setTimeout(() => setFlash(null), 5000);

    return () => clearTimeout(timer);
  }, [flash]);

  const update = (patch: Partial<DebtPlanState>) =>
    setState((current) => {
      if (!current) return current;

      const next = { ...current, ...patch };

      saveDebtPlan(next);

      return next;
    });

  const extra = state ? toNum(state.extra) : 0;
  const strategy: Strategy = state?.strategy ?? "avalanche";

  const result = useMemo(() => {
    if (debts.length === 0) return null;

    return {
      plan: simulate(debts, extra, strategy),
      base: simulate(debts, 0, strategy),
    };
  }, [debts, extra, strategy]);

  const both = useMemo(() => {
    if (debts.length === 0) return null;

    return {
      avalanche: simulate(debts, extra, "avalanche"),
      snowball: simulate(debts, extra, "snowball"),
    };
  }, [debts, extra]);

  if (!state) return null;

  const money = (value: number) => formatCurrency(Math.round(value));
  const fmt = (value: number) =>
    value.toLocaleString("en-US");

  const alloc = allocation(debts, extra, strategy);

  const originalOf = (d: Debt) =>
    Math.max(
      d.original ?? d.amount + (d.payments ?? []).reduce((s, p) => s + p.amount, 0),
      d.amount,
      1
    );

  const totalOriginal = debts.reduce((sum, d) => sum + originalOf(d), 0);
  const totalOwed = debts.reduce((sum, d) => sum + d.amount, 0);
  const totalPct =
    totalOriginal > 0
      ? Math.round(((totalOriginal - totalOwed) / totalOriginal) * 100)
      : 0;

  const allDone = debts.length > 0 && totalOwed <= 0;
  const stage = stageOf(totalPct, allDone);

  const open = debts.filter((d) => d.amount > 0);
  const tabNow: 0 | 1 | 2 = tab ?? (open.length > 0 ? 0 : 2);

  const focusId =
    open.length > 1
      ? [...open].sort((a, b) =>
          strategy === "avalanche"
            ? (b.rate ?? 0) - (a.rate ?? 0) || a.amount - b.amount
            : a.amount - b.amount
        )[0].id
      : null;

  const hasMins = debts.some((d) => (d.minPay ?? 0) > 0);

  const freeBy = (months: number) => {
    const date = new Date();

    date.setMonth(date.getMonth() + months);

    return date.toLocaleDateString(language === "bn" ? "bn-BD-u-nu-latn" : "en-GB", {
      month: "long",
      year: "numeric",
    });
  };

  const monthKey = new Date().toISOString().slice(0, 7);
  const monthRows = schedule(debts, extra, strategy).filter((r) => r.date.slice(0, 7) === monthKey);

  const story = storyNumbers();

  const slides = [
    {
      art: <Shopkeeper />,
      text: t("dpStory1", {
        amount: formatCurrency(story.amount),
        rate: fmt(story.rate),
        pay: formatCurrency(story.pay),
      }),
    },
    {
      art: <Employee />,
      text: t("dpStory2", {
        months: fmt(story.months),
        total: formatCurrency(story.total),
        interest: formatCurrency(story.interest),
      }),
    },
    {
      art: <RiceField stage={2} className="overflow-hidden rounded-2xl" />,
      text: t("dpStory3", {
        extra: formatCurrency(story.extra),
        months: fmt(story.monthsSooner),
        saved: formatCurrency(story.interestSaved),
      }),
    },
  ];

  const inStory = state.answer === null;

  const back = (
    <Link
      href="/money"
      className="mt-3 block text-center text-sm font-semibold text-[var(--pen)]"
    >
      {t("hpBack")}
    </Link>
  );

  const bigButton =
    "w-full rounded-full bg-[var(--pen)] px-5 py-3 text-base font-bold text-white transition active:scale-[0.98]";
  const plainButton =
    "w-full rounded-full border-2 border-[var(--ink)]/20 bg-white/70 px-5 py-3 text-base font-bold transition active:scale-[0.98]";

  const pay = (d: Debt, amount: number) => {
    const paid = Math.min(amount, d.amount);

    if (paid <= 0) return;

    payDebt(d.id, paid);

    setFlash({
      id: d.id,
      text:
        d.amount - paid <= 0.005
          ? fill(L.flashClear, { name: d.name })
          : fill(L.flash, { a: money(paid), left: money(d.amount - paid) }),
    });
  };

  const editing = sheet && sheet !== "new" ? debts.find((d) => d.id === sheet) : undefined;

  return (
    <div className="paper -mx-1 min-h-[80vh] rounded-3xl p-4 pb-28">
      {/* STORY */}

      {inStory && slide < slides.length && (
        <div className="flex min-h-[70vh] flex-col justify-between gap-4">
          <div className="flex gap-1.5">
            {slides.map((_, index) => (
              <span
                key={index}
                className={`h-1.5 flex-1 rounded-full ${
                  index <= slide ? "bg-[var(--pen)]" : "bg-[var(--ink)]/15"
                }`}
              />
            ))}
          </div>

          <div className="mx-auto w-full max-w-xs">{slides[slide].art}</div>

          <p className="font-hand text-3xl leading-snug text-[var(--pen)]">
            <span className="hl">{slides[slide].text}</span>
          </p>

          <button type="button" onClick={() => setSlide(slide + 1)} className={bigButton}>
            {t("hpNext")}
          </button>
        </div>
      )}

      {/* QUESTION */}

      {inStory && slide >= slides.length && (
        <div className="flex min-h-[70vh] flex-col justify-between gap-4">
          <div className="mx-auto w-full max-w-xs">
            <RiceField stage={1} className="overflow-hidden rounded-2xl" />
          </div>

          <p className="font-hand text-4xl leading-snug text-[var(--pen)]">
            <span className="hl">{t("dpAsk")}</span>
          </p>

          <div className="space-y-3">
            <button type="button" onClick={() => update({ answer: "none" })} className={plainButton}>
              {t("dpNo")}
            </button>

            <button type="button" onClick={() => update({ answer: "owe" })} className={bigButton}>
              {t("dpYes")}
            </button>
          </div>
        </div>
      )}

      {/* DEBT FREE */}

      {state.answer === "none" && (
        <div className="flex min-h-[70vh] flex-col justify-center gap-6">
          <div className="mx-auto w-full max-w-xs">
            <RiceField stage={4} className="overflow-hidden rounded-2xl" />
          </div>

          <p className="font-hand text-4xl leading-snug text-[var(--pen)]">
            <span className="hl">{t("dpNoReply")}</span>
          </p>

          <button type="button" onClick={() => update({ answer: null })} className={bigButton}>
            {t("dpRedo")}
          </button>

          {back}
        </div>
      )}

      {/* THE PLANNER: one calm page, three views */}

      {state.answer === "owe" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-hand text-3xl text-[var(--pen)]">
              <span className="hl">{L.title}</span>
            </h1>

            <button
              type="button"
              onClick={() => setSheet("new")}
              aria-label={L.addDebt}
              title={L.addDebt}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--pen)] text-white active:scale-95"
            >
              <Plus size={20} aria-hidden="true" />
            </button>
          </div>

          {/* the answer to the one big question: when am I free? */}

          <section className="overflow-hidden rounded-3xl border-2 border-[var(--ink)]/10 bg-white/50">
            <div className="h-14 overflow-hidden">
              <RiceField stage={stage} compact />
            </div>

            <div className="space-y-2 px-4 pb-3 pt-2">
              {debts.length === 0 ? (
                <p className="text-sm font-semibold">{L.empty}</p>
              ) : (
                <>
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      {allDone ? (
                        <p className="font-hand text-2xl leading-none text-[var(--pen)]">{L.stages[4]}</p>
                      ) : result && !result.plan.never && result.plan.months > 0 ? (
                        <>
                          <p className="text-[11px] font-semibold opacity-70">{N.freeBy}</p>
                          <p className="whitespace-nowrap font-hand text-[26px] leading-none text-[var(--pen)]">
                            {freeBy(result.plan.months)}
                          </p>
                        </>
                      ) : (
                        <p className="text-sm font-semibold text-[var(--pen)]">{L.needPay}</p>
                      )}
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="font-hand text-2xl leading-none">{money(totalOwed)}</p>
                      <p className="text-[11px] font-semibold opacity-70">{N.owed}</p>
                    </div>
                  </div>

                  <div className="h-2 rounded-full bg-[var(--ink)]/10">
                    <div
                      className="h-2 rounded-full bg-[var(--pen)] transition-all duration-700"
                      style={{ width: `${Math.min(totalPct, 100)}%` }}
                    />
                  </div>

                  <p className="text-xs font-semibold text-[var(--pen)]">
                    {totalOriginal - totalOwed > 0
                      ? fill(L.paidSoFar, { a: money(totalOriginal - totalOwed) })
                      : L.dayOne}
                  </p>
                </>
              )}
            </div>
          </section>

          {/* views */}

          <nav aria-label={L.title} className="grid grid-cols-3 gap-1 rounded-full bg-[var(--ink)]/10 p-1">
            {TAB_ICONS.map((Icon, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={tabNow === i}
                onClick={() => setTab(i as 0 | 1 | 2)}
                className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold ${
                  tabNow === i ? "bg-[var(--pen)] text-white" : ""
                }`}
              >
                <Icon size={15} aria-hidden="true" />
                {N.tabs[i]}
              </button>
            ))}
          </nav>

          {/* 1 THIS MONTH */}

          {tabNow === 0 && (
            <section className="space-y-3">
              {open.length === 0 ? (
                <p className="text-sm opacity-70">{debts.length === 0 ? L.nothingYet : N.allPaid}</p>
              ) : (
                <>
                  <div className="rounded-3xl border-2 border-[var(--ink)]/10 bg-white/60 px-4 py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm font-bold">{N.toPay}</p>

                      <p className="font-hand text-2xl text-[var(--pen)]">
                        {money(monthRows.reduce((sum, r) => sum + r.amount, 0))}
                      </p>
                    </div>

                    {monthRows.length === 0 && !open.some((d) => paidInMonth(d) > 0) ? (
                      <p className="py-3 text-sm opacity-70">{N.noRows}</p>
                    ) : (
                      <ul className="mt-1 divide-y divide-[var(--ink)]/10">
                        {open.map((d) => {
                          const rows = monthRows.filter((r) => r.debtId === d.id);
                          const need = rows.reduce((sum, r) => sum + r.amount, 0);
                          const got = paidInMonth(d);
                          const clear = need <= 0 && got > 0;
                          const due = d.dueDay ? daysUntil(d.dueDay) : null;

                          if (need <= 0 && !clear) return null;

                          return (
                            <li key={d.id} className="flex items-center gap-3 py-2.5">
                              <button
                                type="button"
                                disabled={clear}
                                aria-label={clear ? N.paid : fill(L.paidBtn, { a: money(need) })}
                                onClick={() => pay(d, need)}
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${
                                  clear
                                    ? "border-[var(--pen)] bg-[var(--pen)] text-white"
                                    : "border-[var(--ink)]/30 bg-white active:scale-90"
                                }`}
                              >
                                {clear && <Check size={18} aria-hidden="true" />}
                              </button>

                              <span className="min-w-0 flex-1">
                                <span className={`block truncate text-sm font-bold ${clear ? "opacity-50 line-through" : ""}`}>
                                  {d.emoji} {d.name}
                                  {d.id === focusId ? " ⭐" : ""}
                                </span>

                                <span
                                  className={`block text-xs ${
                                    !clear && rows.some((r) => r.late) ? "font-semibold text-[#B3261E]" : "opacity-70"
                                  }`}
                                >
                                  {clear
                                    ? `${N.paid} ${money(got)}`
                                    : rows.some((r) => r.late)
                                    ? TEXT_LATE[lang]
                                    : due === null
                                    ? ""
                                    : due === 0
                                    ? L.dueToday
                                    : fill(L.dueIn, { n: fmt(due) })}
                                </span>
                              </span>

                              <span className={`shrink-0 text-base font-bold [font-variant-numeric:tabular-nums] ${clear ? "opacity-50" : ""}`}>
                                {money(clear ? got : need)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {monthRows.length > 0 && (
                      <p className="border-t border-[var(--ink)]/10 pt-2 text-[11px] opacity-60">{N.tapPaid}</p>
                    )}
                  </div>

                  {flash && (
                    <p role="status" className="rounded-xl bg-[var(--pen)]/15 px-3 py-2 text-sm font-semibold text-[var(--pen)]">
                      🌾 {flash.text}
                    </p>
                  )}

                  {/* the plan, folded away until you want it */}

                  <div className="rounded-3xl border-2 border-[var(--ink)]/10 bg-white/50">
                    <button
                      type="button"
                      aria-expanded={planOpen}
                      onClick={() => setPlanOpen(!planOpen)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-sm font-bold">
                        <SlidersHorizontal size={16} aria-hidden="true" />
                        <span className="truncate">
                          {extra > 0 ? fill(N.planLine, { a: money(extra) }) : N.planNone}
                        </span>
                      </span>

                      <ChevronDown size={18} aria-hidden="true" className={`shrink-0 transition ${planOpen ? "rotate-180" : ""}`} />
                    </button>

                    {planOpen && (
                      <div className="space-y-4 border-t border-[var(--ink)]/10 px-4 py-4">
                        <div className="space-y-2">
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="text-sm font-semibold">{hasMins ? L.extraLabel : L.payLabel}</p>
                            <p className="font-hand text-2xl text-[var(--pen)]">{money(extra)}</p>
                          </div>

                          <input
                            type="range"
                            min={0}
                            max={Math.max(10000, extra)}
                            step={100}
                            value={extra}
                            aria-label={hasMins ? L.extraLabel : L.payLabel}
                            onChange={(e) => {
                              const v = Number(e.target.value);

                              update({ extra: v ? String(v) : "" });
                            }}
                            className="w-full accent-[var(--pen)]"
                          />

                          {result?.plan.never ? (
                            <p className="rounded-xl bg-[var(--mark)]/60 px-3 py-2 text-sm font-semibold">
                              {hasMins || extra > 0 ? L.never : L.needPay}
                            </p>
                          ) : (
                            result &&
                            extra > 0 &&
                            hasMins &&
                            !result.base.never && (
                              <p className="rounded-xl bg-[var(--pen)]/15 px-3 py-2 text-sm font-semibold text-[var(--pen)]">
                                {fill(L.saves, {
                                  saved: money(result.base.interest - result.plan.interest),
                                  months: fmt(result.base.months - result.plan.months),
                                })}
                              </p>
                            )
                          )}
                        </div>

                        {open.length > 1 && both && (
                          <div className="space-y-2">
                            <p className="text-sm font-semibold">{L.which}</p>

                            <div className="grid grid-cols-2 gap-2">
                              {(
                                [
                                  ["avalanche", L.avalanche, L.avalancheHint],
                                  ["snowball", L.snowball, L.snowballHint],
                                ] as [Strategy, string, string][]
                              ).map(([id, label, hint]) => {
                                const r = both[id];
                                const picked = strategy === id;

                                return (
                                  <button
                                    key={id}
                                    type="button"
                                    aria-pressed={picked}
                                    onClick={() => update({ strategy: id })}
                                    className={`rounded-2xl border-2 p-3 text-left ${
                                      picked
                                        ? "border-[var(--pen)] bg-[var(--pen)] text-white"
                                        : "border-[var(--ink)]/15 bg-white/70"
                                    }`}
                                  >
                                    <span className="block text-sm font-bold leading-tight">{label}</span>
                                    <span className="mt-0.5 block text-[11px] opacity-80">{hint}</span>
                                    <span className="mt-1.5 block text-xs font-semibold">
                                      {r.never ? L.never : freeBy(r.months)}
                                    </span>
                                    {!r.never && (
                                      <span className="block text-[11px] opacity-80">
                                        {fill(L.intLine, { i: money(r.interest) })}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {result && !result.plan.never && open.length > 1 && (
                          <div>
                            <p className="mb-1 text-sm font-bold">{L.order}</p>

                            <ol className="space-y-1">
                              {result.plan.cleared.map((item, index) => {
                                const debt = debts.find((d) => d.id === item.id);

                                return (
                                  <li key={item.id} className="flex justify-between gap-3 text-sm">
                                    <span className="min-w-0 truncate">
                                      <span className="font-hand text-lg text-[var(--pen)]">{fmt(index + 1)}.</span>{" "}
                                      {debt?.emoji} {debt?.name}
                                    </span>

                                    <span className="shrink-0 font-semibold">
                                      {fill(L.inMonths, { n: fmt(item.month) })}
                                    </span>
                                  </li>
                                );
                              })}
                            </ol>
                          </div>
                        )}

                        <div>
                          <button
                            type="button"
                            onClick={async () => {
                              await requestNotificationPermission();

                              const count = syncReminders(alloc);

                              setRemindMsg(count > 0 ? "on" : "needDay");
                            }}
                            className={plainButton}
                          >
                            {L.remind}
                          </button>

                          {remindMsg && (
                            <p role="status" className="mt-2 text-sm font-semibold text-[var(--pen)]">
                              {remindMsg === "on" ? L.remindOn : L.remindNeed}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          )}

          {/* 2 SCHEDULE */}

          {tabNow === 1 && (
            <section>
              {debts.length === 0 ? (
                <p className="text-sm opacity-70">{L.nothingYet}</p>
              ) : (
                <TrackTimeline
                  debts={debts}
                  extra={extra}
                  strategy={strategy}
                  lang={lang}
                  money={money}
                  onPay={pay}
                  focusId={focusId}
                />
              )}
            </section>
          )}

          {/* 3 DEBTS */}

          {tabNow === 2 && (
            <section className="space-y-2">
              {debts.length === 0 && <p className="text-sm opacity-70">{L.nothingYet}</p>}

              {debts.map((d) => {
                const original = originalOf(d);
                const pct = Math.round(((original - d.amount) / original) * 100);
                const isOpen = openDebt === d.id;

                return (
                  <div key={d.id} className="rounded-2xl border-2 border-[var(--ink)]/10 bg-white/60">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenDebt(isOpen ? null : d.id)}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--ink)]/15 bg-white text-lg">
                        {d.emoji}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-sm font-bold">
                            {d.name}
                            {d.id === focusId ? " ⭐" : ""}
                          </span>

                          <span className="shrink-0 text-base font-bold [font-variant-numeric:tabular-nums]">
                            {d.amount > 0 ? money(d.amount) : `🌾 ${L.cleared}`}
                          </span>
                        </span>

                        <span className="mt-1.5 block h-1.5 rounded-full bg-[var(--ink)]/10">
                          <span
                            className="block h-1.5 rounded-full bg-[var(--pen)]"
                            style={{ width: `${Math.min(Math.max(pct, 0), 100)}%` }}
                          />
                        </span>
                      </span>
                    </button>

                    {isOpen && (
                      <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--ink)]/10 px-3 py-2.5 text-[11px] font-semibold">
                        {d.rate ? <span className="rounded-full bg-white/80 px-2 py-0.5">{fill(L.ratePill, { r: fmt(d.rate) })}</span> : null}
                        {d.minPay ? <span className="rounded-full bg-white/80 px-2 py-0.5">{fill(L.minPill, { a: money(d.minPay) })}</span> : null}
                        {d.dueDay ? <span className="rounded-full bg-white/80 px-2 py-0.5">{fill(L.duePill, { n: fmt(d.dueDay) })}</span> : null}

                        <button
                          type="button"
                          onClick={() => setSheet(d.id)}
                          className="ml-auto rounded-full bg-[var(--pen)] px-4 py-1.5 text-xs font-bold text-white"
                        >
                          {L.edit}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}

          <p className="pt-1 text-center text-[11px] opacity-60">{t("dpDisclaimer")}</p>

          <div className="flex items-center justify-center gap-5 text-sm font-semibold text-[var(--pen)]">
            <button
              type="button"
              onClick={() => {
                setSlide(0);
                update({ answer: null });
              }}
            >
              {t("dpRedo")}
            </button>

            <Link href="/money">{t("hpBack")}</Link>
          </div>
        </div>
      )}

      {sheet && (sheet === "new" || editing) && (
        <DebtSheet
          key={sheet}
          debt={editing}
          language={lang}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  );
}
