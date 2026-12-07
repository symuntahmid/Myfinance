"use client";

import { useState } from "react";

import { sayAmount } from "@/app/data/vision";
import type { PortfolioSnapshot } from "@/app/data/portfolioHistory";
import { TYPE_INFO } from "@/app/data/investLearn";
import type { Investment } from "@/app/data/investments";
import { formatCurrency } from "@/app/utils/currency";

type Lang = "en" | "bn";

const TEXT = {
  en: {
    overTime: "Value over time",
    invested: "You put in",
    value: "Value",
    noHistory: "Your chart grows each day you open the app or update a value.",
    compare: "Compare your investments",
    ret: "Return %",
    gain: "Gain",
    worth: "Worth",
    mix: "What it is made of",
    best: "Best",
    worst: "Weakest",
  },
  bn: {
    overTime: "সময়ের সাথে মূল্য",
    invested: "আপনি দিয়েছেন",
    value: "মূল্য",
    noHistory: "প্রতিদিন অ্যাপ খুললে বা মূল্য আপডেট করলে এই চার্ট বাড়বে।",
    compare: "বিনিয়োগ তুলনা করুন",
    ret: "রিটার্ন %",
    gain: "লাভ",
    worth: "মূল্য",
    mix: "কী দিয়ে তৈরি",
    best: "সেরা",
    worst: "দুর্বল",
  },
} as const;

const GAIN = "var(--success)";
const LOSS = "var(--sun)";

const short = (n: number, lang: Lang) => `৳ ${sayAmount(n, lang)}`;

const dayLabel = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-US", { day: "numeric", month: "short" });

/* ---------- Value over time ---------- */

export function ValueChart({
  history,
  invested,
  lang,
}: {
  history: PortfolioSnapshot[];
  invested: number;
  lang: Lang;
}) {
  const x = TEXT[lang];
  const points = history.slice(-60);
  const enough = points.length >= 2;

  const W = 320;
  const H = 150;
  const padL = 8;
  const padR = 8;
  const padT = 12;
  const padB = 22;

  const values = points.map((p) => p.value);
  const lo = Math.min(...values, invested);
  const hi = Math.max(...values, invested);
  const span = hi - lo || 1;
  const yOf = (v: number) => padT + (1 - (v - lo) / span) * (H - padT - padB);
  const xOf = (i: number) => padL + (i / Math.max(points.length - 1, 1)) * (W - padL - padR);

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)} ${yOf(p.value).toFixed(1)}`).join(" ");
  const area = enough ? `${line} L${xOf(points.length - 1)} ${H - padB} L${xOf(0)} ${H - padB} Z` : "";
  const last = points[points.length - 1];
  const up = !last || last.value >= invested;
  const color = up ? GAIN : LOSS;

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold">{x.overTime}</h2>

        <span className="flex items-center gap-3 text-[11px] text-[var(--muted)]">
          <span className="flex items-center gap-1">
            <i className="inline-block h-0.5 w-3 rounded" style={{ background: color }} />
            {x.value}
          </span>

          <span className="flex items-center gap-1">
            <i className="inline-block w-3 border-t border-dashed border-[var(--muted)]" />
            {x.invested}
          </span>
        </span>
      </div>

      {enough ? (
        <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label={x.overTime}>
          <defs>
            <linearGradient id="vfill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity=".28" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((t) => (
            <line
              key={t}
              x1={padL}
              x2={W - padR}
              y1={padT + t * (H - padT - padB)}
              y2={padT + t * (H - padT - padB)}
              stroke="var(--border)"
              strokeWidth="1"
            />
          ))}

          <line
            x1={padL}
            x2={W - padR}
            y1={yOf(invested)}
            y2={yOf(invested)}
            stroke="var(--muted)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          <path d={area} fill="url(#vfill)" />
          <path d={line} fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={xOf(points.length - 1)} cy={yOf(last.value)} r="4.5" fill={color} stroke="var(--card)" strokeWidth="2" />

          <text x={padL} y={H - 6} fontSize="10" fill="var(--muted)">
            {dayLabel(points[0].date)}
          </text>

          <text x={W - padR} y={H - 6} fontSize="10" fill="var(--muted)" textAnchor="end">
            {dayLabel(last.date)}
          </text>

          <text x={W - padR} y={padT - 2} fontSize="10" fill="var(--muted)" textAnchor="end">
            {short(hi, lang)}
          </text>
        </svg>
      ) : (
        <div className="mt-3 rounded-2xl border border-dashed border-[var(--border)] p-5 text-center text-xs text-[var(--muted)]">
          {x.noHistory}
        </div>
      )}
    </section>
  );
}

/* ---------- Compare holdings ---------- */

type Metric = "ret" | "gain" | "worth";

export function CompareBars({ items, lang }: { items: Investment[]; lang: Lang }) {
  const x = TEXT[lang];
  const [metric, setMetric] = useState<Metric>("ret");

  const rows = items
    .map((item) => {
      const invested = Number(item.investedAmount) || 0;
      const current = Number(item.currentValue) || 0;
      const gain = current - invested;

      return {
        id: item.id,
        name: item.name,
        emoji: TYPE_INFO[item.type]?.emoji ?? "💼",
        value: metric === "ret" ? (invested > 0 ? (gain / invested) * 100 : 0) : metric === "gain" ? gain : current,
      };
    })
    .sort((a, b) => b.value - a.value);

  if (rows.length === 0) return null;

  const max = Math.max(...rows.map((r) => r.value), 0);
  const min = Math.min(...rows.map((r) => r.value), 0);
  const span = max - min || 1;
  const zero = (-min / span) * 100; // where the zero line sits, in %

  const label = (v: number) =>
    metric === "ret"
      ? `${v >= 0 ? "+" : "-"}${Math.abs(Math.round(v * 10) / 10).toLocaleString("en-US")}%`
      : metric === "gain"
      ? `${v >= 0 ? "+" : "-"}${short(Math.abs(v), lang)}`
      : short(v, lang);

  const options: [Metric, string][] = [
    ["ret", x.ret],
    ["gain", x.gain],
    ["worth", x.worth],
  ];

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4">
      <h2 className="text-sm font-semibold">{x.compare}</h2>

      <div className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-[var(--border)]/60 p-1">
        {options.map(([id, text]) => (
          <button
            key={id}
            type="button"
            aria-pressed={metric === id}
            onClick={() => setMetric(id)}
            className={`rounded-full py-1.5 text-xs font-bold ${
              metric === id ? "bg-[var(--card)] text-[var(--primary)] shadow-sm" : "text-[var(--muted)]"
            }`}
          >
            {text}
          </button>
        ))}
      </div>

      <ul className="mt-4 space-y-3">
        {rows.map((row) => {
          const from = row.value >= 0 ? zero : zero - (Math.abs(row.value) / span) * 100;
          const width = (Math.abs(row.value) / span) * 100;
          const good = metric === "worth" || row.value >= 0;

          return (
            <li key={row.id} className="grid grid-cols-[104px_1fr_58px] items-center gap-2">
              <span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold">
                <span className="text-base">{row.emoji}</span>
                <span className="truncate">{row.name}</span>
              </span>

              <span className="relative block h-3.5 rounded bg-[var(--border)]/50">
                <span
                  className="absolute inset-y-0 rounded"
                  style={{
                    left: `${from}%`,
                    width: `${Math.max(width, 1.5)}%`,
                    background: good ? (metric === "worth" ? "var(--primary)" : GAIN) : LOSS,
                  }}
                />

                {metric !== "worth" && min < 0 && (
                  <span className="absolute inset-y-[-3px] w-px bg-[var(--muted)]" style={{ left: `${zero}%` }} />
                )}
              </span>

              <span
                className="text-right text-[11px] font-bold [font-variant-numeric:tabular-nums]"
                style={{ color: metric === "worth" ? undefined : good ? GAIN : LOSS }}
              >
                {label(row.value)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- What the portfolio is made of ---------- */

const MIX_COLORS = ["#1E8E62", "#C9A24A", "#3B82A0", "#8B6BB1", "#D9776A", "#7BA05B", "#9AA5A0"];

export function MixBar({
  mix,
  typeName,
  lang,
}: {
  mix: { type: Investment["type"]; value: number; pct: number }[];
  typeName: (type: Investment["type"]) => string;
  lang: Lang;
}) {
  const x = TEXT[lang];

  if (mix.length === 0) return null;

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4">
      <h2 className="text-sm font-semibold">{x.mix}</h2>

      <div className="mt-3 flex h-4 overflow-hidden rounded-full bg-[var(--border)]">
        {mix.map((m, i) => (
          <span
            key={m.type}
            title={`${typeName(m.type)} ${m.pct}%`}
            style={{ width: `${Math.max(m.pct, 2)}%`, background: MIX_COLORS[i % MIX_COLORS.length] }}
          />
        ))}
      </div>

      <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
        {mix.map((m, i) => (
          <li key={m.type} className="flex items-center gap-2 text-xs">
            <i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: MIX_COLORS[i % MIX_COLORS.length] }} />
            <span className="min-w-0 flex-1 truncate">{typeName(m.type)}</span>
            <b className="[font-variant-numeric:tabular-nums]">{m.pct}%</b>
          </li>
        ))}
      </ul>

      <p className="sr-only">{formatCurrency(mix.reduce((s, m) => s + m.value, 0))}</p>
    </section>
  );
}
