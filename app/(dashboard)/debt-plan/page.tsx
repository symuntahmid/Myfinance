"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Check, ChevronDown, ChevronRight, Plus, X } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { requestNotificationPermission } from "@/app/services/browserNotification";
import { formatCurrency } from "@/app/utils/currency";
import { accountName, getAccounts, getBalances, type Account } from "@/app/data/accounts";
import { bankClosed, isoOf, lastOpenDay, parseIso } from "@/app/data/bankHolidays";
import { playSound } from "@/app/utils/sound";
import { debtName } from "@/app/data/debtNames";
import TrackTimeline from "@/app/components/debt/TrackTimeline";
import {
  Employee,
  RiceField,
  Shopkeeper,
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
  type Lump,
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
    youOwe: "You owe",
    budgetLine: "Total each month: {t} (minimums {m} + extra {e})",
    lumpTitle: "One-time payments",
    lumpHint: "A bonus, tax refund or gift. It goes on the first debt that month.",
    lumpAdd: "Add a one-time payment",
    lumpName: "What is it?",
    lumpNamePh: "e.g. Eid bonus",
    lumpMonth: "Month",
    lumpAmount: "Amount",
    lumpSave: "Save",
    lumpRemove: "Remove",
    lumpWin: "With these, you are free {n} months sooner.",
    owedLabel: "Current balance",
    minLabel: "Minimum",
    rateLabel: "Interest",
    paidOffIn: "Paid off in {n} months",
    paidOffNever: "Add a minimum payment to see when",
    payFirst: "Pay extra here first",
    yourDebtsSub: "Tap a debt to change it",
    stratTitle: "How should the extra go?",
    avalName: "Avalanche",
    snowName: "Snowball",
    advantage: "Advantage",
    tactic: "Tactic",
    avalAdv: "Pays the least interest",
    avalTac: "Highest interest rate first",
    snowAdv: "Quick wins keep you going",
    snowTac: "Smallest balance first",
    stratResult: "{n} months, {i} interest",
    pct: "{p}% paid",
    monthsTo: "months to go",
    freeOn: "Free by {d}",
    extraTitle: "Pay a little extra?",
    extraNudge: "Even {a} extra each month gets you free sooner.",
    extraWin: "{n} months sooner and {s} less interest.",
    extraGoes: "Extra goes to",
    hi: "Highest interest",
    hiHint: "saves the most",
    lo: "Smallest debt",
    loHint: "quick win",
    firstHere: "Extra goes here",
    bankShut: "Bank closed that day. Pay by {d}.",
    payFrom: "Pay from",
    notEnough: "Not enough in {a}. You can still log it.",
    fromWord: "from {a}",
    allPay: "All payments and calendar",
    addOne: "Add a debt",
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
    youOwe: "আপনার ঋণ",
    budgetLine: "মাসে মোট: {t} (ন্যূনতম {m} + বাড়তি {e})",
    lumpTitle: "এককালীন টাকা",
    lumpHint: "বোনাস, কর ফেরত বা উপহার। ওই মাসে প্রথম ঋণে যাবে।",
    lumpAdd: "এককালীন টাকা যোগ করুন",
    lumpName: "এটি কী?",
    lumpNamePh: "যেমন ঈদ বোনাস",
    lumpMonth: "মাস",
    lumpAmount: "টাকার অঙ্ক",
    lumpSave: "সংরক্ষণ",
    lumpRemove: "মুছুন",
    lumpWin: "এগুলো দিয়ে আপনি {n} মাস আগে মুক্ত হবেন।",
    owedLabel: "এখন বাকি",
    minLabel: "ন্যূনতম",
    rateLabel: "সুদ",
    paidOffIn: "{n} মাসে শোধ হবে",
    paidOffNever: "কবে শোধ হবে দেখতে ন্যূনতম কিস্তি দিন",
    payFirst: "বাড়তি টাকা আগে এখানে",
    yourDebtsSub: "বদলাতে ঋণে চাপ দিন",
    stratTitle: "বাড়তি টাকা কোথায় যাবে?",
    avalName: "সুদ আগে",
    snowName: "ছোট আগে",
    advantage: "সুবিধা",
    tactic: "কৌশল",
    avalAdv: "সবচেয়ে কম সুদ দিতে হয়",
    avalTac: "বেশি সুদের ঋণ আগে",
    snowAdv: "দ্রুত জয় এগিয়ে যেতে সাহস দেয়",
    snowTac: "ছোট বাকি আগে",
    stratResult: "{n} মাস, সুদ {i}",
    pct: "{p}% শোধ",
    monthsTo: "মাস বাকি",
    freeOn: "মুক্ত {d}",
    extraTitle: "একটু বাড়তি দেবেন?",
    extraNudge: "মাসে মাত্র {a} বাড়তি দিলেও আগে মুক্ত হবেন।",
    extraWin: "{n} মাস আগে, আর {s} কম সুদ।",
    extraGoes: "বাড়তি যাবে",
    hi: "বেশি সুদ আগে",
    hiHint: "সবচেয়ে সাশ্রয়",
    lo: "ছোট ঋণ আগে",
    loHint: "দ্রুত জয়",
    firstHere: "বাড়তি এখানে",
    bankShut: "ওই দিন ব্যাংক বন্ধ। {d}-এর মধ্যে দিন।",
    payFrom: "কোথা থেকে দেবেন",
    notEnough: "{a}-তে যথেষ্ট টাকা নেই। তবু লিখে রাখতে পারেন।",
    fromWord: "{a} থেকে",
    allPay: "সব কিস্তি ও ক্যালেন্ডার",
    addOne: "ঋণ যোগ করুন",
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

const SHEET2 = {
  en: {
    rateReq: "Interest rate a year (%)",
    minReq: "Minimum monthly payment",
    budget: "Total monthly debt payment budget",
    budgetHint: "Everything you can pay toward all your debts each month. It must cover every minimum payment.",
    budgetLow: "The budget must cover all the minimum payments: {m}",
    fillAll: "Fill in every field to see your payoff date.",
    previewTitle: "Your payoff date",
    previewLine: "Debt free by {d} · {n} months · about {i} interest",
    previewNever: "At this payment the debt never ends. Pay more.",
    added: "Added. You will be debt free by {d}.",
    dueOpt: "Due day (optional)",
  },
  bn: {
    rateReq: "বছরে সুদের হার (%)",
    minReq: "মাসে ন্যূনতম কিস্তি",
    budget: "মাসে ঋণ শোধের মোট বাজেট",
    budgetHint: "সব ঋণ মিলিয়ে প্রতি মাসে যত টাকা দিতে পারবেন। এটি সব ন্যূনতম কিস্তির সমান বা বেশি হতে হবে।",
    budgetLow: "বাজেট সব ন্যূনতম কিস্তির সমান বা বেশি হতে হবে: {m}",
    fillAll: "শোধের তারিখ দেখতে সব ঘর পূরণ করুন।",
    previewTitle: "আপনার শোধের তারিখ",
    previewLine: "মুক্ত হবেন {d} · {n} মাস · সুদ প্রায় {i}",
    previewNever: "এই কিস্তিতে ঋণ কখনো শেষ হবে না। আরও বেশি দিন।",
    added: "যোগ হয়েছে। আপনি {d} ঋণমুক্ত হবেন।",
    dueOpt: "কত তারিখে দিতে হয় (ইচ্ছা হলে)",
  },
} as const;

function dateIn(months: number, language: "en" | "bn"): string {
  const date = new Date();

  date.setMonth(date.getMonth() + months);

  return date.toLocaleDateString(language === "bn" ? "bn-BD-u-nu-latn" : "en-GB", { month: "long", year: "numeric" });
}

function DebtSheet({
  debt,
  onClose,
  language,
  others,
  extra,
  strategy,
  lumps,
  onSaved,
}: {
  debt?: Debt;
  onClose: () => void;
  language: "en" | "bn";
  others: Debt[];
  extra: number;
  strategy: Strategy;
  lumps: Lump[];
  onSaved: (extra: number, months: number) => void;
}) {
  const L = TEXT[language];
  const X = SHEET2[language];

  const [emoji, setEmoji] = useState(debt?.emoji ?? "");
  const [name, setName] = useState(debt ? debtName(debt.name, language) : "");
  const [amount, setAmount] = useState(debt ? String(debt.amount || "") : "");
  const [rate, setRate] = useState(debt?.rate ? String(debt.rate) : "");
  const [minPay, setMinPay] = useState(debt?.minPay ? String(debt.minPay) : "");
  const [dueDay, setDueDay] = useState(debt?.dueDay ? String(debt.dueDay) : "");
  const [more, setMore] = useState(Boolean(debt?.dueDay));
  const othersMin = others.filter((d) => d.amount > 0).reduce((sum, d) => sum + (d.minPay ?? 0), 0);
  const [budget, setBudget] = useState(others.length > 0 ? String(othersMin + extra) : "");
  const [sure, setSure] = useState(false);
  const [rateTouched, setRateTouched] = useState(Boolean(debt));

  const isNew = !debt;
  const minsAll = othersMin + toNum(minPay);
  const budgetOk = toNum(budget) >= minsAll && toNum(budget) > 0;
  const filled = name.trim().length > 0 && toNum(amount) > 0 && toNum(minPay) > 0 && rate !== "";

  const ready = isNew ? filled && budgetOk : name.trim().length > 0 && toNum(amount) > 0;

  // The payoff date, worked out live while the person types.
  const preview =
    isNew && filled && budgetOk
      ? simulate(
          [...others, { id: "new", amount: toNum(amount), rate: toNum(rate), minPay: toNum(minPay) }],
          toNum(budget) - minsAll,
          strategy,
          lumps
        )
      : null;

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

      onSaved(Math.max(toNum(budget) - minsAll, 0), preview && !preview.never ? preview.months : 0);
    }

    onClose();
  };

  const box =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-base font-semibold text-[var(--foreground)] outline-none focus:border-[var(--primary)]";

  return (
    <div className="fixed inset-0 z-[90]">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />

      <div className="absolute inset-x-0 bottom-0 mx-auto max-h-[92dvh] max-w-md space-y-4 overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--card)] p-5 pb-[max(2rem,env(safe-area-inset-bottom))] text-[var(--foreground)]">
        <h2 className="text-xl font-bold">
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
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                  emoji === icon
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--background)]"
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

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold opacity-70">{X.minReq}</span>
            <input inputMode="decimal" value={minPay} onChange={(e) => setMinPay(digits(e.target.value))} className={box} />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-semibold opacity-70">{X.rateReq}</span>
            <input
              inputMode="decimal"
              value={rate}
              onChange={(e) => {
                setRateTouched(true);
                setRate(digits(e.target.value));
              }}
              className={box}
            />
          </label>
        </div>

        {isNew && (
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">{X.budget}</span>
            <input inputMode="decimal" value={budget} onChange={(e) => setBudget(digits(e.target.value))} className={`${box} text-xl`} />
            <span className="mt-1 block text-xs opacity-70">{X.budgetHint}</span>
            {toNum(budget) > 0 && !budgetOk && filled && (
              <span className="mt-1 block text-xs font-semibold text-[var(--sun)]">
                {X.budgetLow.replace("{m}", formatCurrency(Math.round(minsAll)))}
              </span>
            )}
          </label>
        )}

        <div>
          <button
            type="button"
            aria-expanded={more}
            onClick={() => setMore(!more)}
            className="text-sm font-bold text-[var(--primary)]"
          >
            {more ? "−" : "+"} {X.dueOpt}
          </button>

          {more && (
            <label className="mt-3 block">
              <input inputMode="numeric" value={dueDay} onChange={(e) => setDueDay(digits(e.target.value))} className={box} />
            </label>
          )}
        </div>

        {isNew && (
          <div className="rounded-2xl bg-[var(--background)] p-3 text-sm">
            <p className="text-xs font-semibold opacity-70">{X.previewTitle}</p>

            {preview ? (
              preview.never ? (
                <p className="mt-1 font-semibold text-[var(--sun)]">{X.previewNever}</p>
              ) : (
                <p className="mt-1 font-bold text-[var(--primary)]">
                  {X.previewLine
                    .replace("{d}", dateIn(preview.months, language))
                    .replace("{n}", preview.months.toLocaleString("en-US"))
                    .replace("{i}", formatCurrency(Math.round(preview.interest)))}
                </p>
              )
            ) : (
              <p className="mt-1 opacity-70">{X.fillAll}</p>
            )}
          </div>
        )}

        <button
          type="button"
          disabled={!ready}
          onClick={save}
          className="w-full rounded-2xl bg-[var(--primary)] px-5 py-3.5 text-base font-bold text-white disabled:opacity-40"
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
            className="block w-full text-center text-sm font-semibold text-[var(--sun)]"
          >
            {sure ? L.removeSure : L.remove}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- page ---------- */

const HUES = ["#E0A526", "#E0568F", "#2BB5A0", "#7C5CE0", "#3B82C4"];

/* A ring that fills as the debt is paid. */
function DebtRing({ pct, hue }: { pct: number; hue: string }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(Math.max(pct, 0), 100);

  return (
    <svg viewBox="0 0 76 76" className="h-[64px] w-[64px] shrink-0" role="img" aria-label={`${clamped}%`}>
      <circle cx="38" cy="38" r={r} fill="none" stroke={`color-mix(in srgb, ${hue} 22%, transparent)`} strokeWidth="9" />
      <circle
        cx="38"
        cy="38"
        r={r}
        fill="none"
        stroke={hue}
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={`${(c * clamped) / 100} ${c}`}
        transform="rotate(-90 38 38)"
      />
      <text x="38" y="43" textAnchor="middle" fontSize="15" fontWeight="700" fill="currentColor">
        {clamped}%
      </text>
    </svg>
  );
}

export default function DebtPlanPage() {
  const { t, language } = useLanguage();
  const lang: "en" | "bn" = language === "bn" ? "bn" : "en";
  const L = TEXT[lang];
  const N = NEW[lang];

  const [state, setState] = useState<DebtPlanState | null>(null);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [slide, setSlide] = useState(0);
  const [sheet, setSheet] = useState<"new" | string | null>(null);
  const [flash, setFlash] = useState<{ id: string; text: string } | null>(null);
  const [planOpen, setPlanOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [fromId, setFromId] = useState<string>("");
  const [remindMsg, setRemindMsg] = useState<"on" | "needDay" | null>(null);
  const [addedMsg, setAddedMsg] = useState("");
  const [lumpOpen, setLumpOpen] = useState(false);
  const [lumpName, setLumpName] = useState("");
  const [lumpMonth, setLumpMonth] = useState("");
  const [lumpAmount, setLumpAmount] = useState("");

  useEffect(() => {
    const load = () => {
      setState(getDebtPlan());
      setDebts(getDebts());
    };

    const loadMoney = () => {
      const list = getAccounts();

      setAccounts(list);
      setBalances(getBalances());

      let saved = "";

      try {
        saved = localStorage.getItem("myfinance-debt-pay-from") ?? "";
      } catch {
        saved = "";
      }

      setFromId((now) => (list.some((a) => a.id === now) ? now : list.some((a) => a.id === saved) ? saved : list[0]?.id ?? ""));
    };

    load();
    loadMoney();

    window.addEventListener("debtsUpdated", load);
    window.addEventListener("transactionsUpdated", loadMoney);
    window.addEventListener("accountsUpdated", loadMoney);

    return () => {
      window.removeEventListener("debtsUpdated", load);
      window.removeEventListener("transactionsUpdated", loadMoney);
      window.removeEventListener("accountsUpdated", loadMoney);
    };
  }, []);

  useEffect(() => {
    if (!addedMsg) return;

    const timer = setTimeout(() => setAddedMsg(""), 9000);

    return () => clearTimeout(timer);
  }, [addedMsg]);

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
  const lumps = state?.lumps ?? [];

  const result = useMemo(() => {
    if (debts.length === 0) return null;

    return {
      plan: simulate(debts, extra, strategy, lumps),
      noLumps: simulate(debts, extra, strategy),
      base: simulate(debts, 0, strategy),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debts, extra, strategy, state?.lumps]);

  if (!state) return null;

  const money = (value: number) => formatCurrency(Math.round(value));
  const fmt = (value: number) =>
    value.toLocaleString("en-US");

  const alloc = allocation(debts, extra, strategy, lumps);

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

  const open = debts.filter((d) => d.amount > 0);

  const focusId =
    open.length > 1
      ? [...open].sort((a, b) =>
          strategy === "avalanche"
            ? (b.rate ?? 0) - (a.rate ?? 0) || a.amount - b.amount
            : a.amount - b.amount
        )[0].id
      : null;

  const freeBy = (months: number) => {
    const date = new Date();

    date.setMonth(date.getMonth() + months);

    return date.toLocaleDateString(language === "bn" ? "bn-BD-u-nu-latn" : "en-GB", {
      month: "long",
      year: "numeric",
    });
  };

  const monthKey = new Date().toISOString().slice(0, 7);
  const monthRows = schedule(debts, extra, strategy, 12, undefined, lumps).filter((r) => r.date.slice(0, 7) === monthKey);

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
      className="mt-3 block text-center text-sm font-semibold text-[var(--primary)]"
    >
      {t("hpBack")}
    </Link>
  );

  const bigButton =
    "w-full rounded-2xl bg-[var(--primary)] px-5 py-3.5 text-base font-bold text-white transition active:scale-[0.98]";
  const plainButton =
    "w-full rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-3.5 text-base font-bold transition active:scale-[0.98]";

  const pay = (d: Debt, amount: number) => {
    const paid = Math.min(amount, d.amount);

    if (paid <= 0) return;

    const from = accounts.find((a) => a.id === fromId);

    payDebt(d.id, paid, new Date(), from?.source);

    playSound(d.amount - paid <= 0.005 ? "cheer" : "tick");

    setFlash({
      id: d.id,
      text:
        d.amount - paid <= 0.005
          ? fill(L.flashClear, { name: debtName(d.name, lang) })
          : fill(L.flash, { a: money(paid), left: money(d.amount - paid) }) +
            (from ? ` (${fill(N.fromWord, { a: accountName(from, lang === "bn" ? "bn" : "en") })})` : ""),
    });
  };

  const editing = sheet && sheet !== "new" ? debts.find((d) => d.id === sheet) : undefined;

  return (
    <div className="pb-24">
      {/* STORY */}

      {inStory && slide < slides.length && (
        <div className="flex min-h-[70vh] flex-col justify-between gap-4">
          <div className="flex gap-1.5">
            {slides.map((_, index) => (
              <span
                key={index}
                className={`h-1.5 flex-1 rounded-full ${
                  index <= slide ? "bg-[var(--primary)]" : "bg-[var(--border)]"
                }`}
              />
            ))}
          </div>

          <div className="mx-auto w-full max-w-xs overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] p-3">{slides[slide].art}</div>

          <p className="text-2xl font-bold leading-snug">{slides[slide].text}</p>

          <button type="button" onClick={() => setSlide(slide + 1)} className={bigButton}>
            {t("hpNext")}
          </button>
        </div>
      )}

      {/* QUESTION */}

      {inStory && slide >= slides.length && (
        <div className="flex min-h-[70vh] flex-col justify-between gap-4">
          <div className="mx-auto w-full max-w-xs overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] p-3">
            <RiceField stage={1} className="overflow-hidden rounded-2xl" />
          </div>

          <p className="text-3xl font-bold leading-snug">{t("dpAsk")}</p>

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
          <div className="mx-auto w-full max-w-xs overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)] p-3">
            <RiceField stage={4} className="overflow-hidden rounded-2xl" />
          </div>

          <p className="text-3xl font-bold leading-snug">🎉 {t("dpNoReply")}</p>

          <button type="button" onClick={() => update({ answer: null })} className={bigButton}>
            {t("dpRedo")}
          </button>

          {back}
        </div>
      )}

      {/* THE PLANNER: one simple page, top to bottom */}

      {state.answer === "owe" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-xl font-bold">{L.title}</h1>

            <button
              type="button"
              onClick={() => setSheet("new")}
              aria-label={L.addDebt}
              title={L.addDebt}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--primary)] active:scale-95"
            >
              <Plus size={20} aria-hidden="true" />
            </button>
          </div>

          {addedMsg && (
            <p role="status" className="rounded-2xl bg-[var(--gold-soft)] px-4 py-3 text-sm font-bold text-[var(--primary)]">
              🎉 {addedMsg}
            </p>
          )}

          {/* 1. where you stand */}

          <section className="rounded-3xl bg-[var(--forest)] p-4 text-[var(--on-forest)]">
            {debts.length === 0 ? (
              <div className="space-y-3">
                <p className="text-base font-semibold">{L.empty}</p>

                <button
                  type="button"
                  onClick={() => setSheet("new")}
                  className="rounded-full bg-[var(--gold)] px-5 py-2.5 text-sm font-bold text-[#14211B]"
                >
                  {L.addDebt}
                </button>
              </div>
            ) : allDone ? (
              <p className="text-2xl font-bold">🎉 {L.stages[4]}</p>
            ) : (
              <>
                <div className="flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs opacity-75">{N.youOwe}</p>

                    <p className="text-3xl font-bold leading-tight [font-variant-numeric:tabular-nums]">{money(totalOwed)}</p>
                  </div>

                  {result && !result.plan.never && result.plan.months > 0 && (
                    <div className="shrink-0 text-right">
                      <p className="text-base font-bold leading-tight">{freeBy(result.plan.months)}</p>
                      <p className="text-[11px] opacity-75">
                        {fmt(result.plan.months)} {N.monthsTo}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-2.5 h-1.5 rounded-full bg-white/20">
                  <div
                    className="h-1.5 rounded-full bg-[var(--gold)] transition-all duration-700"
                    style={{ width: `${Math.min(Math.max(totalPct, 2), 100)}%` }}
                  />
                </div>

                <p className="mt-1.5 flex justify-between gap-3 text-[11px] opacity-85">
                  <span>{fill(N.pct, { p: fmt(totalPct) })}</span>
                  <span>{fill(L.paidSoFar, { a: money(totalOriginal - totalOwed) })}</span>
                </p>

                {!(result && !result.plan.never && result.plan.months > 0) && (
                  <p className="mt-2 rounded-2xl bg-white/10 px-3 py-2 text-sm">{L.needPay}</p>
                )}
              </>
            )}
          </section>

          {/* 2. your debts, one card each */}

          {debts.length > 0 && (
            <section>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <h2 className="text-base font-bold">{L.yourDebts}</h2>
                <p className="text-xs text-[var(--muted)]">{N.yourDebtsSub}</p>
              </div>

              <ul className="space-y-3">
                {debts.map((d, index) => {
                  const original = originalOf(d);
                  const pct = Math.round(((original - d.amount) / original) * 100);
                  const hue = HUES[index % HUES.length];
                  const months = result?.plan.cleared.find((c) => c.id === d.id)?.month;

                  return (
                    <li key={d.id}>
                      <button
                        type="button"
                        onClick={() => setSheet(d.id)}
                        aria-label={`${L.edit}: ${debtName(d.name, lang)}`}
                        className="block w-full rounded-3xl border p-3.5 text-left active:scale-[0.99]"
                        style={{
                          background: `color-mix(in srgb, ${hue} 12%, var(--card))`,
                          borderColor: `color-mix(in srgb, ${hue} 40%, var(--border))`,
                        }}
                      >
                        <span className="flex items-start gap-3">
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-base font-bold">
                              {d.emoji} {debtName(d.name, lang)}
                            </span>

                            <span className="block text-xs text-[var(--muted)]">
                              {d.amount <= 0
                                ? `🌾 ${L.cleared}`
                                : months
                                ? fill(N.paidOffIn, { n: fmt(months) })
                                : N.paidOffNever}
                            </span>
                          </span>

                          {d.id === focusId && d.amount > 0 && (
                            <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold" style={{ background: `color-mix(in srgb, ${hue} 28%, transparent)` }}>
                              {N.payFirst}
                            </span>
                          )}

                          <ChevronRight size={18} className="mt-0.5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                        </span>

                        <span className="mt-2 flex items-center gap-3">
                          <DebtRing pct={d.amount > 0 ? pct : 100} hue={hue} />

                          <span className="min-w-0 flex-1">
                            <span className="block text-[11px] text-[var(--muted)]">{N.owedLabel}</span>
                            <span className="block text-xl font-bold leading-tight [font-variant-numeric:tabular-nums]">{money(d.amount)}</span>

                            <span className="mt-2 grid grid-cols-2 gap-3 text-[11px] text-[var(--muted)]">
                              <span>
                                {N.minLabel}
                                <b className="block text-sm text-[var(--foreground)] [font-variant-numeric:tabular-nums]">{d.minPay ? money(d.minPay) : "–"}</b>
                              </span>
                              <span>
                                {N.rateLabel}
                                <b className="block text-sm text-[var(--foreground)] [font-variant-numeric:tabular-nums]">{d.rate ? `${fmt(d.rate)}%` : "–"}</b>
                              </span>
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* 3. what to do now */}

          {open.length > 0 && (
            <section>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <h2 className="text-base font-bold">{N.toPay}</h2>

                <p className="text-base font-bold text-[var(--primary)] [font-variant-numeric:tabular-nums]">
                  {money(monthRows.reduce((sum, r) => sum + r.amount, 0))}
                </p>
              </div>

              {accounts.length > 0 && (
                <div className="mb-2">
                  <p className="mb-1.5 text-xs font-semibold text-[var(--muted)]">{N.payFrom}</p>

                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {accounts.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        aria-pressed={fromId === a.id}
                        onClick={() => {
                          setFromId(a.id);

                          try {
                            localStorage.setItem("myfinance-debt-pay-from", a.id);
                          } catch {
                            /* private window: skip */
                          }
                        }}
                        className={`shrink-0 rounded-2xl border px-3 py-2 text-left ${
                          fromId === a.id
                            ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                            : "border-[var(--border)] bg-[var(--card)]"
                        }`}
                      >
                        <span className="block text-sm font-bold leading-tight">
                          {a.emoji} {accountName(a, lang === "bn" ? "bn" : "en")}
                        </span>
                        <span className="block text-[11px] opacity-80 [font-variant-numeric:tabular-nums]">
                          {money(balances[a.id] ?? 0)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] px-4">
                {monthRows.length === 0 && !open.some((d) => paidInMonth(d) > 0) ? (
                  <p className="py-4 text-sm text-[var(--muted)]">{N.noRows}</p>
                ) : (
                  <ul className="divide-y divide-[var(--border)]">
                    {open.map((d) => {
                      const rows = monthRows.filter((r) => r.debtId === d.id);
                      const need = rows.reduce((sum, r) => sum + r.amount, 0);
                      const got = paidInMonth(d);
                      const clear = need <= 0 && got > 0;
                      const late = rows.some((r) => r.late);
                      const due = d.dueDay ? daysUntil(d.dueDay) : null;
                      const now = new Date();
                      const dueIso = d.dueDay
                        ? isoOf(new Date(now.getFullYear(), now.getMonth(), Math.min(d.dueDay, new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate())))
                        : "";
                      const shut = !clear && !late && dueIso && dueIso >= isoOf(now) && bankClosed(dueIso) ? lastOpenDay(dueIso) : "";

                      if (need <= 0 && !clear) return null;

                      return (
                        <li key={d.id} className="flex items-center gap-3 py-3">
                          <button
                            type="button"
                            disabled={clear}
                            aria-label={clear ? N.paid : fill(L.paidBtn, { a: money(need) })}
                            onClick={() => pay(d, need)}
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${
                              clear
                                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                                : "border-[var(--border)] active:scale-90"
                            }`}
                          >
                            {clear && <Check size={20} aria-hidden="true" />}
                          </button>

                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-sm font-semibold ${clear ? "text-[var(--muted)] line-through" : ""}`}>
                              {d.emoji} {debtName(d.name, lang)}
                            </span>

                            <span className={`block text-xs ${!clear && late ? "font-semibold text-[var(--sun)]" : "text-[var(--muted)]"}`}>
                              {clear
                                ? `${N.paid} ${money(got)}`
                                : late
                                ? TEXT_LATE[lang]
                                : due === null
                                ? ""
                                : due === 0
                                ? L.dueToday
                                : fill(L.dueIn, { n: fmt(due) })}
                              {!clear && d.id === focusId ? ` · ${N.firstHere}` : ""}
                            </span>

                            {shut && (
                              <span className="block text-[11px] font-semibold text-[var(--sun)]">
                                {fill(N.bankShut, {
                                  d: parseIso(shut).toLocaleDateString(lang === "bn" ? "bn-BD-u-nu-latn" : "en-GB", { weekday: "short", day: "numeric", month: "short" }),
                                })}
                              </span>
                            )}
                          </span>

                          <span className={`shrink-0 text-base font-bold [font-variant-numeric:tabular-nums] ${clear ? "text-[var(--muted)]" : ""}`}>
                            {money(clear ? got : need)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {(() => {
                const from = accounts.find((a) => a.id === fromId);
                const total = monthRows.reduce((sum, r) => sum + r.amount, 0);

                return from && total > (balances[from.id] ?? 0) ? (
                  <p className="mt-2 text-xs font-semibold text-[var(--sun)]">
                    {fill(N.notEnough, { a: accountName(from, lang === "bn" ? "bn" : "en") })}
                  </p>
                ) : null;
              })()}

              {flash && (
                <p role="status" className="mt-2 rounded-2xl bg-[var(--tile,var(--gold-soft))] px-4 py-2.5 text-sm font-semibold text-[var(--primary)]">
                  🌾 {flash.text}
                </p>
              )}
            </section>
          )}

          {/* 4. pay a little extra */}

          {open.length > 0 && (
            <section className="space-y-3 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold">{N.extraTitle}</h2>

                <div className="flex items-center gap-1 rounded-full border border-[var(--border)] p-1">
                  <button
                    type="button"
                    aria-label="-"
                    disabled={extra <= 0}
                    onClick={() => update({ extra: String(Math.max(extra - 500, 0) || "") })}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold disabled:opacity-30"
                  >
                    −
                  </button>

                  <span className="min-w-[64px] text-center text-sm font-bold [font-variant-numeric:tabular-nums]">
                    {money(extra)}
                  </span>

                  <button
                    type="button"
                    aria-label="+"
                    onClick={() => update({ extra: String(extra + 500) })}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-lg font-bold text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              <p className="text-sm text-[var(--muted)]">
                {extra > 0 && result && !result.base.never && !result.plan.never
                  ? fill(N.extraWin, {
                      n: fmt(result.base.months - result.plan.months),
                      s: money(result.base.interest - result.plan.interest),
                    })
                  : fill(N.extraNudge, { a: money(500) })}
              </p>

              <p className="text-xs font-semibold text-[var(--muted)] [font-variant-numeric:tabular-nums]">
                {fill(N.budgetLine, {
                  t: money(open.reduce((sum, d) => sum + (d.minPay ?? 0), 0) + extra),
                  m: money(open.reduce((sum, d) => sum + (d.minPay ?? 0), 0)),
                  e: money(extra),
                })}
              </p>

              {open.length > 1 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[var(--muted)]">{N.stratTitle}</p>

                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        ["avalanche", N.avalName, N.avalAdv, N.avalTac],
                        ["snowball", N.snowName, N.snowAdv, N.snowTac],
                      ] as [Strategy, string, string, string][]
                    ).map(([id, name, adv, tac]) => {
                      const sim = simulate(debts, extra, id, lumps);
                      const on = strategy === id;

                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => update({ strategy: id })}
                          className={`rounded-2xl border-2 p-3 text-left ${on ? "border-[var(--primary)] bg-[var(--background)]" : "border-[var(--border)]"}`}
                        >
                          <span className="block text-sm font-bold">{name}</span>

                          <span className="mt-2 block text-[10px] font-bold text-[var(--primary)]">{N.advantage}</span>
                          <span className="block text-xs leading-snug">{adv}</span>

                          <span className="mt-2 block text-[10px] font-bold text-[var(--primary)]">{N.tactic}</span>
                          <span className="block text-xs leading-snug">{tac}</span>

                          {!sim.never && (
                            <span className="mt-2 block border-t border-[var(--border)] pt-2 text-[11px] text-[var(--muted)] [font-variant-numeric:tabular-nums]">
                              {fill(N.stratResult, { n: fmt(sim.months), i: money(sim.interest) })}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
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
                  className="text-sm font-semibold text-[var(--primary)]"
                >
                  🔔 {L.remind}
                </button>

                {remindMsg && (
                  <p role="status" className="mt-1 text-xs font-semibold text-[var(--muted)]">
                    {remindMsg === "on" ? L.remindOn : L.remindNeed}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* one-time payments */}

          {open.length > 0 && (
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold">{N.lumpTitle}</h2>

                <button
                  type="button"
                  aria-label={N.lumpAdd}
                  onClick={() => {
                    setLumpName("");
                    setLumpAmount("");
                    setLumpMonth(new Date().toISOString().slice(0, 7));
                    setLumpOpen(!lumpOpen);
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--primary)]"
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>

              <p className="mt-1 text-xs text-[var(--muted)]">{N.lumpHint}</p>

              {lumpOpen && (
                <div className="mt-3 space-y-2 rounded-2xl bg-[var(--background)] p-3">
                  <label className="block text-xs text-[var(--muted)]">
                    {N.lumpName}
                    <input
                      value={lumpName}
                      maxLength={30}
                      placeholder={N.lumpNamePh}
                      onChange={(e) => setLumpName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-base font-semibold outline-none focus:border-[var(--primary)]"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-xs text-[var(--muted)]">
                      {N.lumpMonth}
                      <input
                        type="month"
                        value={lumpMonth}
                        onChange={(e) => setLumpMonth(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-base font-semibold outline-none focus:border-[var(--primary)]"
                      />
                    </label>

                    <label className="block text-xs text-[var(--muted)]">
                      {N.lumpAmount}
                      <input
                        inputMode="numeric"
                        value={lumpAmount}
                        onChange={(e) => setLumpAmount(e.target.value.replace(/[^\d]/g, ""))}
                        className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-base font-semibold outline-none focus:border-[var(--primary)]"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    disabled={!lumpMonth || !(Number(lumpAmount) > 0)}
                    onClick={() => {
                      update({
                        lumps: [
                          ...lumps,
                          { id: `l${lumps.length}-${lumpMonth}-${lumpAmount}`, name: lumpName.trim() || N.lumpTitle, month: lumpMonth, amount: Number(lumpAmount) },
                        ].sort((a, b) => a.month.localeCompare(b.month)),
                      });
                      setLumpOpen(false);
                    }}
                    className="w-full rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40"
                  >
                    {N.lumpSave}
                  </button>
                </div>
              )}

              {lumps.length > 0 && (
                <ul className="mt-3 divide-y divide-[var(--border)]">
                  {lumps.map((l) => (
                    <li key={l.id} className="flex items-center gap-3 py-2.5">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{l.name}</span>
                        <span className="block text-xs text-[var(--muted)]">
                          {new Date(`${l.month}-01T00:00:00`).toLocaleDateString(lang === "bn" ? "bn-BD-u-nu-latn" : "en-GB", { month: "long", year: "numeric" })}
                        </span>
                      </span>

                      <span className="text-sm font-bold text-[var(--primary)] [font-variant-numeric:tabular-nums]">{money(l.amount)}</span>

                      <button
                        type="button"
                        aria-label={N.lumpRemove}
                        onClick={() => update({ lumps: lumps.filter((x) => x.id !== l.id) })}
                        className="rounded-full p-1.5 text-[var(--muted)]"
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {lumps.length > 0 && result && !result.plan.never && !result.noLumps.never && result.noLumps.months > result.plan.months && (
                <p className="mt-2 text-sm font-semibold text-[var(--primary)]">
                  {fill(N.lumpWin, { n: fmt(result.noLumps.months - result.plan.months) })}
                </p>
              )}
            </section>
          )}

          {/* 5. every payment, when you want to look */}

          {debts.length > 0 && (
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)]">
              <button
                type="button"
                aria-expanded={planOpen}
                onClick={() => setPlanOpen(!planOpen)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
              >
                <span className="flex items-center gap-2 text-sm font-bold">
                  <CalendarDays size={17} aria-hidden="true" />
                  {N.allPay}
                </span>

                <ChevronDown size={18} aria-hidden="true" className={`transition ${planOpen ? "rotate-180" : ""}`} />
              </button>

              {planOpen && (
                <div className="border-t border-[var(--border)] px-4 pb-3">
                  <TrackTimeline
                    debts={debts}
                    extra={extra}
                    lumps={lumps}
                    strategy={strategy}
                    lang={lang}
                    money={money}
                    onPay={pay}
                    focusId={focusId}
                  />
                </div>
              )}
            </section>
          )}

          <p className="text-center text-[11px] text-[var(--muted)]">{t("dpDisclaimer")}</p>

          <div className="flex items-center justify-center gap-5 text-sm font-semibold text-[var(--primary)]">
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
          others={debts}
          extra={extra}
          strategy={strategy}
          lumps={lumps}
          onSaved={(newExtra, months) => {
            update({ extra: newExtra > 0 ? String(newExtra) : "", answer: "owe" });
            setAddedMsg(months > 0 ? SHEET2[lang].added.replace("{d}", dateIn(months, lang)) : "");
          }}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  );
}
