"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, Plus, Share2, Trash2, X } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import {
  CATEGORIES,
  TRIP_EVENT,
  createTrip,
  deleteTrip,
  getTrips,
  newId,
  standings,
  transfers,
  updateTrip,
  type Person,
  type Trip,
  type TripExpense,
} from "@/app/data/tripSplit";

const TEXT = {
  en: {
    title: "Trip split",
    sub: "Spend together, settle up at the end",
    empty: "Going somewhere with friends?",
    emptyBody: "Add everyone, note each expense and who paid. At the end the app tells you who pays whom.",
    newTrip: "Start a trip",
    tripName: "Trip name",
    tripNamePh: "Cox's Bazar trip",
    who: "Who is going?",
    namePh: "Name",
    addPerson: "Add a person",
    budget: "Budget for the whole trip (optional)",
    create: "Create trip",
    minTwo: "Add at least two people",
    spending: "Spending",
    settle: "Settle up",
    total: "Total spent",
    each: "Each person's share",
    today: "Today",
    of: "of {b} budget",
    paid: "Paid",
    gets: "Gets back",
    owes: "Owes",
    even: "All square",
    addExpense: "Add expense",
    editExpense: "Edit expense",
    amount: "Amount",
    what: "What was it for?",
    whatPh: "Lunch, hotel, boat…",
    paidBy: "Who paid?",
    split: "Split between",
    all: "Everyone",
    date: "Date",
    save: "Save",
    remove: "Delete",
    noExpenses: "No expenses yet. Tap Add expense when someone pays for something.",
    splitN: "split {n} ways",
    paidName: "Paid by {n}",
    pays: "{a} pays {b}",
    markPaid: "Mark as paid",
    allSettled: "Everyone is settled. Nothing to pay.",
    settledBefore: "Payments already made",
    share: "Share summary",
    copied: "Summary copied.",
    delTrip: "Delete this trip",
    delSure: "Delete the whole trip and all its expenses?",
    yes: "Yes, delete",
    no: "Keep",
    back: "All trips",
    people: "{n} people",
    spent: "{a} spent",
    settled: "All settled",
    note: "Saved on this phone only. One person can add everything and share the summary with the group.",
    day: "Day {n}",
    summaryTitle: "{t} - cost split",
    sumTotal: "Total: {a} ({n} people, {e} each)",
    sumPaid: "{p} paid {a}",
    sumPays: "{a} pays {b}: {m}",
    sumSettled: "Everyone is settled.",
  },
  bn: {
    title: "ট্রিপ হিসাব",
    sub: "একসাথে খরচ, শেষে ভাগ",
    empty: "বন্ধুদের সাথে কোথাও যাচ্ছেন?",
    emptyBody: "সবার নাম দিন, প্রতিটি খরচ ও কে দিল লিখুন। শেষে অ্যাপ বলে দেবে কে কাকে কত দেবে।",
    newTrip: "ট্রিপ শুরু করুন",
    tripName: "ট্রিপের নাম",
    tripNamePh: "কক্সবাজার ট্রিপ",
    who: "কারা যাচ্ছেন?",
    namePh: "নাম",
    addPerson: "আরেকজন যোগ করুন",
    budget: "পুরো ট্রিপের বাজেট (ইচ্ছামতো)",
    create: "ট্রিপ বানান",
    minTwo: "কমপক্ষে দুজনের নাম দিন",
    spending: "খরচ",
    settle: "হিসাব মেটান",
    total: "মোট খরচ",
    each: "জনপ্রতি ভাগ",
    today: "আজ",
    of: "{b} বাজেটের",
    paid: "দিয়েছে",
    gets: "ফেরত পাবে",
    owes: "দেবে",
    even: "সমান",
    addExpense: "খরচ যোগ করুন",
    editExpense: "খরচ বদলান",
    amount: "অংক",
    what: "কিসের জন্য?",
    whatPh: "দুপুরের খাবার, হোটেল, নৌকা…",
    paidBy: "কে দিয়েছে?",
    split: "কাদের মধ্যে ভাগ",
    all: "সবাই",
    date: "তারিখ",
    save: "সেভ",
    remove: "মুছুন",
    noExpenses: "এখনো কোনো খরচ নেই। কেউ কিছুর টাকা দিলে “খরচ যোগ করুন” চাপুন।",
    splitN: "{n} জনে ভাগ",
    paidName: "দিয়েছে {n}",
    pays: "{a} দেবে {b}-কে",
    markPaid: "দেওয়া হয়েছে",
    allSettled: "সবার হিসাব মিটে গেছে। কিছু দেওয়ার নেই।",
    settledBefore: "আগে দেওয়া টাকা",
    share: "সারাংশ শেয়ার",
    copied: "সারাংশ কপি হয়েছে।",
    delTrip: "এই ট্রিপ মুছুন",
    delSure: "পুরো ট্রিপ ও সব খরচ মুছে ফেলবেন?",
    yes: "হ্যাঁ, মুছুন",
    no: "রাখুন",
    back: "সব ট্রিপ",
    people: "{n} জন",
    spent: "{a} খরচ",
    settled: "সব মেটানো হয়েছে",
    note: "শুধু এই ফোনে সেভ থাকে। একজন সব লিখে সারাংশ গ্রুপে শেয়ার করতে পারেন।",
    day: "দিন {n}",
    summaryTitle: "{t} - খরচ ভাগ",
    sumTotal: "মোট: {a} ({n} জন, জনপ্রতি {e})",
    sumPaid: "{p} দিয়েছে {a}",
    sumPays: "{a} দেবে {b}-কে: {m}",
    sumSettled: "সবার হিসাব মিটে গেছে।",
  },
} as const;

const COLORS = ["#4C7DD9", "#8A5CD6", "#D9A441", "#2FA67A", "#E0676F", "#2BA3C4", "#C9733D", "#6B8E23"];

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const today = () => new Date().toISOString().slice(0, 10);
const money = (n: number) => formatCurrency(Math.round(n));

function Avatar({ person, index, size = 40 }: { person: Person; index: number; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{ width: size, height: size, background: COLORS[index % COLORS.length], fontSize: size * 0.42 }}
      aria-hidden="true"
    >
      {person.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

/* a bottom sheet that sits above the bottom bar */

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[1000] bg-black/50" onClick={onClose}>
      <div
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 mx-auto max-h-[92dvh] max-w-md space-y-4 overflow-y-auto rounded-t-3xl border border-[var(--border)] bg-[var(--card)] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[var(--foreground)]"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>

          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-2 active:scale-95">
            <X size={20} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

const input =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-base font-semibold text-[var(--foreground)] outline-none focus:border-[var(--primary)]";
const primary =
  "w-full rounded-2xl bg-[var(--primary)] px-5 py-3.5 text-base font-bold text-white active:scale-[0.98] disabled:opacity-40";

export default function TripSplitPage() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const locale = lang === "bn" ? "bn-BD-u-nu-latn" : "en-GB";

  const [trips, setTrips] = useState<Trip[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [tab, setTab] = useState<0 | 1>(0);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<{ name: string; count: number; budget: number } | null>(null);
  const [editing, setEditing] = useState<TripExpense | "new" | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [said, setSaid] = useState("");

  useEffect(() => {
    const load = () => setTrips(getTrips());

    load();

    const pickDraft = () => {
      try {
        const raw = localStorage.getItem("myfinance-trip-draft");

        if (raw) {
          localStorage.removeItem("myfinance-trip-draft");
          setDraft(JSON.parse(raw));
          setCreating(true);
        }
      } catch {}
    };

    pickDraft();

    window.addEventListener(TRIP_EVENT, load);

    return () => window.removeEventListener(TRIP_EVENT, load);
  }, []);

  const trip = trips.find((t) => t.id === openId) ?? null;

  /* ---------- all trips ---------- */

  if (!trip) {
    return (
      <div className="space-y-4 pb-24">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">{x.title}</h1>
            <p className="text-sm text-[var(--muted)]">{x.sub}</p>
          </div>

          <button
            type="button"
            onClick={() => setCreating(true)}
            aria-label={x.newTrip}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--primary)] text-white active:scale-95"
          >
            <Plus size={20} />
          </button>
        </div>

        {trips.length === 0 ? (
          <section className="rounded-3xl bg-[var(--forest)] p-6 text-[var(--on-forest)]">
            <p className="text-4xl">🧳</p>
            <p className="mt-2 text-xl font-bold">{x.empty}</p>
            <p className="mt-1 text-sm opacity-85">{x.emptyBody}</p>

            <button
              type="button"
              onClick={() => setCreating(true)}
              className="mt-4 rounded-full bg-[var(--gold)] px-6 py-3 text-sm font-bold text-[#14211B]"
            >
              {x.newTrip}
            </button>
          </section>
        ) : (
          <ul className="space-y-3">
            {trips.map((t) => {
              const sum = t.expenses.reduce((s, e) => s + e.amount, 0);
              const done = t.expenses.length > 0 && transfers(standings(t)).length === 0;

              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenId(t.id);
                      setTab(0);
                      setSaid("");
                    }}
                    className="flex w-full items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4 text-left active:scale-[0.99]"
                  >
                    <span className="flex -space-x-2">
                      {t.people.slice(0, 4).map((p, i) => (
                        <span key={p.id} className="rounded-full ring-2 ring-[var(--card)]">
                          <Avatar person={p} index={i} size={34} />
                        </span>
                      ))}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-bold">{t.name}</span>
                      <span className="block text-xs text-[var(--muted)]">
                        {fill(x.people, { n: String(t.people.length) })} · {fill(x.spent, { a: money(sum) })}
                        {done && <b className="text-[var(--success)]"> · ✓ {x.settled}</b>}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <p className="px-1 text-center text-[11px] text-[var(--muted)]">{x.note}</p>

        {creating && (
          <NewTripSheet
            x={x}
            draft={draft}
            onClose={() => {
              setCreating(false);
              setDraft(null);
            }}
            onCreate={(name, names, budget) => {
              const t = createTrip(name, names, budget);

              setCreating(false);
              setOpenId(t.id);
              setTab(0);
            }}
          />
        )}
      </div>
    );
  }

  /* ---------- one trip ---------- */

  const list = standings(trip);
  const rows = transfers(list);
  const total = trip.expenses.reduce((s, e) => s + e.amount, 0);
  const share = trip.people.length ? total / trip.people.length : 0;
  const todayTotal = trip.expenses.filter((e) => e.date === today()).reduce((s, e) => s + e.amount, 0);
  const nameOf = (id: string) => trip.people.find((p) => p.id === id)?.name ?? "?";
  const indexOf = (id: string) => Math.max(trip.people.findIndex((p) => p.id === id), 0);

  const days = Array.from(new Set(trip.expenses.map((e) => e.date))).sort((a, b) => b.localeCompare(a));
  const firstDay = trip.expenses.reduce((m, e) => (e.date < m ? e.date : m), today());
  const dayNo = (d: string) =>
    Math.round((new Date(d + "T00:00:00").getTime() - new Date(firstDay + "T00:00:00").getTime()) / 86_400_000) + 1;

  const summary = () => {
    const lines = [
      fill(x.summaryTitle, { t: trip.name }),
      fill(x.sumTotal, { a: money(total), n: String(trip.people.length), e: money(share) }),
      "",
      ...list.map((s) => fill(x.sumPaid, { p: nameOf(s.id), a: money(s.paid) })),
      "",
      ...(rows.length
        ? rows.map((r) => fill(x.sumPays, { a: nameOf(r.from), b: nameOf(r.to), m: money(r.amount) }))
        : [x.sumSettled]),
    ];

    return lines.join("\n");
  };

  const shareSummary = async () => {
    const text = summary();

    try {
      if (navigator.share) {
        await navigator.share({ title: trip.name, text });

        return;
      }
    } catch {
      /* cancelled: fall through to copy */
    }

    try {
      await navigator.clipboard.writeText(text);
      setSaid(x.copied);
    } catch {
      setSaid(text);
    }
  };

  return (
    <div className="space-y-4 pb-44">
      <div className="grid grid-cols-[40px_1fr_40px] items-center">
        <button
          type="button"
          onClick={() => setOpenId(null)}
          aria-label={x.back}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)]"
        >
          <ChevronLeft size={20} />
        </button>

        <h1 className="truncate text-center text-base font-bold">{trip.name}</h1>

        <button
          type="button"
          onClick={shareSummary}
          aria-label={x.share}
          title={x.share}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)]"
        >
          <Share2 size={18} />
        </button>
      </div>

      {/* the group at a glance */}

      <section className="rounded-3xl bg-[var(--forest)] p-5 text-[var(--on-forest)]">
        <p className="text-sm opacity-75">{x.total}</p>
        <p className="text-[38px] font-bold leading-tight tracking-tight [font-variant-numeric:tabular-nums]">{money(total)}</p>

        {trip.budget > 0 && (
          <>
            <div className="mt-2 h-2 rounded-full bg-white/20">
              <div
                className="h-2 rounded-full"
                style={{
                  width: `${Math.min((total / trip.budget) * 100, 100)}%`,
                  background: total > trip.budget ? "#F09A9A" : "var(--gold)",
                }}
              />
            </div>

            <p className="mt-1 text-xs opacity-80">
              {Math.round((total / trip.budget) * 100)}% {fill(x.of, { b: money(trip.budget) })}
            </p>
          </>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm">
          <p className="rounded-2xl bg-white/10 px-2 py-2">
            <span className="block text-[11px] opacity-75">{x.each}</span>
            <b>{money(share)}</b>
          </p>

          <p className="rounded-2xl bg-white/10 px-2 py-2">
            <span className="block text-[11px] opacity-75">{x.today}</span>
            <b>{money(todayTotal)}</b>
          </p>
        </div>
      </section>

      {/* everyone's standing */}

      <section className="grid grid-cols-2 gap-2">
        {list.map((s) => {
          const person = trip.people.find((p) => p.id === s.id)!;

          return (
            <div key={s.id} className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3">
              <Avatar person={person} index={indexOf(s.id)} size={36} />

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{person.name}</span>
                <span className="block text-[11px] text-[var(--muted)]">
                  {x.paid} {money(s.paid)}
                </span>
                <span
                  className="block text-xs font-bold"
                  style={{ color: s.net > 0 ? "var(--success)" : s.net < 0 ? "var(--sun)" : "var(--muted)" }}
                >
                  {s.net > 0 ? `${x.gets} ${money(s.net)}` : s.net < 0 ? `${x.owes} ${money(-s.net)}` : x.even}
                </span>
              </span>
            </div>
          );
        })}
      </section>

      <nav className="grid grid-cols-2 gap-1 rounded-full bg-[var(--border)] p-1">
        {[x.spending, x.settle].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={tab === i}
            onClick={() => setTab(i as 0 | 1)}
            className={`rounded-full py-2 text-sm font-bold ${tab === i ? "bg-[var(--primary)] text-white" : ""}`}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === 0 && (
        <section className="space-y-4">
          {days.length === 0 && <p className="py-2 text-sm text-[var(--muted)]">{x.noExpenses}</p>}

          {days.map((d) => {
            const items = trip.expenses.filter((e) => e.date === d);

            return (
              <div key={d}>
                <p className="mb-1.5 flex items-baseline justify-between text-sm font-bold">
                  <span>
                    {fill(x.day, { n: String(dayNo(d)) })}{" "}
                    <span className="font-medium text-[var(--muted)]">
                      · {new Date(d + "T00:00:00").toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })}
                    </span>
                  </span>

                  <span className="[font-variant-numeric:tabular-nums]">{money(items.reduce((s, e) => s + e.amount, 0))}</span>
                </p>

                <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)] px-3">
                  {items.map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => setEditing(e)}
                        className="flex w-full items-center gap-3 py-2.5 text-left"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--background)] text-lg">
                          {CATEGORIES.find((c) => c.id === e.category)?.emoji ?? "🧾"}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{e.title}</span>
                          <span className="block text-[11px] text-[var(--muted)]">
                            {fill(x.paidName, { n: nameOf(e.paidBy) })} · {fill(x.splitN, { n: String(e.among.length) })}
                          </span>
                        </span>

                        <span className="shrink-0 text-sm font-bold [font-variant-numeric:tabular-nums]">{money(e.amount)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => setConfirmDel(true)}
            className="mx-auto flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]"
          >
            <Trash2 size={14} /> {x.delTrip}
          </button>

          {confirmDel && (
            <div className="rounded-2xl border border-[var(--sun)] p-3 text-center text-sm">
              <p className="font-semibold">{x.delSure}</p>

              <div className="mt-2 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    deleteTrip(trip.id);
                    setOpenId(null);
                    setConfirmDel(false);
                  }}
                  className="rounded-full bg-[var(--sun)] px-4 py-2 font-bold text-[#2A1F05]"
                >
                  {x.yes}
                </button>

                <button type="button" onClick={() => setConfirmDel(false)} className="rounded-full border border-[var(--border)] px-4 py-2 font-bold">
                  {x.no}
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {tab === 1 && (
        <section className="space-y-3">
          {rows.length === 0 ? (
            <p className="rounded-2xl bg-[var(--card)] p-4 text-center text-sm font-semibold text-[var(--primary)]">
              {trip.expenses.length === 0 ? x.noExpenses : `✅ ${x.allSettled}`}
            </p>
          ) : (
            <ul className="space-y-2">
              {rows.map((r) => (
                <li key={`${r.from}-${r.to}`} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3">
                  <div className="flex items-center gap-3">
                    <Avatar person={trip.people.find((p) => p.id === r.from)!} index={indexOf(r.from)} size={34} />

                    <span className="min-w-0 flex-1 text-sm font-semibold">
                      {fill(x.pays, { a: nameOf(r.from), b: nameOf(r.to) })}
                    </span>

                    <b className="shrink-0 text-base [font-variant-numeric:tabular-nums]">{money(r.amount)}</b>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateTrip(trip.id, (t) => ({
                        ...t,
                        settlements: [
                          ...t.settlements,
                          { id: newId(), date: today(), from: r.from, to: r.to, amount: r.amount },
                        ],
                      }))
                    }
                    className="mt-2 w-full rounded-xl border border-[var(--primary)] py-2 text-sm font-bold text-[var(--primary)] active:scale-[0.98]"
                  >
                    {x.markPaid}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {trip.settlements.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-semibold text-[var(--muted)]">{x.settledBefore}</p>

              <ul className="space-y-1 text-sm">
                {trip.settlements.map((s) => (
                  <li key={s.id} className="flex justify-between gap-3 opacity-70">
                    <span>{fill(x.pays, { a: nameOf(s.from), b: nameOf(s.to) })} ✓</span>
                    <b>{money(s.amount)}</b>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button type="button" onClick={shareSummary} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] py-3 text-sm font-bold">
            <Share2 size={16} /> {x.share}
          </button>
        </section>
      )}

      {said && (
        <p role="status" className="whitespace-pre-line rounded-2xl bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--primary)]">
          {said}
        </p>
      )}

      <p className="px-1 text-center text-[11px] text-[var(--muted)]">{x.note}</p>

      {/* the one button that matters while travelling */}

      <button
        type="button"
        onClick={() => setEditing("new")}
        className="fixed inset-x-4 bottom-24 z-30 mx-auto lg:bottom-6 lg:left-[19rem] flex max-w-md items-center justify-center gap-2 rounded-full bg-[var(--gold)] py-3.5 text-base font-bold text-[#14211B] shadow-xl active:scale-[0.98]"
      >
        <Plus size={20} /> {x.addExpense}
      </button>

      {editing && (
        <ExpenseSheet
          x={x}
          lang={lang}
          trip={trip}
          expense={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

/* ---------- start a trip ---------- */

function NewTripSheet({
  x,
  draft,
  onClose,
  onCreate,
}: {
  x: (typeof TEXT)["en"] | (typeof TEXT)["bn"];
  draft: { name: string; count: number; budget: number } | null;
  onClose: () => void;
  onCreate: (name: string, people: string[], budget: number) => void;
}) {
  const [name, setName] = useState(draft?.name ?? "");
  const [people, setPeople] = useState<string[]>(
    Array.from({ length: Math.min(Math.max(draft?.count ?? 4, 2), 12) }, () => ""),
  );
  const [budget, setBudget] = useState(draft?.budget ? String(draft.budget) : "");

  const ready = people.filter((p) => p.trim()).length >= 2;

  return (
    <Sheet title={x.newTrip} onClose={onClose}>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">{x.tripName}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={x.tripNamePh} maxLength={40} className={input} />
      </label>

      <div className="space-y-2">
        <p className="text-sm font-semibold">{x.who}</p>

        {people.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <Avatar person={{ id: String(i), name: p || "?" }} index={i} size={36} />

            <input
              value={p}
              onChange={(e) => setPeople(people.map((v, j) => (j === i ? e.target.value : v)))}
              placeholder={`${x.namePh} ${i + 1}`}
              maxLength={24}
              aria-label={`${x.namePh} ${i + 1}`}
              className={input}
            />

            {people.length > 2 && (
              <button
                type="button"
                aria-label="Remove"
                onClick={() => setPeople(people.filter((_, j) => j !== i))}
                className="rounded-full p-2 text-[var(--muted)]"
              >
                <X size={16} />
              </button>
            )}
          </div>
        ))}

        {people.length < 12 && (
          <button type="button" onClick={() => setPeople([...people, ""])} className="text-sm font-bold text-[var(--primary)]">
            + {x.addPerson}
          </button>
        )}
      </div>

      <label className="block">
        <span className="mb-1 block text-sm font-semibold">{x.budget}</span>
        <input
          inputMode="numeric"
          value={budget}
          onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, ""))}
          placeholder="৳"
          className={input}
        />
      </label>

      {!ready && <p className="text-xs text-[var(--muted)]">{x.minTwo}</p>}

      <button type="button" disabled={!ready} onClick={() => onCreate(name, people, Number(budget) || 0)} className={primary}>
        {x.create}
      </button>
    </Sheet>
  );
}

/* ---------- add or change an expense ---------- */

function ExpenseSheet({
  x,
  lang,
  trip,
  expense,
  onClose,
}: {
  x: (typeof TEXT)["en"] | (typeof TEXT)["bn"];
  lang: "en" | "bn";
  trip: Trip;
  expense: TripExpense | null;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState(expense ? String(expense.amount) : "");
  const [title, setTitle] = useState(expense?.title ?? "");
  const [category, setCategory] = useState(expense?.category ?? "food");
  const [paidBy, setPaidBy] = useState(expense?.paidBy ?? trip.people[0]?.id ?? "");
  const [among, setAmong] = useState<string[]>(expense?.among ?? trip.people.map((p) => p.id));
  const [date, setDate] = useState(expense?.date ?? today());

  const ready = Number(amount) > 0 && among.length > 0 && Boolean(paidBy);

  const chip = (on: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-semibold ${
      on ? "border-[var(--primary)] bg-[var(--primary)] text-white" : "border-[var(--border)] bg-[var(--background)]"
    }`;

  return (
    <Sheet title={expense ? x.editExpense : x.addExpense} onClose={onClose}>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">{x.amount}</span>
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2">
          <span className="text-2xl font-bold">৳</span>
          <input
            inputMode="decimal"
            autoFocus
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
            className="w-full bg-transparent text-3xl font-bold outline-none"
            aria-label={x.amount}
          />
        </div>
      </label>

      <div>
        <p className="mb-1.5 text-sm font-semibold">{x.what}</p>

        <div className="mb-2 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)} className={chip(category === c.id)}>
              {c.emoji} {lang === "bn" ? c.bn : c.en}
            </button>
          ))}
        </div>

        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={x.whatPh} maxLength={40} className={input} />
      </div>

      <div>
        <p className="mb-1.5 text-sm font-semibold">{x.paidBy}</p>

        <div className="flex flex-wrap gap-2">
          {trip.people.map((p) => (
            <button key={p.id} type="button" aria-pressed={paidBy === p.id} onClick={() => setPaidBy(p.id)} className={chip(paidBy === p.id)}>
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-sm font-semibold">{x.split}</p>

          <button
            type="button"
            onClick={() => setAmong(among.length === trip.people.length ? [] : trip.people.map((p) => p.id))}
            className="text-xs font-bold text-[var(--primary)]"
          >
            {x.all}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {trip.people.map((p) => {
            const on = among.includes(p.id);

            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={on}
                onClick={() => setAmong(on ? among.filter((id) => id !== p.id) : [...among, p.id])}
                className={chip(on)}
              >
                {on ? "✓ " : ""}
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      <label className="block">
        <span className="mb-1 block text-sm font-semibold">{x.date}</span>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} />
      </label>

      <button
        type="button"
        disabled={!ready}
        className={primary}
        onClick={() => {
          const entry: TripExpense = {
            id: expense?.id ?? newId(),
            date: date || today(),
            title: title.trim() || (CATEGORIES.find((c) => c.id === category)?.[lang === "bn" ? "bn" : "en"] ?? ""),
            category,
            amount: Number(amount),
            paidBy,
            among,
          };

          updateTrip(trip.id, (t) => ({
            ...t,
            expenses: expense ? t.expenses.map((e) => (e.id === expense.id ? entry : e)) : [...t.expenses, entry],
          }));
          onClose();
        }}
      >
        {x.save}
      </button>

      {expense && (
        <button
          type="button"
          onClick={() => {
            updateTrip(trip.id, (t) => ({ ...t, expenses: t.expenses.filter((e) => e.id !== expense.id) }));
            onClose();
          }}
          className="w-full text-center text-sm font-bold text-[var(--sun)]"
        >
          {x.remove}
        </button>
      )}
    </Sheet>
  );
}
