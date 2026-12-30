"use client";

import { useCountUp } from "@/app/components/useCountUp";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CalendarClock, Flame } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import HeroChart from "@/app/components/HeroChart";
import { buildCoach, type CoachState } from "@/app/data/coach";
import { getNetWorthNow } from "@/app/data/overview";
import { recordSnapshot } from "@/app/data/netWorth";
import { getLiveStreak } from "@/app/data/dailyJourney";
import InvestmentBubbles from "@/app/components/InvestmentBubbles";
import { getInvestments, type Investment } from "@/app/data/investments";
import { getBills, sortedStatuses } from "@/app/data/bills";
import { getSummary, getTransactions } from "@/app/data/transactions";
import { buildNetWorthSeries, type SeriesPoint } from "@/app/data/netWorthSeries";
import { monthOfDate, todayLocal } from "@/app/utils/date";

const TEXT = {
  en: {
    flow: "Cash flow",
    saving: "Left over this month",
    flowOver: "Spent more than earned",
    income: "Income",
    spent: "Spent",
    net: "Net worth",
    month: "This month",
    invest: "Investments",
    kept: "Kept {x} · {p}% of income",
    over: "Over by {x}",
    nothing: "Add your first entry to see this.",
    days: "{n}d",
    lakh: "L",
    crore: "Cr",
  },
  bn: {
    flow: "ক্যাশ ফ্লো",
    saving: "এই মাসে বাঁচছে",
    flowOver: "আয়ের চেয়ে বেশি খরচ",
    income: "আয়",
    spent: "খরচ",
    net: "নিট সম্পদ",
    month: "এই মাস",
    invest: "বিনিয়োগ",
    kept: "জমেছে {x} · আয়ের {p}%",
    over: "{x} বেশি খরচ",
    nothing: "প্রথম এন্ট্রি দিলে এটি দেখা যাবে।",
    days: "{n} দিন",
    lakh: "লাখ",
    crore: "কোটি",
  },
} as const;

type State = {
  worth: number;
  series: SeriesPoint[];
  streak: number;
  due: number;
  coach: CoachState;
  income: number;
  expense: number;
  investments: Investment[];
  months: Month[];
};

type Month = { key: string; short: string; full: string; income: number; expense: number };

/* The last six months, oldest first, with what came in and what went out. */
function lastSixMonths(entries: ReturnType<typeof getTransactions>, lang: "en" | "bn"): Month[] {
  const loc = lang === "bn" ? "bn-BD-u-nu-latn" : "en-US";
  const [year, month] = todayLocal().split("-").map(Number);
  const out: Month[] = [];

  for (let back = 5; back >= 0; back -= 1) {
    const first = new Date(year, month - 1 - back, 1);
    const key = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}`;
    let income = 0;
    let expense = 0;

    for (const entry of entries) {
      if (String(entry.date).slice(0, 7) !== key) continue;
      if (entry.type === "Income") income += entry.amount;
      if (entry.type === "Expense") expense += entry.amount;
    }

    out.push({
      key,
      short: first.toLocaleDateString(loc, { month: "short" }),
      full: first.toLocaleDateString(loc, { month: "long", year: "numeric" }),
      income,
      expense,
    });
  }

  return out;
}

const chip =
  "flex h-8 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs font-semibold text-[var(--foreground)]";

export default function HomeHero() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];

  const [state, setState] = useState<State | null>(null);
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState(5);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const refresh = () => {
      const worth = getNetWorthNow().netWorth;

      recordSnapshot(monthOfDate(todayLocal()), worth);

      const summary = getSummary();

      setState({
        worth,
        series: buildNetWorthSeries(worth, getTransactions()),
        streak: getLiveStreak(),
        due: sortedStatuses(getBills(), new Date()).filter(
          (item) => item.state === "overdue" || item.state === "today"
        ).length,
        coach: buildCoach(lang),
        income: summary.income,
        expense: summary.expense,
        investments: getInvestments(),
        months: lastSixMonths(getTransactions(), lang),
      });
    };

    refresh();

    const events = [
      "accountsUpdated",
      "transactionsUpdated",
      "goalsUpdated",
      "debtsUpdated",
      "investmentsUpdated",
      "currencyUpdated",
      "languageUpdated",
      "player-updated",
      "dailyJourneyUpdated",
      "billsUpdated",
    ];

    events.forEach((e) => window.addEventListener(e, refresh));

    return () =>
      events.forEach((e) => window.removeEventListener(e, refresh));
  }, [lang]);

  const flowMonth = state ? (state.months[picked] ?? state.months[state.months.length - 1]) : null;
  const flowShown = useCountUp(flowMonth ? Math.abs(flowMonth.income - flowMonth.expense) : 0);
  const worthShown = useCountUp(state ? state.worth : 0);

  if (!state) return null;

  const loc = "en-US";
  const num = (value: number) => value.toLocaleString(loc);

  const { coach, income, expense } = state;
  const hasData = income > 0 || expense > 0 || coach.cash > 0;

  const first = state.series[0];
  const last = state.series[state.series.length - 1];
  const diff = first && last ? last.value - first.value : 0;
  const trend = state.series.length >= 2 && diff !== 0;

  /* Cash flow card: the picked month, and the six-month bars. */
  const isNow = picked === state.months.length - 1;
  const shown = state.months[picked] ?? state.months[state.months.length - 1];
  const flowNet = shown.income - shown.expense;
  const barMax = Math.max(...state.months.flatMap((m) => [m.income, m.expense]), 1);
  const barPx = (value: number) => (value > 0 ? Math.max(3, Math.round((value / barMax) * 46)) : 2);

  /* Long amounts get shortened so the two pills never push the card wider. */
  const short = (value: number) => {
    if (value >= 10_000_000) return `${(value / 10_000_000).toFixed(1)} ${x.crore}`;
    if (value >= 100_000) return `${(value / 100_000).toFixed(1)} ${x.lakh}`;

    return formatCurrency(value);
  };

  const biggest = Math.max(income, expense, 1);
  const kept = income - expense;

  const go = (index: number) => {
    const el = scroller.current;

    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  };

  const slide = "w-full shrink-0 snap-center";
  const label = "text-sm font-medium text-[var(--muted)]";
  const big =
    "text-[30px] font-semibold leading-none tracking-tight [font-variant-numeric:tabular-nums]";

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] pb-2.5 pt-3.5">
      <div className="relative">
        <div className="absolute right-3.5 top-0 z-10 flex items-center gap-2">
          <Link href="/reminders" aria-label="Reminders" className={chip}>
            <CalendarClock size={14} className="text-[var(--muted)]" />
            {state.due > 0 && <span className="text-[var(--sun)]">{num(state.due)}</span>}
          </Link>

          <span className={chip}>
            <Flame size={14} className="text-[var(--sun)]" />
            {num(state.streak)}
          </span>
        </div>

        <div
          ref={scroller}
          onScroll={(e) => {
            const el = e.currentTarget;

            setPage(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
          }}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* 1. Cash flow: this month's net and six months of bars */}
          <div className={`${slide} h-[150px] px-3.5`}>
            <p className={`${label} flex h-8 items-center`}>
              {isNow && shown.income + shown.expense > 0
                ? flowNet >= 0
                  ? x.saving
                  : x.flowOver
                : `${x.flow} · ${isNow ? x.month : shown.full}`}
            </p>

            <div className="flex items-center justify-between gap-2">
              <p className={`${big} text-[26px] ${flowNet < 0 ? "text-[var(--foreground)]" : ""}`}>
                {flowNet < 0 ? "-" : ""}
                {formatCurrency(Math.abs(flowShown))}
              </p>

              <div className="flex shrink-0 items-center gap-1 text-[11px] font-semibold [font-variant-numeric:tabular-nums]">
                <span className="rounded-full bg-[var(--success)]/12 px-2 py-0.5 text-[var(--success)]">
                  +{short(shown.income)}
                </span>
                <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-red-600">-{short(shown.expense)}</span>
              </div>
            </div>

            <div className="mt-1.5 grid grid-cols-6 gap-1">
              {state.months.map((m, index) => {
                const on = index === picked;

                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setPicked(index)}
                    aria-label={m.full}
                    aria-pressed={on}
                    className={`flex flex-col items-center rounded-lg pt-0.5 ${on ? "bg-[var(--background)]" : ""}`}
                  >
                    <span className="flex h-[48px] items-end gap-[3px]">
                      <span
                        className="w-2 rounded-t-sm"
                        style={{
                          height: barPx(m.income),
                          background: m.income > 0 ? "var(--success)" : "var(--border)",
                        }}
                      />
                      <span
                        className="w-2 rounded-t-sm"
                        style={{
                          height: barPx(m.expense),
                          background: m.expense > 0 ? "#ef4444" : "var(--border)",
                        }}
                      />
                    </span>

                    <span
                      className={`mt-0.5 text-[10px] leading-3 ${
                        on ? "font-bold text-[var(--foreground)]" : "text-[var(--muted)]"
                      }`}
                    >
                      {m.short}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Net worth */}
          <div className={`${slide} h-[150px] px-3.5`}>
            <p className={`${label} flex h-8 items-center`}>{x.net}</p>

            <div className="mt-1 flex items-end justify-between gap-3">
              <p className={big}>{formatCurrency(worthShown)}</p>

              {trend && (
                <span
                  className={`mb-0.5 shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${
                    diff > 0
                      ? "bg-[var(--success)]/12 text-[var(--success)]"
                      : "bg-red-500/10 text-red-600"
                  }`}
                >
                  {diff > 0 ? "+" : "-"}
                  {formatCurrency(Math.abs(diff))} ·{" "}
                  {x.days.replace("{n}", num(state.series.length - 1))}
                </span>
              )}
            </div>

            <HeroChart series={state.series} bn={lang === "bn"} compactH={50} />
          </div>

          {/* 3. This month */}
          <div className={`${slide} h-[150px] px-3.5`}>
            <p className={`${label} flex h-8 items-center`}>{x.month}</p>

            {!hasData ? (
              <p className="mt-3 text-sm text-[var(--muted)]">{x.nothing}</p>
            ) : (
              <>
                <div className="mt-1 space-y-2">
                  {(
                    [
                      [x.income, income, "var(--success)"],
                      [x.spent, expense, "#ef4444"],
                    ] as const
                  ).map(([name, value, color]) => (
                    <div key={name} className="flex items-center gap-3 text-xs">
                      <span className="w-12 shrink-0 text-[var(--muted)]">{name}</span>

                      <span className="h-2 flex-1 rounded-full bg-[var(--border)]">
                        <span
                          className="block h-2 rounded-full"
                          style={{ width: `${Math.round((value / biggest) * 100)}%`, background: color }}
                        />
                      </span>

                      <span className="w-20 shrink-0 text-right font-semibold [font-variant-numeric:tabular-nums]">
                        {formatCurrency(value)}
                      </span>
                    </div>
                  ))}
                </div>

                <p
                  className={`mt-3 text-sm font-semibold ${
                    kept >= 0 ? "text-[var(--success)]" : "text-red-600"
                  }`}
                >
                  {kept >= 0
                    ? x.kept
                        .replace("{x}", formatCurrency(kept))
                        .replace("{p}", num(income > 0 ? Math.round((kept / income) * 100) : 0))
                    : x.over.replace("{x}", formatCurrency(-kept))}
                </p>
              </>
            )}
          </div>

          {/* 4. Investments, as a bubble map */}
          <div className={`${slide} h-[150px] px-3.5`}>
            <p className={`${label} flex h-8 items-center`}>{x.invest}</p>

            <InvestmentBubbles items={state.investments} lang={lang} />
          </div>
        </div>
      </div>

      <div className="mt-1 flex justify-center gap-1.5">
        {[0, 1, 2, 3].map((index) => (
          <button
            key={index}
            type="button"
            onClick={() => go(index)}
            aria-label={`Card ${index + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              page === index ? "w-4 bg-[var(--foreground)]" : "w-1.5 bg-[var(--border)]"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
