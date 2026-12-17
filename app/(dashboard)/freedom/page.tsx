"use client";

import PageHeader from "@/app/components/PageHeader";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import {
  buildFreedomPath,
  type FreedomPath,
  type PathStep,
  type StepId,
} from "@/app/data/freedomPath";
import {
  computeRule,
  setBucket,
  TARGETS,
  type Bucket,
  type RuleResult,
} from "@/app/data/budgetRule";
import { quickExpenseCategories } from "@/app/data/quickAdd";
import { RiverScene } from "@/app/components/freedom/RiverArt";

const HREF: Record<StepId, string> = {
  track: "/dashboard",
  plan: "/money",
  starter: "/accounts",
  debt: "/debt-plan",
  safety: "/accounts",
  invest: "/investments",
  freedom: "/profile",
};

const fillText = (text: string, vars: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? "");

const EVENTS = [
  "transactionsUpdated",
  "planUpdated",
  "debtsUpdated",
  "accountsUpdated",
  "investmentsUpdated",
  "lifeGoalsUpdated",
  "budgetRuleUpdated",
  "currencyUpdated",
  "languageUpdated",
];

export default function FreedomPage() {
  const { t, language } = useLanguage();

  const [path, setPath] = useState<FreedomPath | null>(null);
  const [rule, setRule] = useState<RuleResult | null>(null);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setPath(buildFreedomPath());
      setRule(computeRule());
      setReady(true);
    };

    refresh();

    EVENTS.forEach((name) => window.addEventListener(name, refresh));

    return () =>
      EVENTS.forEach((name) => window.removeEventListener(name, refresh));
  }, []);

  const num = (value: number) =>
    value.toLocaleString("en-US", {
      maximumFractionDigits: 1,
    });

  const titleOf = (id: StepId) =>
    t(
      ({
        track: "fpTrackTitle",
        plan: "fpPlanTitle",
        starter: "fpStarterTitle",
        debt: "fpDebtTitle",
        safety: "fpSafetyTitle",
        invest: "fpInvestTitle",
        freedom: "fpFreedomTitle",
      } as const)[id]
    );

  const hintOf = (step: PathStep) => {
    switch (step.id) {
      case "track":
        return t("fpTrackHint", {
          n: num(Math.min(step.value, step.target)),
          total: num(step.target),
        });
      case "plan":
        return t("fpPlanHint");
      case "starter":
      case "safety":
        return t("fpRunwayHint", { n: num(step.value) });
      case "debt":
        return step.done
          ? t("fpDebtFree")
          : t("fpDebtHint", { amount: formatCurrency(step.value) });
      case "invest":
        return t("fpInvestHint");
      case "freedom":
        return step.target > 0
          ? t("fpFreedomHint", {
              n: num(step.value),
              amount: formatCurrency(step.target),
            })
          : t("fpFreedomSet");
    }
  };

  const labelOf = (raw: string) => {
    const found = quickExpenseCategories.find((c) => c.value === raw);

    return found
      ? `${found.emoji} ${found[language]}`
      : raw;
  };

  if (!ready || !path) return null;

  const pct = (value: number, income: number) =>
    income > 0 ? Math.round((value / income) * 100) : 0;

  const bars: {
    id: "needs" | "wants" | "savings";
    label: string;
    value: number;
    color: string;
  }[] = rule
    ? [
        { id: "needs", label: t("brNeeds"), value: rule.needs, color: "#2E8B6A" },
        { id: "wants", label: t("brWants"), value: rule.wants, color: "#E0772F" },
        {
          id: "savings",
          label: t("brSavings"),
          value: Math.max(rule.savings, 0),
          color: "#C8962E",
        },
      ]
    : [];

  const doneCount = path.steps.filter((x) => x.done).length;
  const current = path.steps.find((x) => x.id === path.currentId);
  const journey = Math.min(
    (doneCount + (current ? current.progress / 100 : 0)) / Math.max(path.total, 1),
    1
  );

  const NEXT = {
    en: { next: "Your next step", go: "Do this now", all: "All steps", done: "{a} of {b} done" },
    bn: { next: "আপনার পরের ধাপ", go: "এখনই করুন", all: "সব ধাপ", done: "{b} এর মধ্যে {a} শেষ" },
  }[language === "bn" ? "bn" : "en"];

  const pcts = rule
    ? bars.map((bar) => ({ ...bar, actual: pct(bar.value, rule.income) }))
    : [];
  const pctSum = Math.max(pcts.reduce((sum, bar) => sum + bar.actual, 0), 100);

  return (
    <div className="space-y-3 pb-24">
      <PageHeader title={t("fpTitle")} />

      {/* The river: how far you have come */}

      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <RiverScene progress={journey} />

        <div className="space-y-2 px-4 py-3">
          <p className="text-sm font-semibold">
            {path.currentId
              ? t("fpStepOf", {
                  n: num(path.steps.findIndex((x) => x.id === path.currentId) + 1),
                  total: num(path.total),
                })
              : t("fpAllDone")}
          </p>

          <div className="flex gap-1.5">
            {path.steps.map((step) => (
              <span
                key={step.id}
                className={`h-1.5 flex-1 rounded-full ${
                  step.done ? "bg-[var(--primary)]" : "bg-[var(--border)]"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* One next step, one button */}

      {current && (
        <section className="space-y-3 rounded-2xl border-2 border-[var(--gold)] bg-[var(--gold-soft)] p-4">
          <p className="text-xs font-semibold text-[var(--muted)]">{NEXT.next}</p>

          <div>
            <p className="text-lg font-bold">{titleOf(current.id)}</p>
            <p className="text-sm text-[var(--muted)]">{hintOf(current)}</p>
          </div>

          {current.progress > 0 && (
            <span className="block h-1.5 rounded-full bg-[var(--border)]">
              <span
                className="block h-1.5 rounded-full bg-[var(--primary)]"
                style={{ width: `${current.progress}%` }}
              />
            </span>
          )}

          <Link
            href={HREF[current.id]}
            className="block rounded-full bg-[var(--primary)] px-5 py-3 text-center text-base font-bold text-white"
          >
            {NEXT.go}
          </Link>
        </section>
      )}

      {/* All steps, tucked away */}

      <details className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        <summary className="cursor-pointer px-4 py-3 text-sm font-bold">
          {NEXT.all} · {fillText(NEXT.done, { a: num(doneCount), b: num(path.total) })}
        </summary>

        <ol>
          {path.steps.map((step, index) => {
            const isCurrent = step.id === path.currentId;

            return (
              <li key={step.id} className="border-t border-[var(--border)]">
                <Link
                  href={HREF[step.id]}
                  className={`flex items-center gap-3 px-4 py-3 ${
                    isCurrent ? "bg-[var(--gold-soft)]" : ""
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      step.done
                        ? "bg-[var(--primary)] text-white"
                        : "border border-[var(--border)] text-[var(--muted)]"
                    }`}
                  >
                    {step.done ? <Check size={16} /> : num(index + 1)}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{titleOf(step.id)}</span>

                    <span className="block text-xs text-[var(--muted)]">{hintOf(step)}</span>
                  </span>

                  <ChevronRight size={16} className="text-[var(--muted)]" />
                </Link>
              </li>
            );
          })}
        </ol>
      </details>

      {/* 50/30/20 as one bar */}

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">{t("brTitle")}</h2>
            <p className="text-xs text-[var(--muted)]">{t("brSubtitle")}</p>
          </div>

          {rule && (
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="shrink-0 text-xs font-semibold text-[var(--primary)]"
            >
              {t("brSortTitle")}
            </button>
          )}
        </div>

        {!rule ? (
          <p className="py-4 text-sm text-[var(--muted)]">{t("brNoIncome")}</p>
        ) : (
          <>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-[var(--border)]">
              {pcts.map((bar) => (
                <span
                  key={bar.id}
                  style={{
                    width: `${(Math.min(bar.actual, 100) / pctSum) * 100}%`,
                    background: bar.color,
                  }}
                />
              ))}
            </div>

            <ul className="mt-3 space-y-1.5">
              {pcts.map((bar) => (
                <li key={bar.id} className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex items-center gap-2 font-semibold">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: bar.color }} />
                    {bar.label}
                  </span>

                  <span className="text-[var(--muted)]">
                    {formatCurrency(bar.value)} · {num(bar.actual)}% ·{" "}
                    {t("brTarget", { n: num(TARGETS[bar.id]) })}
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-4 rounded-xl bg-[var(--background)] px-3 py-2 text-xs">
              {rule.suggestion
                ? t("brSuggest", {
                    amount: formatCurrency(rule.suggestion.cut),
                    category: labelOf(rule.suggestion.raw),
                  })
                : t("brOnTrack")}
            </p>

            {editing && (
              <ul className="mt-3 divide-y divide-[var(--border)]">
                {rule.rows.map((row) => (
                  <li
                    key={row.raw}
                    className="flex items-center justify-between gap-3 py-2 text-sm"
                  >
                    <span className="min-w-0 truncate">{labelOf(row.raw)}</span>

                    <span className="flex shrink-0 overflow-hidden rounded-full border border-[var(--border)] text-xs font-semibold">
                      {(["needs", "wants"] as Bucket[]).map((bucket) => (
                        <button
                          key={bucket}
                          type="button"
                          onClick={() => setBucket(row.raw, bucket)}
                          className={`px-3 py-1 ${
                            row.bucket === bucket
                              ? "bg-[var(--primary)] text-white"
                              : "text-[var(--muted)]"
                          }`}
                        >
                          {bucket === "needs" ? t("brTagNeed") : t("brTagWant")}
                        </button>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
    </div>
  );
}
