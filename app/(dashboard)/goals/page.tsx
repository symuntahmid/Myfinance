"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import { accountName, getAccounts } from "@/app/data/accounts";
import AddGoalModal from "@/app/components/AddGoalModal";
import EditGoalModal from "@/app/components/EditGoalModal";
import AddMoneyModal from "@/app/components/AddMoneyModal";
import CoverImage from "@/app/components/CoverImage";
import QuickAddSheet from "@/app/components/QuickAddSheet";
import {
  GOAL_TERMS,
  deleteGoal,
  getGoals,
  isLinked,
  monthsLeft,
  goalPlan,
  type GoalStatus,
  termOf,
  type Goal,
  type GoalTerm,
} from "@/app/data/goals";

const TEXT = {
  short: ["gtShort", "gtShortRange", "gtEmptyShort"],
  medium: ["gtMedium", "gtMediumRange", "gtEmptyMedium"],
  long: ["gtLong", "gtLongRange", "gtEmptyLong"],
} as const;

const percent = (saved: number, target: number) =>
  target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;

const GOAL_TEXT = {
  en: {
    ahead: "Ahead",
    onTrack: "On track",
    risk: "Behind",
    late: "Past due",
    days: "{n} days left",
    byDue: "{x} needed by the due date",
    finish: "At your pace: done by {d}",
    riskHint: "Save a little more to reach it on time.",
    saveMore: "Save more",
    update: "Update saved amount",
    kept: "Kept in {a}",
    manual: "You update this one yourself",
  },
  bn: {
    ahead: "এগিয়ে",
    onTrack: "ঠিক পথে",
    risk: "পিছিয়ে",
    late: "মেয়াদ শেষ",
    days: "আর {n} দিন",
    byDue: "মেয়াদের মধ্যে {x} লাগবে",
    finish: "এই গতিতে শেষ হবে {d}",
    riskHint: "সময়মতো পৌঁছাতে একটু বেশি জমান।",
    saveMore: "আরও জমান",
    update: "জমার অঙ্ক আপডেট",
    kept: "{a}-এ জমা আছে",
    manual: "এটি আপনি নিজে আপডেট করেন",
  },
} as const;

const STATUS_STYLE: Partial<Record<GoalStatus, string>> = {
  ahead: "bg-[var(--success)]/15 text-[var(--success)]",
  onTrack: "bg-[var(--primary)]/12 text-[var(--primary)]",
  risk: "bg-[var(--gold-soft)] text-[var(--foreground)]",
  late: "bg-[var(--gold-soft)] text-[var(--foreground)]",
};

export default function GoalsPage() {
  const { t, language } = useLanguage();

  const [goals, setGoals] = useState<Goal[]>([]);
  const [tab, setTab] = useState<GoalTerm | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [adding, setAdding] = useState<Goal | null>(null);
  const [transferTo, setTransferTo] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);

  const [, bump] = useState(0);

  useEffect(() => {
    const refresh = () => setGoals(getGoals());
    const money = () => bump((v) => v + 1);

    refresh();

    window.addEventListener("goalsUpdated", refresh);
    window.addEventListener("accountsUpdated", refresh);
    window.addEventListener("transactionsUpdated", refresh);
    window.addEventListener("currencyUpdated", money);
    window.addEventListener("languageUpdated", money);

    return () => {
      window.removeEventListener("goalsUpdated", refresh);
      window.removeEventListener("accountsUpdated", refresh);
      window.removeEventListener("transactionsUpdated", refresh);
      window.removeEventListener("currencyUpdated", money);
      window.removeEventListener("languageUpdated", money);
    };
  }, []);

  const num = (value: number) =>
    value.toLocaleString("en-US");

  const byTerm = useMemo(() => {
    const map: Record<GoalTerm, Goal[]> = { short: [], medium: [], long: [] };

    goals.forEach((goal) => map[termOf(goal)].push(goal));

    // Nearest date first, goals without a date last.
    GOAL_TERMS.forEach((term) =>
      map[term].sort(
        (a, b) =>
          (a.targetDate ? new Date(a.targetDate).getTime() : Infinity) -
          (b.targetDate ? new Date(b.targetDate).getTime() : Infinity)
      )
    );

    return map;
  }, [goals]);

  // Open on the first part that has something in it.
  const active: GoalTerm =
    tab ?? GOAL_TERMS.find((term) => byTerm[term].length > 0) ?? "short";

  const list = byTerm[active];
  const target = list.reduce((sum, g) => sum + g.targetAmount, 0);
  const saved = list.reduce(
    (sum, g) => sum + Math.min(g.savedAmount, g.targetAmount),
    0
  );

  const gx = GOAL_TEXT[language === "bn" ? "bn" : "en"];

  const timeText = (goal: Goal) => {
    const days = goalPlan(goal).daysLeft;

    if (days === null) return t("gtNoDate");
    if (days < 0) return t("gtPastDue");
    if (days === 0) return t("gtDueNow");
    if (days <= 45) return gx.days.replace("{n}", num(days));

    const months = monthsLeft(goal.targetDate) ?? 0;

    return months >= 12
      ? `${num(Math.round((months / 12) * 10) / 10)} ${
          language === "bn" ? "বছর" : "yr"
        }`
      : t("gtMonthsLeft", { n: num(Math.max(months, 1)) });
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Green top: the title and how far this part is */}
      <header className="relative isolate -mx-4 -mt-5 overflow-hidden rounded-b-[32px] bg-[var(--forest)] px-4 pb-16 pt-5 text-[var(--on-forest)] sm:-mx-6 lg:mx-0 lg:mt-0 lg:rounded-[32px]">
        <CoverImage />

        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[26px] font-bold tracking-tight text-white">{t("goalsTitle")}</h1>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white active:scale-95"
          >
            <Plus size={16} />
            {t("addGoal")}
          </button>
        </div>

        {list.length > 0 ? (
          <div className="mt-5">
            <p className="text-sm text-white/75">{t(TEXT[active][0])}</p>

            <p className="mt-1 flex items-baseline gap-2 text-[40px] font-bold leading-none tracking-tight text-white [font-variant-numeric:tabular-nums]">
              {formatCurrency(saved)}
              <span className="text-base font-medium text-white/75">
                / {formatCurrency(target)}
              </span>
            </p>

            <div className="mt-4 h-1.5 rounded-full bg-white/20">
              <div
                className="h-1.5 rounded-full bg-[var(--gold)]"
                style={{ width: `${percent(saved, target)}%` }}
              />
            </div>

            <p className="mt-2 text-xs text-white/75">
              {num(percent(saved, target))}% · {t("gtGoalsCount", { n: num(list.length) })}
            </p>
          </div>
        ) : (
          <p className="mb-2 mt-3 text-sm text-white/75">{t("goalsSubtitle")}</p>
        )}
      </header>

      {/* The three parts */}

      <div className="relative -mt-9 grid grid-cols-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-[0_6px_18px_rgba(14,59,43,.14)]">
        {GOAL_TERMS.map((term) => {
          const items = byTerm[term];
          const on = term === active;

          return (
            <button
              key={term}
              type="button"
              onClick={() => setTab(term)}
              aria-pressed={on}
              className={`rounded-xl px-2 py-2.5 text-center transition ${
                on ? "bg-[var(--forest)] text-[var(--on-forest)]" : ""
              }`}
            >
              <span className="block text-sm font-bold">{t(TEXT[term][0])}</span>

              <span className={`block text-[11px] ${on ? "opacity-80" : "text-[var(--muted)]"}`}>
                {t(TEXT[term][1])}
              </span>

              <span className={`mt-1 block text-xs font-semibold ${on ? "" : "text-[var(--primary)]"}`}>
                {t("gtGoalsCount", { n: num(items.length) })}
              </span>
            </button>
          );
        })}
      </div>

      {/* Goals */}

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-6 text-center">
          <p className="text-sm text-[var(--muted)]">{t(TEXT[active][2])}</p>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="mt-4 rounded-full bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white"
          >
            {t("gtAddHere")}
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {list.map((goal) => {
            const pct = percent(goal.savedAmount, goal.targetAmount);
            const done = goal.savedAmount >= goal.targetAmount;
            const plan = goalPlan(goal);
            const monthly = plan.perMonth;
            const showStatus = !done && STATUS_STYLE[plan.status];
            const linkedAccount = isLinked(goal)
              ? getAccounts().find((item) => item.id === goal.accountId)
              : undefined;

            return (
              <li
                key={goal.id}
                className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--tile,var(--background))] text-2xl">
                    {goal.emoji}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{goal.title}</p>

                    <p className="text-xs text-[var(--muted)]">
                      {timeText(goal)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-bold text-[var(--primary)]">
                      {done ? "✓" : `${num(pct)}%`}
                    </p>

                    {showStatus && (
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[plan.status]}`}
                      >
                        {gx[plan.status as "ahead" | "onTrack" | "risk" | "late"]}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label={t("goalOptions")}
                    onClick={() =>
                      setMenuId(menuId === goal.id ? null : goal.id)
                    }
                    className="-mr-1 rounded-full p-1 text-[var(--muted)]"
                  >
                    <MoreVertical size={18} />
                  </button>
                </div>

                {menuId === goal.id && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setMenuId(null)}
                    />

                    <div className="absolute right-3 top-12 z-20 w-40 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(goal);
                          setMenuId(null);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-sm"
                      >
                        <Pencil size={16} />
                        {t("editGoal")}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuId(null);

                          if (confirm(t("deleteGoalConfirm"))) {
                            deleteGoal(goal.id);
                          }
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-red-600"
                      >
                        <Trash2 size={16} />
                        {t("deleteGoal")}
                      </button>
                    </div>
                  </>
                )}

                <div className="mt-3 h-2 rounded-full bg-[var(--border)]">
                  <div
                    className="h-2 rounded-full"
                    style={{
                      width: `${pct}%`,
                      background:
                        !done && (plan.status === "risk" || plan.status === "late")
                          ? "var(--gold)"
                          : "var(--primary)",
                    }}
                  />
                </div>

                <p className="mt-2 text-xs text-[var(--muted)]">
                  {t("savedOf", {
                    saved: formatCurrency(goal.savedAmount),
                    target: formatCurrency(goal.targetAmount),
                  })}
                </p>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  {linkedAccount
                    ? `${linkedAccount.emoji} ${gx.kept.replace("{a}", accountName(linkedAccount, language === "bn" ? "bn" : "en"))}`
                    : `✍️ ${gx.manual}`}
                </p>

                {monthly > 0 && (
                  <p className="mt-1 text-xs font-semibold text-[var(--foreground)]">
                    {t("gtPerMonth", { amount: formatCurrency(monthly) })}
                  </p>
                )}

                {!done && monthly === 0 && plan.dueTotal > 0 && (plan.daysLeft ?? -1) >= 0 && (
                  <p className="mt-1 text-xs font-semibold text-[var(--foreground)]">
                    {gx.byDue.replace("{x}", formatCurrency(plan.dueTotal))}
                  </p>
                )}

                {!done && plan.finish && plan.status !== "late" && (
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {gx.finish.replace(
                      "{d}",
                      plan.finish.toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      })
                    )}
                    {plan.status === "risk" ? ` · ${gx.riskHint}` : ""}
                  </p>
                )}

                {done ? (
                  <p className="mt-3 text-xs font-semibold text-[var(--primary)]">
                    ✨ {t("goalReached")}
                  </p>
                ) : (
                  <div className="mt-3 flex gap-2">
                    {linkedAccount ? (
                      <button
                        type="button"
                        onClick={() => setTransferTo(linkedAccount.source)}
                        className="flex-1 rounded-full bg-[var(--primary)] py-2 text-sm font-semibold text-white"
                      >
                        {gx.saveMore}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAdding(goal)}
                        className="flex-1 rounded-full bg-[var(--primary)] py-2 text-sm font-semibold text-white"
                      >
                        {gx.update}
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {active === "long" && (
        <Link
          href="/profile"
          className="block rounded-2xl bg-[var(--gold-soft)] px-4 py-3 text-sm font-semibold"
        >
          {t("gtLifeLink")}
        </Link>
      )}

      <AddGoalModal open={addOpen} onClose={() => setAddOpen(false)} />

      <EditGoalModal
        open={editing !== null}
        goal={editing}
        onClose={() => setEditing(null)}
      />

      <AddMoneyModal
        open={adding !== null}
        goal={adding}
        onClose={() => setAdding(null)}
      />

      <QuickAddSheet
        open={transferTo !== null}
        onClose={() => setTransferTo(null)}
        initialTransferTo={transferTo ?? undefined}
      />
    </div>
  );
}
