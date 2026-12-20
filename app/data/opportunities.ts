/* ==========================================
   MONEY OPPORTUNITIES (rules, no AI)

   Reads the person's own numbers and picks the next
   money steps that fit them. No comparing with other
   people and no class names. Every line comes from a
   plain rule.
========================================== */

import { getNetWorthNow } from "@/app/data/overview";
import { getDebts } from "@/app/data/netWorth";
import { getPortfolioSummary } from "@/app/data/investments";
import { buildMonthReport, monthKey, shiftMonth } from "@/app/data/reportData";
import { getTransactions } from "@/app/data/transactions";
import { formatCurrency } from "@/app/utils/currency";

export type Lang = "en" | "bn";

export type Step = {
  id: string;
  emoji: string;
  title: string;
  why: string;
  how: string[];
  cta: { href: string; label: string };
};

export type Picture = {
  hasData: boolean;
  cushionMonths: number | null;
  keptPct: number | null;
  owed: number;
};

export type Opportunities = {
  picture: Picture;
  focus: Step | null;
  more: Step[];
};

const pick = (lang: Lang, en: string, bn: string) => (lang === "bn" ? bn : en);
const one = (n: number) => (Math.round(n * 10) / 10).toLocaleString("en-US");

export function buildOpportunities(lang: Lang, now: Date = new Date()): Opportunities {
  const money = formatCurrency;
  const p = (en: string, bn: string) => pick(lang, en, bn);

  /* The last three months, only the ones with entries. */
  const month = monthKey(now);
  const reports = [0, -1, -2]
    .map((by) => buildMonthReport(shiftMonth(month, by), now))
    .filter((r) => r.income > 0 || r.spent > 0);

  const income = reports.reduce((s, r) => s + r.income, 0);
  const spent = reports.reduce((s, r) => s + r.spent, 0);
  const spendMonths = reports.filter((r) => r.spent > 0).length;
  const avgSpend = spendMonths > 0 ? spent / spendMonths : 0;
  const incomeMonths = reports.filter((r) => r.income > 0).length;
  const avgIncome = incomeMonths > 0 ? income / incomeMonths : 0;

  const cash = Math.max(getNetWorthNow().accounts, 0);
  const cushion = avgSpend > 0 ? cash / avgSpend : null;
  const keptPct = income > 0 ? Math.round(((income - spent) / income) * 100) : null;

  const debts = getDebts().filter((d) => d.amount > 0);
  const owed = debts.reduce((s, d) => s + d.amount, 0);
  const invested = getPortfolioSummary().current;

  const since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const recent = getTransactions().filter((t) => t.date.slice(0, 10) >= since).length;

  const hasData = reports.length > 0;
  const steps: Step[] = [];

  if (recent < 5) {
    steps.push({
      id: "track",
      emoji: "📝",
      title: p("Start with the basics: write down what comes in and goes out", "শুরু করুন হিসাব লেখা দিয়ে: কী আসছে, কী যাচ্ছে"),
      why: p(
        "Without a few weeks of entries, no plan can be trusted. It takes about a minute a day.",
        "কয়েক সপ্তাহের হিসাব না থাকলে কোনো পরিকল্পনা ভরসাযোগ্য হয় না। দিনে মাত্র এক মিনিট লাগে।"
      ),
      how: [
        p("Add today's income or expense", "আজকের আয় বা খরচ যোগ করুন"),
        p("Use quick add for tea, transport and bills", "চা, যাতায়াত ও বিলের জন্য দ্রুত যোগ ব্যবহার করুন"),
      ],
      cta: { href: "/add-expense", label: p("Add an entry", "এন্ট্রি যোগ করুন") },
    });
  }

  if (owed > 0) {
    steps.push({
      id: "debt",
      emoji: "🧾",
      title: p("Pay the costliest debt first", "সবচেয়ে ব্যয়বহুল ঋণ আগে শোধ করুন"),
      why: p(
        `You owe ${money(owed)}. Debt with interest quietly eats future income, so every taka paid early is a sure saving.`,
        `আপনার দেনা ${money(owed)}। সুদসহ ঋণ চুপচাপ ভবিষ্যতের আয় খেয়ে ফেলে, তাই আগে শোধ করা প্রতিটি টাকা নিশ্চিত সাশ্রয়।`
      ),
      how: [
        p("List each debt with its interest rate", "প্রতিটি ঋণ সুদের হারসহ লিখুন"),
        p("Pay the minimum on all, and extra on the highest rate", "সবগুলোর ন্যূনতম কিস্তি দিন, আর বেশি সুদেরটিতে অতিরিক্ত দিন"),
        p("Avoid new loans while you do this", "এই সময়ে নতুন ঋণ নেবেন না"),
      ],
      cta: { href: "/debt-plan", label: p("Open Debt free plan", "দেনামুক্ত পরিকল্পনা খুলুন") },
    });
  }

  if (cushion !== null && cushion < 1) {
    steps.push({
      id: "cushion1",
      emoji: "🛟",
      title: p("Build your first safety: one month of costs", "প্রথম সুরক্ষা গড়ুন: এক মাসের খরচ"),
      why: p(
        `Your savings cover about ${one(cushion)} months of costs. One bad month, like illness or lost work, can force a loan. One month of costs is the first wall.`,
        `আপনার জমানো টাকায় প্রায় ${one(cushion)} মাসের খরচ চলে। অসুখ বা কাজ হারানোর মতো একটা খারাপ মাস ঋণ নিতে বাধ্য করতে পারে। এক মাসের খরচ প্রথম দেয়াল।`
      ),
      how: [
        p("Make a goal named Emergency fund", "\"জরুরি তহবিল\" নামে একটি লক্ষ্য করুন"),
        p(`Set it to one month of spending: ${money(Math.round(avgSpend))}`, `অঙ্ক দিন এক মাসের খরচ: ${money(Math.round(avgSpend))}`),
        p("Keep it in a separate account you do not touch", "আলাদা অ্যাকাউন্টে রাখুন, হাত দেবেন না"),
      ],
      cta: { href: "/goals", label: p("Make the goal", "লক্ষ্য তৈরি করুন") },
    });
  }

  if (keptPct !== null && keptPct < 10) {
    steps.push({
      id: "save10",
      emoji: "🌱",
      title: p("Save the first 10% of every income", "প্রতিবার আয়ের প্রথম 10% সঞ্চয় করুন"),
      why:
        keptPct < 0
          ? p(
              "You spent more than you earned in recent months. Start by finding one cost to cut, then save from the first day of the month.",
              "সাম্প্রতিক মাসগুলোতে আয়ের চেয়ে বেশি খরচ হয়েছে। একটি খরচ কমানো দিয়ে শুরু করুন, তারপর মাসের শুরুতেই সঞ্চয় করুন।"
            )
          : p(
              `You kept about ${keptPct}% of income lately. Saving first and spending the rest works better than saving what is left.`,
              `সম্প্রতি আয়ের প্রায় ${keptPct}% জমেছে। যা বাঁচে তা জমানোর চেয়ে আগে জমিয়ে বাকিটা খরচ করা বেশি কার্যকর।`
            ),
      how: [
        p(`Decide 10% of income: about ${money(Math.round(avgIncome * 0.1))} a month`, `আয়ের 10% ঠিক করুন: মাসে প্রায় ${money(Math.round(avgIncome * 0.1))}`),
        p("Move it the day money arrives", "টাকা আসার দিনই সরিয়ে রাখুন"),
        p("Raise it by 1% every few months", "কয়েক মাস পরপর 1% বাড়ান"),
      ],
      cta: { href: "/money", label: p("Set a budget", "বাজেট ঠিক করুন") },
    });
  }

  if (cushion !== null && cushion >= 1 && cushion < 3) {
    steps.push({
      id: "cushion3",
      emoji: "🧱",
      title: p("Grow the cushion to three months of costs", "জরুরি তহবিল বাড়িয়ে তিন মাসের খরচ করুন"),
      why: p(
        `You are at ${one(cushion)} months now. Three months gives time to find new work or handle a family emergency without borrowing.`,
        `এখন ${one(cushion)} মাসের খরচ জমেছে। তিন মাস হলে ঋণ ছাড়াই নতুন কাজ খোঁজা বা পারিবারিক জরুরি অবস্থা সামলানো যায়।`
      ),
      how: [
        p("Add to your Emergency fund goal each month", "প্রতি মাসে জরুরি তহবিলের লক্ষ্যে যোগ করুন"),
        p("Use Recurring so it happens by itself", "নিয়মিত পাতায় সেট করুন, নিজে নিজেই হবে"),
      ],
      cta: { href: "/goals", label: p("Open Goals", "লক্ষ্য খুলুন") },
    });
  }

  if (keptPct !== null && keptPct >= 0 && keptPct < 20) {
    steps.push({
      id: "auto",
      emoji: "🔁",
      title: p("Make saving automatic", "সঞ্চয় স্বয়ংক্রিয় করুন"),
      why: p(
        "Saving that needs a decision every month usually stops. A fixed amount set once keeps going.",
        "প্রতি মাসে সিদ্ধান্ত নিয়ে সঞ্চয় করলে তা প্রায়ই থেমে যায়। একবার ঠিক করা নির্দিষ্ট অঙ্ক চলতেই থাকে।"
      ),
      how: [
        p("Pick a small fixed amount", "অল্প একটি নির্দিষ্ট অঙ্ক বেছে নিন"),
        p("Set it as a monthly recurring entry", "মাসিক নিয়মিত এন্ট্রি হিসেবে সেট করুন"),
        p("Review it every 6 months", "প্রতি 6 মাসে দেখে নিন"),
      ],
      cta: { href: "/recurring", label: p("Set it up", "সেট করুন") },
    });
  }

  if (cushion !== null && cushion >= 3 && owed === 0 && invested <= 0) {
    steps.push({
      id: "invest",
      emoji: "📈",
      title: p("Put extra savings to work, carefully", "বাড়তি সঞ্চয় সাবধানে কাজে লাগান"),
      why: p(
        "With three months saved you can start growing money slowly. Compare options like bank DPS, FDR and National Savings certificates before choosing.",
        "তিন মাসের খরচ জমে গেলে ধীরে ধীরে টাকা বাড়ানো শুরু করা যায়। বেছে নেওয়ার আগে ব্যাংকের ডিপিএস, এফডিআর ও সঞ্চয়পত্র তুলনা করুন।"
      ),
      how: [
        p("Check current rates and rules with the bank or the Directorate of National Savings", "ব্যাংক বা জাতীয় সঞ্চয় অধিদপ্তরে বর্তমান হার ও নিয়ম জেনে নিন"),
        p("Start small and spread across more than one option", "অল্প দিয়ে শুরু করুন, একাধিক জায়গায় ভাগ করুন"),
        p("Never put in money you may need within a year", "এক বছরের মধ্যে লাগতে পারে এমন টাকা ঢুকাবেন না"),
      ],
      cta: { href: "/calculators", label: p("Try the calculators", "ক্যালকুলেটর দেখুন") },
    });
  }

  if (cash > 0 && cushion !== null && cushion >= 1) {
    steps.push({
      id: "give",
      emoji: "🤲",
      title: p("Plan your zakat and giving", "যাকাত ও দানের পরিকল্পনা করুন"),
      why: p(
        "If your savings stay above the nisab for a year, zakat is due. Knowing early makes it easy to set aside.",
        "সঞ্চয় এক বছর নিসাবের ওপরে থাকলে যাকাত ফরজ হয়। আগে থেকে জানলে আলাদা করে রাখা সহজ।"
      ),
      how: [
        p("Check the nisab value on the Zakat page", "যাকাত পাতায় নিসাবের মান দেখুন"),
        p("Set a reminder for your zakat date", "যাকাতের তারিখের জন্য রিমাইন্ডার দিন"),
      ],
      cta: { href: "/zakat", label: p("Open Zakat", "যাকাত খুলুন") },
    });
  }

  return {
    picture: { hasData, cushionMonths: cushion, keptPct, owed },
    focus: steps[0] ?? null,
    more: steps.slice(1, 4),
  };
}
