"use client";

import PageHeader from "@/app/components/PageHeader";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import NearbyBank from "@/app/components/NearbyBank";
import { useLanguage } from "@/app/context/LanguageContext";
import {
  HOLIDAYS_CHECKED,
  HOLIDAY_YEARS,
  bankClosed,
  holidayDays,
  holidaysOf,
  isoOf,
  isWeekly,
  parseIso,
  upcoming,
  type BankHoliday,
} from "@/app/data/bankHolidays";

const TEXT = {
  en: {
    title: "Bank holidays",
    openToday: "Banks are open today",
    closedToday: "Banks are closed today",
    weekly: "Friday and Saturday are weekly holidays",
    next: "Next holiday",
    inDays: "in {n} days",
    tomorrow: "tomorrow",
    today: "today",
    upcoming: "Coming up",
    all: "All holidays in {y}",
    weeklyKey: "Weekly (Fri, Sat)",
    holidayKey: "Holiday",
    todayKey: "Today",
    moon: "Date can move a day with the moon sighting.",
    hill: "Only in Rangamati, Khagrachhari and Bandarban.",
    days: "{n} days",
    open: "Open day",
    weeklyName: "Weekly holiday (Friday or Saturday)",
    atmNote: "Need cash on a day branches are closed? ATMs usually still work.",
    tip: "Mobile banking and online payments usually still work. Branches and cheque clearing are closed.",
    source: "From Bangladesh Bank circulars. Checked {d}. Moon dates and special orders can change, so confirm with your bank.",
    wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  },
  bn: {
    title: "ব্যাংক ছুটি",
    openToday: "আজ ব্যাংক খোলা",
    closedToday: "আজ ব্যাংক বন্ধ",
    weekly: "শুক্র ও শনিবার সাপ্তাহিক ছুটি",
    next: "পরের ছুটি",
    inDays: "{n} দিন পর",
    tomorrow: "আগামীকাল",
    today: "আজ",
    upcoming: "সামনের ছুটি",
    all: "{y} সালের সব ছুটি",
    weeklyKey: "সাপ্তাহিক (শুক্র, শনি)",
    holidayKey: "ছুটি",
    todayKey: "আজ",
    moon: "চাঁদ দেখার ওপর তারিখ একদিন বদলাতে পারে।",
    hill: "শুধু রাঙ্গামাটি, খাগড়াছড়ি ও বান্দরবানে।",
    days: "{n} দিন",
    open: "খোলা দিন",
    weeklyName: "সাপ্তাহিক ছুটি (শুক্র বা শনিবার)",
    atmNote: "শাখা বন্ধের দিনে টাকা লাগবে? এটিএম সাধারণত চালু থাকে।",
    tip: "মোবাইল ব্যাংকিং ও অনলাইন পেমেন্ট সাধারণত চলে। শাখা ও চেক ক্লিয়ারিং বন্ধ থাকে।",
    source: "বাংলাদেশ ব্যাংকের সার্কুলার থেকে। যাচাই: {d}। চাঁদের তারিখ ও বিশেষ আদেশে বদল হতে পারে, তাই ব্যাংকে নিশ্চিত হয়ে নিন।",
    wd: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"],
  },
} as const;

const ROSE = "#E0676F";

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const diffDays = (a: string, b: string) => Math.round((parseIso(b).getTime() - parseIso(a).getTime()) / 86_400_000);

export default function BankHolidaysPage() {
  const { language } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const x = TEXT[lang];
  const locale = lang === "bn" ? "bn-BD-u-nu-latn" : "en-GB";

  const todayIso = isoOf(new Date());
  const [cal, setCal] = useState(() => {
    const n = new Date();

    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [pick, setPick] = useState<string | null>(null);
  const [year, setYear] = useState<number>(() => {
    const y = new Date().getFullYear();

    return (HOLIDAY_YEARS as readonly number[]).includes(y) ? y : HOLIDAY_YEARS[0];
  });

  const name = (h: BankHoliday) => (lang === "bn" ? h.bn : h.en);
  const closedNow = bankClosed(todayIso);
  const nextOne = upcoming(todayIso, 6);
  const first = nextOne[0];

  const dateText = (h: BankHoliday) => {
    const a = parseIso(h.date).toLocaleDateString(locale, { day: "numeric", month: "short", weekday: "short" });

    if (!h.end) return a;

    return `${a} – ${parseIso(h.end).toLocaleDateString(locale, { day: "numeric", month: "short" })}`;
  };

  const away = (h: BankHoliday) => {
    const n = diffDays(todayIso, h.date);

    if (n <= 0 && (h.end ?? h.date) >= todayIso) return x.today;
    if (n === 1) return x.tomorrow;

    return fill(x.inDays, { n: n.toLocaleString("en-US") });
  };

  const monthDays = holidayDays(cal.getFullYear());
  const dim = new Date(cal.getFullYear(), cal.getMonth() + 1, 0).getDate();
  const lead = cal.getDay(); // week starts on Sunday, the first bank day
  const iso = (d: number) => isoOf(new Date(cal.getFullYear(), cal.getMonth(), d));
  const picked = pick ? { iso: pick, holiday: holidayDays(parseIso(pick).getFullYear()).get(pick) ?? null } : null;

  return (
    <div className="space-y-4 pb-24">
      <PageHeader title={x.title} />

      {/* today, and what is next */}

      <section className="rounded-3xl bg-[var(--forest)] p-5 text-[var(--on-forest)]">
        <p className="flex items-center gap-2 text-lg font-bold">
          <i className="h-3 w-3 rounded-full" style={{ background: closedNow ? ROSE : "#7BD6A8" }} />
          {closedNow ? x.closedToday : x.openToday}
        </p>

        {closedNow?.holiday ? (
          <p className="mt-0.5 text-sm opacity-85">{name(closedNow.holiday)}</p>
        ) : closedNow ? (
          <p className="mt-0.5 text-sm opacity-85">{x.weekly}</p>
        ) : null}

        {first && (
          <div className="mt-4 rounded-2xl bg-white/10 px-4 py-3">
            <p className="text-xs opacity-75">{x.next}</p>
            <p className="text-base font-bold">{name(first)}</p>
            <p className="text-sm opacity-85">
              {dateText(first)} · {away(first)}
            </p>
          </div>
        )}
      </section>

      <NearbyBank note={closedNow || first ? x.atmNote : undefined} />

      {/* month calendar */}

      <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setCal(new Date(cal.getFullYear(), cal.getMonth() - 1, 1))}
            className="rounded-full p-2 active:scale-95"
          >
            <ChevronLeft size={20} />
          </button>

          <p className="text-base font-bold">{cal.toLocaleDateString(locale, { month: "long", year: "numeric" })}</p>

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
          {x.wd.map((w, i) => (
            <span key={w} className={`text-[11px] font-bold ${i >= 5 ? "opacity-40" : "text-[var(--muted)]"}`}>
              {w}
            </span>
          ))}

          {Array.from({ length: lead }).map((_, i) => (
            <span key={`b${i}`} />
          ))}

          {Array.from({ length: dim }).map((_, i) => {
            const d = iso(i + 1);
            const h = monthDays.get(d);
            const weekly = isWeekly(d);
            const closedHoliday = Boolean(h) && !(h?.hillOnly && !weekly);
            const isToday = d === todayIso;

            return (
              <button
                key={d}
                type="button"
                aria-label={d}
                onClick={() => setPick(pick === d ? null : d)}
                className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${
                  closedHoliday ? "text-white" : weekly ? "opacity-40" : ""
                } ${isToday ? "ring-2 ring-[var(--primary)] ring-offset-2 ring-offset-[var(--card)]" : ""} ${
                  pick === d ? "outline outline-2 outline-[var(--foreground)]" : ""
                }`}
                style={closedHoliday ? { background: ROSE } : undefined}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--muted)]">
          <span className="flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full" style={{ background: ROSE }} />
            {x.holidayKey}
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-[var(--muted)] opacity-40" />
            {x.weeklyKey}
          </span>
          <span className="flex items-center gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full ring-2 ring-[var(--primary)]" />
            {x.todayKey}
          </span>
        </div>

        {picked && (
          <p className="mt-3 rounded-2xl bg-[var(--background)] px-4 py-2.5 text-sm">
            <b>{parseIso(picked.iso).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}</b>
            {" · "}
            {picked.holiday && !(picked.holiday.hillOnly && !isWeekly(picked.iso))
              ? name(picked.holiday)
              : picked.holiday?.hillOnly
                ? `${name(picked.holiday)} (${x.hill})`
                : isWeekly(picked.iso)
                  ? x.weeklyName
                  : x.open}
          </p>
        )}
      </section>

      {/* what is coming */}

      <section>
        <h2 className="mb-2 text-base font-bold">{x.upcoming}</h2>

        <ul className="divide-y divide-[var(--border)] rounded-3xl border border-[var(--border)] bg-[var(--card)] px-4">
          {nextOne.map((h) => (
            <li key={h.date} className="flex items-center gap-3 py-3">
              <span
                className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl text-white"
                style={{ background: ROSE }}
              >
                <span className="text-sm font-bold leading-none">{parseIso(h.date).getDate()}</span>
                <span className="text-[9px] uppercase">{parseIso(h.date).toLocaleDateString(locale, { month: "short" })}</span>
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">
                  {name(h)}
                  {h.moon ? " *" : ""}
                </span>
                <span className="block text-xs text-[var(--muted)]">
                  {dateText(h)}
                  {h.end ? ` · ${fill(x.days, { n: String(diffDays(h.date, h.end) + 1) })}` : ""}
                  {h.hillOnly ? ` · ${x.hill}` : ""}
                </span>
              </span>

              <span className="shrink-0 text-xs font-semibold text-[var(--muted)]">{away(h)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* the whole year */}

      <section>
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold">{fill(x.all, { y: String(year) })}</h2>

          <div className="flex gap-1 rounded-full border border-[var(--border)] bg-[var(--card)] p-0.5">
            {HOLIDAY_YEARS.map((y) => (
              <button
                key={y}
                type="button"
                aria-pressed={year === y}
                onClick={() => setYear(y)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  year === y ? "bg-[var(--foreground)] text-[var(--background)]" : "text-[var(--muted)]"
                }`}
              >
                {y}
              </button>
            ))}
          </div>
        </div>

        <ul className="divide-y divide-[var(--border)] rounded-3xl border border-[var(--border)] bg-[var(--card)] px-4">
          {holidaysOf(year).map((h) => (
            <li key={h.date} className="flex items-baseline justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0">
                {name(h)}
                {h.moon ? " *" : ""}
              </span>

              <span className="shrink-0 text-xs font-semibold text-[var(--muted)]">{dateText(h)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="space-y-1 px-1 text-[11px] leading-relaxed text-[var(--muted)]">
        <p>* {x.moon}</p>
        <p>{x.tip}</p>
        <p>{fill(x.source, { d: HOLIDAYS_CHECKED })}</p>
      </div>
    </div>
  );
}
