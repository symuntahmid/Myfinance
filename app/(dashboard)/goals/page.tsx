"use client";

import PageHeader, { headerButton } from "@/app/components/PageHeader";
import EmptyState from "@/app/components/EmptyState";
import GoalClimber from "@/app/components/GoalClimber";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import { accountName, getAccounts } from "@/app/data/accounts";
import AddGoalModal from "@/app/components/AddGoalModal";
import EditGoalModal from "@/app/components/EditGoalModal";
import AddMoneyModal from "@/app/components/AddMoneyModal";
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
    closest: "Closest to done",
    toGo: "{x} to go",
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
    closest: "সবচেয়ে কাছাকাছি",
    toGo: "আর {x} বাকি",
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
  const [openId, setOpenId] = useState<string | null>(null);

  const [, bump] = useState(0);
  const [celebrate, setCelebrate] = useState<Goal | null>(null);
  const doneIds = useRef<Set<string> | null>(null);

  useEffect(() => {
    const refresh = () => {
      const next = getGoals();
      const doneNow = new Set(next.filter((g) => g.targetAmount > 0 && g.savedAmount >= g.targetAmount).map((g) => g.id));

      // After the first load, a goal that just reached its target gets a small celebration.
      if (doneIds.current) {
        const fresh = next.find((g) => doneNow.has(g.id) && !doneIds.current?.has(g.id));
        if (fresh) setCelebrate(fresh);
      }

      doneIds.current = doneNow;
      setGoals(next);
    };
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

  const ring = (pct: number, size: number, color: string, track: string, children: React.ReactNode) => (
    <span className="relative block shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r="50" fill="none" stroke={track} strokeWidth="12" />
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray="314"
          strokeDashoffset={314 * (1 - pct / 100)}
        />
      </svg>

      <span className="absolute inset-0 grid place-items-center" style={{ fontSize: size * 0.4 }}>
        {children}
      </span>
    </span>
  );

  const act = (goal: Goal) => {
    const account = isLinked(goal) ? getAccounts().find((item) => item.id === goal.accountId) : undefined;

    if (account) setTransferTo(account.source);
    else setAdding(goal);
  };

  // The goal closest to done, across all three parts.
  const featured = goals
    .filter((g) => g.targetAmount > 0 && g.savedAmount < g.targetAmount)
    .sort((a, b) => b.savedAmount / b.targetAmount - a.savedAmount / a.targetAmount)[0];

  return (
    <div className="space-y-5 pb-24">
      <PageHeader
        title={t("goalsTitle")}
        action={
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            aria-label={t("addGoal")}
            title={t("addGoal")}
            className={headerButton}
          >
            <Plus size={22} />
          </button>
        }
      />

      {celebrate && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-6"
          onClick={() => setCelebrate(null)}
        >
          <div className="w-full max-w-sm rounded-3xl bg-[var(--card)] p-5 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-center">
              <GoalClimber progress={100} done size={260} />
            </div>
            <h2 className="mt-1 text-xl font-bold">{celebrate.emoji} {celebrate.title}</h2>
            <p className="mt-1 text-sm font-semibold text-[var(--primary)]">✨ {t("goalReached")}</p>
            <button
              type="button"
              autoFocus
              onClick={() => setCelebrate(null)}
              className="mt-4 w-full rounded-full bg-[var(--primary)] py-3 text-sm font-bold text-white"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* The goal closest to done */}
      {featured && (
        <section className="rounded-3xl bg-[var(--forest)] p-[18px] text-[var(--on-forest)]">
          <div className="flex justify-center pb-2">
            <GoalClimber
              onDark
              size={250}
              progress={percent(featured.savedAmount, featured.targetAmount)}
            />
          </div>

          <div className="grid grid-cols-[96px_1fr] items-center gap-4">
          {ring(
            percent(featured.savedAmount, featured.targetAmount),
            96,
            "var(--gold)",
            "rgba(255,255,255,.18)",
            featured.emoji
          )}

          <div className="min-w-0">
            <p className="text-xs text-white/75">{gx.closest}</p>

            <h2 className="truncate text-lg font-bold text-white">{featured.title}</h2>

            <p className="mb-3 mt-0.5 text-[13px] text-white/85">
              {gx.toGo.replace("{x}", formatCurrency(featured.targetAmount - featured.savedAmount))} · {timeText(featured)}
            </p>

            <button
              type="button"
              onClick={() => act(featured)}
              className="rounded-full bg-[var(--gold)] px-4 py-2 text-[13px] font-bold text-[#14211B] active:scale-95"
            >
              {isLinked(featured) ? gx.saveMore : gx.update}
            </button>
          </div>
          </div>
        </section>
      )}

      {/* The three parts */}
      <div role="tablist" className="flex gap-5 border-b border-[var(--border)] text-sm">
        {GOAL_TERMS.map((term) => {
          const on = term === active;

          return (
            <button
              key={term}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(term)}
              className={`-mb-px border-b-2 py-2 ${
                on ? "border-[var(--primary)] font-bold" : "border-transparent text-[var(--muted)]"
              }`}
            >
              {t(TEXT[term][0])}
              <span className="ml-1.5 text-xs text-[var(--muted)]">{num(byTerm[term].length)}</span>
            </button>
          );
        })}
      </div>

      {list.length > 0 && (
        <p className="-mt-2 text-xs text-[var(--muted)]">
          {t(TEXT[active][1])} · {t("gtTotalSaved", { saved: formatCurrency(saved), target: formatCurrency(target) })} ({num(percent(saved, target))}%)
        </p>
      )}

      {/* Goals */}

      {list.length === 0 ? (
        <EmptyState
          scene={<div className="flex h-full items-end justify-center"><GoalClimber progress={0} size={230} /></div>}
          text={t(TEXT[active][2])}
          action={{ label: t("gtAddHere"), onClick: () => setAddOpen(true) }}
        />
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4">
          {list.map((goal) => {
            const pct = percent(goal.savedAmount, goal.targetAmount);
            const done = goal.savedAmount >= goal.targetAmount;
            const plan = goalPlan(goal);
            const monthly = plan.perMonth;
            const showStatus = !done && STATUS_STYLE[plan.status];
            const behind = !done && (plan.status === "risk" || plan.status === "late");
            const linkedAccount = isLinked(goal)
              ? getAccounts().find((item) => item.id === goal.accountId)
              : undefined;
            const open = openId === goal.id;

            return (
              <li key={goal.id} className="relative py-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : goal.id)}
                    aria-expanded={open}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    {ring(pct, 52, behind ? "var(--gold)" : "var(--primary)", "var(--border)", goal.emoji)}

                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-sm font-semibold">{goal.title}</b>

                      <span className="block text-xs text-[var(--muted)]">
                        {formatCurrency(goal.savedAmount)} / {formatCurrency(goal.targetAmount)} · {timeText(goal)}
                      </span>
                    </span>

                    <span className="text-right">
                      <span className="block text-[15px] font-bold text-[var(--primary)]">
                        {done ? "✓" : `${num(pct)}%`}
                      </span>

                      {showStatus && (
                        <span className={`block text-[11px] font-semibold ${behind ? "text-[var(--gold)]" : "text-[var(--success)]"}`}>
                          {gx[plan.status as "ahead" | "onTrack" | "risk" | "late"]}
                        </span>
                      )}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={t("goalOptions")}
                    onClick={() => setMenuId(menuId === goal.id ? null : goal.id)}
                    className="-mr-1 rounded-full p-1 text-[var(--muted)]"
                  >
                    <MoreVertical size={18} />
                  </button>
                </div>

                {menuId === goal.id && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuId(null)} />

                    <div className="absolute right-0 top-12 z-20 w-40 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-lg">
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

                {open && (
                  <div className="mt-3 space-y-1 pl-[64px] text-xs text-[var(--muted)]">
                    <p>
                      {linkedAccount
                        ? `${linkedAccount.emoji} ${gx.kept.replace("{a}", accountName(linkedAccount, language === "bn" ? "bn" : "en"))}`
                        : `✍️ ${gx.manual}`}
                    </p>

                    {monthly > 0 && (
                      <p className="font-semibold text-[var(--foreground)]">
                        {t("gtPerMonth", { amount: formatCurrency(monthly) })}
                      </p>
                    )}

                    {!done && monthly === 0 && plan.dueTotal > 0 && (plan.daysLeft ?? -1) >= 0 && (
                      <p className="font-semibold text-[var(--foreground)]">
                        {gx.byDue.replace("{x}", formatCurrency(plan.dueTotal))}
                      </p>
                    )}

                    {!done && plan.finish && plan.status !== "late" && (
                      <p>
                        {gx.finish.replace(
                          "{d}",
                          plan.finish.toLocaleDateString(language === "bn" ? "bn-BD-u-nu-latn" : "en-US", { month: "short", year: "numeric" })
                        )}
                        {plan.status === "risk" ? ` · ${gx.riskHint}` : ""}
                      </p>
                    )}

                    {done ? (
                      <div className="flex flex-col items-center pt-1">
                        <GoalClimber progress={100} done size={220} />
                        <p className="font-semibold text-[var(--primary)]">✨ {t("goalReached")}</p>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => act(goal)}
                        className="mt-2 w-full rounded-full bg-[var(--primary)] py-2 text-sm font-semibold text-white"
                      >
                        {linkedAccount ? gx.saveMore : gx.update}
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
