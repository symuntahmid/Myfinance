"use client";

import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { debtName } from "@/app/data/debtNames";
import type { Debt } from "@/app/data/netWorth";
import { schedule, type DueRow, type Lump, type Strategy } from "@/app/data/debtPlan";

type Lang = "en" | "bn";

const TEXT = {
  en: {
    tabs: ["Upcoming", "Complete", "Calendar"],
    late: "Past due",
    minimum: "Minimum",
    extra: "Extra",
    paid: "Paid",
    paidBtn: "I paid {a}",
    other: "Other amount",
    save: "Save",
    amount: "Amount paid",
    none: "Nothing is due. Add a debt and a monthly payment to see your schedule.",
    noneDone: "No payments logged yet. They appear here when you tap “I paid”.",
    needPay: "Add a minimum payment or an extra amount in Plan to see your schedule.",
    thisMonth: "This month",
    more: "Show more months",
    dueLine: "Due {d}",
    noDay: "no due day set",
    day: "Day",
    tapDay: "Tap a day to see what is due.",
    nothingDay: "Nothing due that day.",
  },
  bn: {
    tabs: ["আসছে", "শোধ হয়েছে", "ক্যালেন্ডার"],
    late: "মেয়াদ পেরিয়েছে",
    minimum: "নূন্যতম",
    extra: "বাড়তি",
    paid: "শোধ",
    paidBtn: "{a} দিয়েছি",
    other: "অন্য অংক",
    save: "সেভ",
    amount: "কত দিয়েছেন",
    none: "কিছু দেয় নেই। ঋণ আর মাসিক কিস্তি যোগ করলে সূচি দেখা যাবে।",
    noneDone: "এখনো কোনো শোধ লেখা হয়নি। “দিয়েছি” চাপলে এখানে আসবে।",
    needPay: "সূচি দেখতে পরিকল্পনায় নূন্যতম কিস্তি বা বাড়তি অংক দিন।",
    thisMonth: "এই মাস",
    more: "আরও মাস দেখুন",
    dueLine: "দেয় {d}",
    noDay: "তারিখ দেওয়া নেই",
    day: "দিন",
    tapDay: "কোন দিনে কী দেয়, দেখতে দিনে চাপুন।",
    nothingDay: "ওই দিনে কিছু দেয় নেই।",
  },
} as const;

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const digits = (v: string) => v.replace(/[^0-9.]/g, "");

export default function TrackTimeline({
  debts,
  extra,
  strategy,
  lang,
  lumps,
  money,
  onPay,
  focusId,
}: {
  debts: Debt[];
  extra: number;
  lumps?: Lump[];
  strategy: Strategy;
  lang: Lang;
  money: (n: number) => string;
  onPay: (debt: Debt, amount: number) => void;
  focusId: string | null;
}) {
  const x = TEXT[lang];
  const [view, setView] = useState<0 | 1 | 2>(0);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [custom, setCustom] = useState("");
  const [cal, setCal] = useState(() => {
    const n = new Date();

    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [pickDay, setPickDay] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const rows = schedule(debts, extra, strategy, 12, undefined, lumps);
  const debtOf = (id: string) => debts.find((d) => d.id === id);
  const locale = lang === "bn" ? "bn-BD-u-nu-latn" : "en-GB";

  const dateText = (iso: string) =>
    new Date(iso + "T00:00:00").toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });

  const monthText = (iso: string) =>
    new Date(iso + "T00:00:00").toLocaleDateString(locale, { month: "long", year: "numeric" });

  const history = debts
    .flatMap((d) => (d.payments ?? []).map((p, i) => ({ ...p, debt: d, key: `${d.id}-${i}-${p.date}` })))
    .sort((a, b) => b.date.localeCompare(a.date));

  const row = (r: DueRow) => {
    const d = debtOf(r.debtId);

    if (!d) return null;

    const open = openKey === r.key;
    const first = rows[0]?.key === r.key;
    const canPay = r.late || r.date.slice(0, 7) === rows[0]?.date.slice(0, 7) || first;

    return (
      <li key={r.key} className="relative">
        <button
          type="button"
          onClick={() => {
            if (!canPay) return;

            setOpenKey(open ? null : r.key);
            setCustom("");
          }}
          aria-expanded={canPay ? open : undefined}
          className={`flex w-full items-start gap-3 py-3 text-left ${r.late ? "bg-[var(--gold-soft)]/25" : ""} ${canPay ? "" : "cursor-default"}`}
        >
          <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--foreground)]/15 bg-[var(--card)] text-lg">
            {d.emoji}
          </span>

          <span className="min-w-0 flex-1 border-b border-[var(--foreground)]/10 pb-3">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-base font-bold">{debtName(d.name, lang)}</span>

              <span
                className="rounded-md px-1.5 py-0.5 text-[11px] font-bold text-white"
                style={{ background: r.kind === "minimum" ? "var(--primary)" : "var(--gold)" }}
              >
                {r.kind === "minimum" ? x.minimum : x.extra}
              </span>

              {focusId === d.id && r.kind === "extra" ? <span aria-hidden="true">⭐</span> : null}
            </span>

            <span className={`mt-0.5 block text-xs ${r.late ? "font-semibold text-[var(--sun)]" : "opacity-70"}`}>
              {d.dueDay ? dateText(r.date) : `${monthText(r.date)} · ${x.noDay}`}
            </span>
          </span>

          <span className="shrink-0 pt-0.5 text-base font-bold [font-variant-numeric:tabular-nums]">
            {money(r.amount)}
            {canPay ? (
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`ml-1 inline transition ${open ? "rotate-180" : ""}`}
              />
            ) : null}
          </span>
        </button>

        {open && (
          <div className="ml-[52px] space-y-2 pb-3">
            <button
              type="button"
              onClick={() => {
                onPay(d, r.amount);
                setOpenKey(null);
              }}
              className="w-full rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-bold text-white active:scale-[0.98]"
            >
              {fill(x.paidBtn, { a: money(r.amount) })}
            </button>

            <div className="flex items-end gap-2">
              <label className="block flex-1">
                <span className="mb-1 block text-xs font-semibold opacity-70">{x.other}</span>

                <input
                  inputMode="decimal"
                  value={custom}
                  placeholder={x.amount}
                  onChange={(e) => setCustom(digits(e.target.value))}
                  className="w-full rounded-xl border-2 border-[var(--foreground)]/15 bg-[var(--card)] px-3 py-2 text-base font-semibold outline-none focus:border-[var(--primary)]"
                />
              </label>

              <button
                type="button"
                disabled={!(Number(custom) > 0)}
                onClick={() => {
                  onPay(d, Number(custom));
                  setOpenKey(null);
                  setCustom("");
                }}
                className="shrink-0 rounded-full border-2 border-[var(--primary)] px-4 py-2 text-sm font-bold text-[var(--primary)] disabled:opacity-40"
              >
                {x.save}
              </button>
            </div>
          </div>
        )}
      </li>
    );
  };

  const late = rows.filter((r) => r.late);
  const coming = rows.filter((r) => !r.late);

  // group upcoming by month
  const groups: { month: string; rows: DueRow[] }[] = [];

  coming.forEach((r) => {
    const m = monthText(r.date);
    const g = groups[groups.length - 1];

    if (g && g.month === m) g.rows.push(r);
    else groups.push({ month: m, rows: [r] });
  });

  // calendar
  const calIso = (day: number) =>
    `${cal.getFullYear()}-${String(cal.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const daysInMonth = new Date(cal.getFullYear(), cal.getMonth() + 1, 0).getDate();
  const lead = (cal.getDay() + 6) % 7; // week starts Monday
  const dueOn = (iso: string) => rows.filter((r) => r.date === iso);
  const paidOn = (iso: string) => history.filter((h) => h.date === iso);
  const dayRows = pickDay ? dueOn(pickDay) : [];
  const dayPaid = pickDay ? paidOn(pickDay) : [];
  const weekdays = lang === "bn" ? ["সো", "ম", "বু", "বৃ", "শু", "শ", "র"] : ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <section className="space-y-3">
      <div className="flex gap-6 border-b border-[var(--foreground)]/10">
        {x.tabs.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={view === i}
            onClick={() => setView(i as 0 | 1 | 2)}
            className={`-mb-px border-b-[3px] pb-2 text-base font-bold ${
              view === i ? "border-[var(--primary)] text-[var(--primary)]" : "border-transparent opacity-60"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {view === 0 && (
        <div className="relative">
          {rows.length === 0 ? (
            <p className="py-4 text-sm opacity-70">
              {debts.some((d) => d.amount > 0) ? x.needPay : x.none}
            </p>
          ) : (
            <>
              {/* the dotted line that joins the round icons */}
              <span
                aria-hidden="true"
                className="absolute bottom-6 left-5 top-6 border-l-2 border-dotted border-[var(--foreground)]/25"
              />

              {late.length > 0 && (
                <div>
                  <p className="pb-1 pt-2 text-base font-bold text-[var(--sun)]">{x.late}</p>
                  <ul>{late.map(row)}</ul>
                </div>
              )}

              {(showAll ? groups : groups.slice(0, 3)).map((g, gi) => (
                <div key={g.month}>
                  <p className="pb-1 pt-3 text-base font-bold">
                    {gi === 0 && late.length === 0 ? `${x.thisMonth} · ` : ""}
                    {g.month}
                  </p>
                  <ul>{g.rows.map(row)}</ul>
                </div>
              ))}

              {!showAll && groups.length > 3 && (
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="mt-2 w-full rounded-full border-2 border-[var(--foreground)]/20 bg-[var(--card)] px-5 py-2.5 text-sm font-bold"
                >
                  {x.more}
                </button>
              )}
            </>
          )}
        </div>
      )}

      {view === 1 && (
        <div>
          {history.length === 0 ? (
            <p className="py-4 text-sm opacity-70">{x.noneDone}</p>
          ) : (
            <ul>
              {history.map((h) => (
                <li key={h.key} className="flex items-start gap-3 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--primary)] bg-[var(--primary)]/10 text-lg">
                    {h.debt.emoji}
                  </span>

                  <span className="min-w-0 flex-1 border-b border-[var(--foreground)]/10 pb-3">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-base font-bold">{debtName(h.debt.name, lang)}</span>
                      <span className="rounded-md bg-[var(--primary)] px-1.5 py-0.5 text-[11px] font-bold text-white">
                        {x.paid}
                      </span>
                    </span>

                    <span className="mt-0.5 block text-xs opacity-70">{dateText(h.date)}</span>
                  </span>

                  <span className="shrink-0 pt-0.5 text-base font-bold text-[var(--primary)] [font-variant-numeric:tabular-nums]">
                    {money(h.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {view === 2 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setCal(new Date(cal.getFullYear(), cal.getMonth() - 1, 1))}
              className="rounded-full p-2 active:scale-95"
            >
              <ChevronLeft size={20} />
            </button>

            <p className="text-base font-bold">{monthText(calIso(1))}</p>

            <button
              type="button"
              aria-label="Next month"
              onClick={() => setCal(new Date(cal.getFullYear(), cal.getMonth() + 1, 1))}
              className="rounded-full p-2 active:scale-95"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {weekdays.map((w, i) => (
              <span key={i} className="text-[11px] font-bold opacity-50">
                {w}
              </span>
            ))}

            {Array.from({ length: lead }).map((_, i) => (
              <span key={`b${i}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const iso = calIso(i + 1);
              const due = dueOn(iso).length > 0;
              const paid = paidOn(iso).length > 0;
              const on = pickDay === iso;

              return (
                <button
                  key={iso}
                  type="button"
                  aria-label={iso}
                  onClick={() => setPickDay(on ? null : iso)}
                  className={`mx-auto flex h-10 w-10 flex-col items-center justify-center rounded-full text-sm font-semibold ${
                    on ? "bg-[var(--primary)] text-white" : ""
                  }`}
                >
                  {i + 1}

                  <span className="flex h-1.5 gap-0.5">
                    {due && <i className="h-1.5 w-1.5 rounded-full" style={{ background: on ? "#fff" : "var(--gold)" }} />}
                    {paid && <i className="h-1.5 w-1.5 rounded-full" style={{ background: on ? "#fff" : "var(--primary)" }} />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[var(--background)] p-3">
            {!pickDay ? (
              <p className="text-sm opacity-70">{x.tapDay}</p>
            ) : dayRows.length === 0 && dayPaid.length === 0 ? (
              <p className="text-sm opacity-70">{x.nothingDay}</p>
            ) : (
              <ul className="space-y-2">
                {dayRows.map((r) => (
                  <li key={r.key} className="flex justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate">
                      {debtOf(r.debtId)?.emoji} {debtName(debtOf(r.debtId)?.name ?? "", lang)} ·{" "}
                      {r.kind === "minimum" ? x.minimum : x.extra}
                    </span>
                    <b>{money(r.amount)}</b>
                  </li>
                ))}

                {dayPaid.map((h) => (
                  <li key={h.key} className="flex justify-between gap-3 text-sm text-[var(--primary)]">
                    <span className="min-w-0 truncate">
                      {h.debt.emoji} {debtName(h.debt.name, lang)} · {x.paid}
                    </span>
                    <b>{money(h.amount)}</b>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
