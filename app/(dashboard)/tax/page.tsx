"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ChevronRight, ExternalLink } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import {
  addCustomReminder,
  getCustomReminders,
} from "@/app/data/customReminders";
import { getTransactions } from "@/app/data/transactions";
import {
  TAX_CHECKED,
  incomeTax,
  recordedIncome,
  type TaxGroup,
} from "@/app/data/tax";

const TEXT = {
  en: {
    title: "Tax and e-TIN",
    sub: "Know your tax before you file",
    summaryTitle: "Your return summary",
    summaryBody:
      "Income, what you own and what you owe, ready to copy or share.",
    estimate: "Your tax this year",
    income: "Your taxable income",
    incomeHint:
      "Use the taxable income on your salary certificate or your own records.",
    fromApp: "Use the income you recorded",
    lastYear: "Jul {a} – Jun {b}",
    lastYearHint: "the year these rates are for",
    thisYear: "This year so far",
    thisYearHint: "Jul {a} until today",
    entries: "{n} entries",
    appNote:
      "This adds up what you saved as Income. Your taxable income can be different (some pay is exempt, and other income may not be in the app).",
    perYear: "Per year",
    perMonth: "Per month",
    group: "Who are you?",
    groups: {
      general: "General",
      woman65: "Woman or 65+",
      disabled: "Person with disability",
      fighter: "Freedom fighter",
    } as Record<TaxGroup, string>,
    first: "This is my first year paying tax",
    free: "Tax-free up to {a}",
    nothing: "No tax to pay at this income. You may still need an e-TIN.",
    minNote: "Minimum tax applied",
    effective: "{p}% of your income",
    how: "How it is worked out",
    freePart: "First {a}",
    zero: "No tax",
    saveGoal: "Remind me",
    saved:
      "Reminders added. They show in the bell on your Home page when the day is near.",
    savedAlready: "You already have these reminders.",
    remindWhat: "We will remind you to:",
    remindList: [
      "Set money aside for tax, on the 1st of each month",
      "Get your papers ready, on 1 December",
      "File your return, on 20 December (check the last date on NBR)",
    ],
    remMonthly: "Set aside {a} for income tax",
    remPapers: "Get your tax papers ready",
    remFile: "Income tax return: check the last date on NBR",
    perMonthSave: "About {a} a month until {d}",
    needTitle: "Do I need an e-TIN?",
    need: [
      "Most people who file a return need one. It is free.",
      "Many banks, loans, visas, plots and company licences ask for it.",
      "It is a good idea to get one even if your income is under the limit.",
    ],
    stepsTitle: "Get your e-TIN online",
    steps: [
      "Open the NBR website and tap Registration.",
      "Enter your mobile number, email and a password.",
      "Type the SMS code to activate.",
      "Choose Individual and New registration.",
      "Fill in your job or income source, NID and address.",
      "Save your e-TIN certificate as a PDF.",
    ],
    have: "Keep ready: mobile number, email, NID. It costs nothing.",
    open: "Open NBR e-TIN page",
    listTitle: "Before you file your return",
    list: [
      "e-TIN certificate",
      "NID",
      "Salary certificate or proof of income",
      "Bank statements for the year",
      "List of what you own (land, flat, car, savings)",
      "List of loans you owe",
      "Proof of DPS, savings certificates, insurance",
      "Tax already cut (TDS) papers",
    ],
    listNote: "A usual list. The form may ask for more.",
    dueTitle: "Return date",
    due: "Under the Finance Act 2026 the old 30 November date is gone, and NBR can no longer extend the date. For income from 1 Jul 2025 to 30 Jun 2026, published summaries say to file by 31 December 2026 to avoid extra tax. After that, extra tax applies. Confirm the exact date and charges on the NBR site.",
    file: "Open NBR tax return site",
    sources:
      "These rates are for tax year 2026-27 (income from 1 Jul 2025 to 30 Jun 2026). Checked on {d} from published summaries, not from NBR's own text. Check with NBR or a tax lawyer before you file. This is a guide, not tax advice, and the app is not connected to NBR.",
    notIncluded:
      "Not included: tax rebates for savings and investment, and special cases.",
  },
  bn: {
    title: "কর ও ই-টিআইএন",
    sub: "রিটার্ন দেওয়ার আগে নিজের কর জানুন",
    summaryTitle: "আপনার রিটার্নের সারসংক্ষেপ",
    summaryBody: "আয়, যা আছে ও যা দেনা, কপি বা শেয়ার করার জন্য তৈরি।",
    estimate: "এ বছর আপনার কর",
    income: "আপনার করযোগ্য আয়",
    incomeHint: "বেতনের সার্টিফিকেট বা নিজের হিসাব থেকে করযোগ্য আয় দিন।",
    fromApp: "অ্যাপে লেখা আয় ব্যবহার করুন",
    lastYear: "জুলাই {a} – জুন {b}",
    lastYearHint: "এই হার যে বছরের জন্য",
    thisYear: "এ বছর এ পর্যন্ত",
    thisYearHint: "জুলাই {a} থেকে আজ পর্যন্ত",
    entries: "{n}টি এন্ট্রি",
    appNote:
      "আপনি যা আয় হিসেবে লিখেছেন তার যোগফল। করযোগ্য আয় আলাদা হতে পারে (বেতনের কিছু অংশ ছাড়, আর অন্য আয় অ্যাপে নাও থাকতে পারে)।",
    perYear: "বছরে",
    perMonth: "মাসে",
    group: "আপনি কে?",
    groups: {
      general: "সাধারণ",
      woman65: "নারী বা ৬৫+",
      disabled: "প্রতিবন্ধী ব্যক্তি",
      fighter: "মুক্তিযোদ্ধা",
    } as Record<TaxGroup, string>,
    first: "এটা আমার প্রথম কর দেওয়ার বছর",
    free: "{a} পর্যন্ত কর নেই",
    nothing: "এই আয়ে কোনো কর নেই। তবু ই-টিআইএন লাগতে পারে।",
    minNote: "ন্যূনতম কর ধরা হয়েছে",
    effective: "আয়ের {p}%",
    how: "কীভাবে হিসাব হলো",
    freePart: "প্রথম {a}",
    zero: "কর নেই",
    saveGoal: "আমাকে মনে করিয়ে দিন",
    saved: "রিমাইন্ডার যোগ হয়েছে। দিন ঘনিয়ে এলে হোম পাতার ঘণ্টায় দেখবেন।",
    savedAlready: "এই রিমাইন্ডারগুলো আপনার আগেই আছে।",
    remindWhat: "আমরা মনে করিয়ে দেব:",
    remindList: [
      "প্রতি মাসের ১ তারিখে করের জন্য টাকা আলাদা রাখতে",
      "১ ডিসেম্বর কাগজপত্র তৈরি রাখতে",
      "২০ ডিসেম্বর রিটার্ন দিতে (শেষ তারিখ এনবিআরে দেখে নিন)",
    ],
    remMonthly: "আয়করের জন্য {a} আলাদা রাখুন",
    remPapers: "কর রিটার্নের কাগজপত্র তৈরি রাখুন",
    remFile: "আয়কর রিটার্ন: এনবিআরে শেষ তারিখ দেখে নিন",
    perMonthSave: "{d} পর্যন্ত মাসে প্রায় {a}",
    needTitle: "আমার কি ই-টিআইএন লাগবে?",
    need: [
      "রিটার্ন দেন এমন বেশিরভাগ মানুষের লাগে। এটা বিনামূল্যে।",
      "অনেক ব্যাংক, ঋণ, ভিসা, জমি ও ট্রেড লাইসেন্সে এটা চায়।",
      "আয় সীমার নিচে হলেও একটি করে রাখা ভালো।",
    ],
    stepsTitle: "অনলাইনে ই-টিআইএন নিন",
    steps: [
      "এনবিআর ওয়েবসাইট খুলে Registration চাপুন।",
      "মোবাইল নম্বর, ইমেইল ও পাসওয়ার্ড দিন।",
      "এসএমএসে আসা কোড লিখে চালু করুন।",
      "Individual ও New registration বাছুন।",
      "পেশা বা আয়ের উৎস, এনআইডি ও ঠিকানা দিন।",
      "ই-টিআইএন সার্টিফিকেট পিডিএফ করে রাখুন।",
    ],
    have: "হাতে রাখুন: মোবাইল নম্বর, ইমেইল, এনআইডি। কোনো খরচ নেই।",
    open: "এনবিআরের ই-টিআইএন পাতা খুলুন",
    listTitle: "রিটার্ন দেওয়ার আগে",
    list: [
      "ই-টিআইএন সার্টিফিকেট",
      "এনআইডি",
      "বেতনের সার্টিফিকেট বা আয়ের প্রমাণ",
      "বছরের ব্যাংক স্টেটমেন্ট",
      "আপনার সম্পদের তালিকা (জমি, ফ্ল্যাট, গাড়ি, সঞ্চয়)",
      "আপনার ঋণের তালিকা",
      "ডিপিএস, সঞ্চয়পত্র, বীমার প্রমাণ",
      "আগে কাটা কর (টিডিএস) এর কাগজ",
    ],
    listNote: "সাধারণ তালিকা। ফর্মে আরও চাইতে পারে।",
    dueTitle: "রিটার্নের তারিখ",
    due: "অর্থ আইন ২০২৬ অনুযায়ী আগের ৩০ নভেম্বরের তারিখ আর নেই, আর এনবিআর তারিখ বাড়াতে পারে না। ১ জুলাই ২০২৫ থেকে ৩০ জুন ২০২৬ এর আয়ের জন্য প্রকাশিত সারসংক্ষেপ বলছে বাড়তি কর এড়াতে ৩১ ডিসেম্বর ২০২৬ এর মধ্যে রিটার্ন দিতে হবে। এরপর বাড়তি কর প্রযোজ্য। সঠিক তারিখ ও হার এনবিআরের সাইটে মিলিয়ে নিন।",
    file: "এনবিআরের রিটার্ন সাইট খুলুন",
    sources:
      "এই হার ২০২৬-২৭ কর বছরের (১ জুলাই ২০২৫ থেকে ৩০ জুন ২০২৬ এর আয়)। {d} তারিখে প্রকাশিত সারসংক্ষেপ থেকে দেখা, এনবিআরের নিজস্ব পাঠ থেকে নয়। রিটার্ন দেওয়ার আগে এনবিআর বা কর আইনজীবীর কাছে মিলিয়ে নিন। এটি একটি নির্দেশিকা, কর পরামর্শ নয়, আর অ্যাপটি এনবিআরের সাথে যুক্ত নয়।",
    notIncluded: "ধরা হয়নি: সঞ্চয় ও বিনিয়োগের কর রেয়াত এবং বিশেষ ক্ষেত্র।",
  },
};

const fill = (s: string, v: Record<string, string>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const KEY = "myfinance-tax-checklist";
const NBR = "https://incometax.gov.bd";

const card = "rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4";
const inputCls =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-base font-semibold text-[var(--foreground)] outline-none focus:border-[var(--primary)]";

/* The 31 December the saving plan aims for (the last day to file without
   extra tax, per published summaries of the Finance Act 2026). Once December
   has started there is no time left to save for this one, so aim at next year's. */
function nextDeadline(now = new Date()) {
  const y = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();

  return new Date(y, 11, 31);
}

export default function TaxPage() {
  const { language } = useLanguage();
  const bn = language === "bn";
  const x = bn ? TEXT.bn : TEXT.en;

  const [raw, setRaw] = useState("");
  const [per, setPer] = useState<"year" | "month">("year");
  const [group, setGroup] = useState<TaxGroup>("general");
  const [first, setFirst] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const [last, setLast] = useState({ total: 0, count: 0 });
  const [now, setNow] = useState({ total: 0, count: 0 });

  const today = new Date();
  const curStart =
    today.getMonth() >= 6 ? today.getFullYear() : today.getFullYear() - 1;

  useEffect(() => {
    const load = () => {
      try {
        const v = JSON.parse(localStorage.getItem(KEY) || "[]");

        if (Array.isArray(v)) setDone(v);
      } catch {}
    };

    const loadIncome = () => {
      const list = getTransactions();
      const d = new Date();
      const start = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;

      setLast(recordedIncome(list, start - 1));
      setNow(recordedIncome(list, start));
    };

    load();
    loadIncome();

    window.addEventListener("transactionsUpdated", loadIncome);

    return () => window.removeEventListener("transactionsUpdated", loadIncome);
  }, []);

  const toggle = (i: number) => {
    const next = done.includes(i) ? done.filter((d) => d !== i) : [...done, i];

    setDone(next);

    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  const amount = Number(raw) || 0;
  const yearly = per === "month" ? amount * 12 : amount;
  const r = incomeTax(yearly, group, first);

  const due = nextDeadline();
  const dueText = due.toLocaleDateString(bn ? "bn-BD-u-nu-latn" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const monthsLeft = Math.max(
    (due.getFullYear() - new Date().getFullYear()) * 12 +
      due.getMonth() -
      new Date().getMonth(),
    1,
  );
  const monthly = Math.ceil(r.tax / monthsLeft);

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-xl font-bold">{x.title}</h1>
        <p className="text-sm text-[var(--muted)]">{x.sub}</p>
      </div>

      <Link
        href="/tax/summary"
        className="flex items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4 active:scale-[0.99]"
      >
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl"
          style={{
            background: "color-mix(in srgb, var(--gold) 16%, var(--card))",
          }}
        >
          🧾
        </span>

        <span className="min-w-0 flex-1">
          <b className="block text-base">{x.summaryTitle}</b>
          <span className="block text-xs text-[var(--muted)]">
            {x.summaryBody}
          </span>
        </span>

        <ChevronRight size={18} className="text-[var(--muted)]" />
      </Link>

      {/* estimate */}
      <section className="rounded-3xl bg-[var(--forest)] p-5 text-[var(--on-forest)]">
        <p className="text-sm opacity-80">{x.estimate}</p>
        <p className="mt-1 text-4xl font-bold [font-variant-numeric:tabular-nums]">
          {formatCurrency(r.tax)}
        </p>

        {yearly > 0 && r.tax > 0 && (
          <p className="mt-1 text-sm opacity-85">
            {fill(x.effective, { p: (r.effective * 100).toFixed(1) })}
            {r.minimumApplied ? ` · ${x.minNote}` : ""}
          </p>
        )}

        {yearly > 0 && r.tax === 0 && (
          <p className="mt-1 text-sm opacity-85">{x.nothing}</p>
        )}

        <p className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs">
          {fill(x.free, { a: formatCurrency(r.limit) })}
        </p>
      </section>

      {/* inputs */}
      <section className={card + " space-y-4"}>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-semibold">{x.income}</span>

            <span className="flex rounded-full bg-[var(--background)] p-0.5 text-xs font-bold">
              {(["year", "month"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPer(p)}
                  className={`rounded-full px-3 py-1 ${per === p ? "bg-[var(--primary)] text-white" : "text-[var(--muted)]"}`}
                >
                  {p === "year" ? x.perYear : x.perMonth}
                </button>
              ))}
            </span>
          </div>

          <input
            inputMode="numeric"
            value={raw}
            onChange={(e) => setRaw(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="৳"
            className={inputCls}
          />
          <p className="mt-1 text-xs text-[var(--muted)]">{x.incomeHint}</p>

          {(last.total > 0 || now.total > 0) && (
            <div className="mt-3 rounded-2xl bg-[var(--background)] p-3">
              <p className="mb-2 text-xs font-bold">{x.fromApp}</p>

              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    r: last,
                    title: fill(x.lastYear, {
                      a: String(curStart - 1),
                      b: String(curStart),
                    }),
                    hint: x.lastYearHint,
                  },
                  {
                    r: now,
                    title: x.thisYear,
                    hint: fill(x.thisYearHint, { a: String(curStart) }),
                  },
                ].map((o) => (
                  <button
                    key={o.title}
                    type="button"
                    disabled={o.r.total <= 0}
                    onClick={() => {
                      setPer("year");
                      setRaw(String(o.r.total));
                    }}
                    className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-2.5 text-left active:scale-[0.98] disabled:opacity-40"
                  >
                    <span className="block text-xs font-bold">{o.title}</span>
                    <span className="block text-base font-bold [font-variant-numeric:tabular-nums]">
                      {formatCurrency(o.r.total)}
                    </span>
                    <span className="block text-[11px] text-[var(--muted)]">
                      {fill(x.entries, { n: String(o.r.count) })} · {o.hint}
                    </span>
                  </button>
                ))}
              </div>

              <p className="mt-2 text-[11px] text-[var(--muted)]">
                {x.appNote}
              </p>
            </div>
          )}
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">{x.group}</p>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(x.groups) as TaxGroup[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroup(g)}
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                  group === g
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] text-[var(--foreground)]"
                }`}
              >
                {x.groups[g]}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={first}
            onChange={(e) => setFirst(e.target.checked)}
            className="h-5 w-5 accent-[var(--primary)]"
          />
          {x.first}
        </label>
      </section>

      {/* breakdown */}
      {yearly > 0 && (
        <section className={card}>
          <p className="mb-2 text-sm font-bold">{x.how}</p>

          <ul className="divide-y divide-[var(--border)] text-sm [font-variant-numeric:tabular-nums]">
            <li className="flex justify-between py-2">
              <span>{fill(x.freePart, { a: formatCurrency(r.limit) })}</span>
              <span className="text-[var(--muted)]">{x.zero}</span>
            </li>

            {r.parts.map((p, i) => (
              <li key={i} className="flex justify-between gap-3 py-2">
                <span>
                  {formatCurrency(Math.round(p.amount))} ×{" "}
                  {Math.round(p.rate * 100)}%
                </span>
                <b>{formatCurrency(Math.round(p.tax))}</b>
              </li>
            ))}
          </ul>

          {r.tax > 0 && (
            <div className="mt-3 space-y-2">
              <p className="rounded-2xl bg-[var(--gold-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--primary)]">
                {fill(x.perMonthSave, {
                  a: formatCurrency(monthly),
                  d: dueText,
                })}
              </p>

              <div className="rounded-2xl bg-[var(--background)] px-4 py-3 text-sm">
                <p className="mb-1 font-semibold">{x.remindWhat}</p>

                <ul className="space-y-1 text-[var(--muted)]">
                  {x.remindList.map((t) => (
                    <li key={t} className="flex gap-2">
                      <Check
                        size={14}
                        className="mt-1 shrink-0 text-[var(--success)]"
                      />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  const y = due.getFullYear();
                  const t = new Date();
                  const nm = new Date(t.getFullYear(), t.getMonth() + 1, 1);
                  const first = `${nm.getFullYear()}-${String(nm.getMonth() + 1).padStart(2, "0")}-01`;

                  const wanted = [
                    {
                      title: fill(x.remMonthly, { a: formatCurrency(monthly) }),
                      date: first,
                      repeat: "monthly" as const,
                    },
                    {
                      title: x.remPapers,
                      date: `${y}-12-01`,
                      repeat: "yearly" as const,
                    },
                    {
                      title: x.remFile,
                      date: `${y}-12-20`,
                      repeat: "yearly" as const,
                    },
                  ];

                  const have = getCustomReminders().map((c) => c.title);
                  const fresh = wanted.filter((w) => !have.includes(w.title));

                  fresh.forEach((w) => addCustomReminder(w));
                  setSaid(fresh.length ? x.saved : x.savedAlready);
                }}
                className="w-full rounded-2xl bg-[var(--primary)] px-5 py-3 text-base font-bold text-white active:scale-[0.98]"
              >
                {x.saveGoal}
              </button>
            </div>
          )}

          {said && (
            <p
              role="status"
              className="mt-2 text-sm font-semibold text-[var(--success)]"
            >
              ✓ {said}
            </p>
          )}

          <p className="mt-3 text-xs text-[var(--muted)]">{x.notIncluded}</p>
        </section>
      )}

      {/* e-TIN */}
      <section className={card}>
        <p className="text-base font-bold">{x.needTitle}</p>

        <ul className="mt-2 space-y-1.5 text-sm">
          {x.need.map((t) => (
            <li key={t} className="flex gap-2">
              <Check
                size={16}
                className="mt-0.5 shrink-0 text-[var(--success)]"
              />
              {t}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="mt-3 flex w-full items-center justify-between rounded-2xl bg-[var(--background)] px-4 py-3 text-sm font-bold"
        >
          {x.stepsTitle}
          <ChevronDown size={18} className={open ? "rotate-180" : ""} />
        </button>

        {open && (
          <div className="mt-3 space-y-3">
            <ol className="space-y-2 text-sm">
              {x.steps.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{s}</span>
                </li>
              ))}
            </ol>

            <p className="text-xs text-[var(--muted)]">{x.have}</p>

            <a
              href={NBR}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--primary)] px-4 py-3 text-sm font-bold text-[var(--primary)]"
            >
              {x.open} <ExternalLink size={15} />
            </a>
          </div>
        )}
      </section>

      {/* checklist */}
      <section className={card}>
        <p className="text-base font-bold">{x.listTitle}</p>

        <ul className="mt-2 space-y-1">
          {x.list.map((t, i) => {
            const on = done.includes(i);

            return (
              <li key={t}>
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  className="flex w-full items-center gap-3 py-1.5 text-left text-sm"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                      on
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                        : "border-[var(--border)]"
                    }`}
                  >
                    {on && <Check size={14} />}
                  </span>
                  <span
                    className={on ? "text-[var(--muted)] line-through" : ""}
                  >
                    {t}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <p className="mt-2 text-xs text-[var(--muted)]">{x.listNote}</p>
      </section>

      {/* date */}
      <section className={card}>
        <p className="text-base font-bold">{x.dueTitle}</p>
        <p className="mt-1 text-sm">{x.due}</p>

        <a
          href={NBR}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-[var(--primary)] px-4 py-3 text-sm font-bold text-[var(--primary)]"
        >
          {x.file} <ExternalLink size={15} />
        </a>
      </section>

      <p className="px-1 text-center text-[11px] text-[var(--muted)]">
        {fill(x.sources, { d: TAX_CHECKED })}
      </p>
    </div>
  );
}
