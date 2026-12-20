"use client";

import { useEffect, useState } from "react";

import { sayAmount } from "@/app/data/format";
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

/* ---------- Balance chart: bars of daily movement, value line, invested line ---------- */

type Range = "1w" | "1m" | "3m" | "all";

const RANGES: [Range, number, string, string][] = [
  ["1w", 7, "1W", "১ সপ্তাহ"],
  ["1m", 30, "1M", "১ মাস"],
  ["3m", 90, "3M", "৩ মাস"],
  ["all", 100000, "All", "সব"],
];

export function BalanceChart({
  history,
  invested,
  lang,
  onChange,
  header,
}: {
  history: PortfolioSnapshot[];
  invested: number;
  lang: Lang;
  onChange?: (change: { pct: number; amount: number } | null) => void;
  // The big number and chip. They sit on top of the chart, like the bars rising behind them.
  header?: React.ReactNode;
}) {
  const x = TEXT[lang];
  const [range, setRange] = useState<Range>("1m");
  const [active, setActive] = useState<number | null>(null);

  const days = RANGES.find((r) => r[0] === range)![1];
  const cutoff = new Date();

  cutoff.setDate(cutoff.getDate() - days);

  const cut = cutoff.toISOString().slice(0, 10);
  const points = history.filter((p) => p.date >= cut).slice(-90);
  const enough = points.length >= 2;

  const first = points[0];
  const lastPoint = points[points.length - 1];
  const changeAmount = enough ? lastPoint.value - first.value : 0;
  const changePct = enough && first.value > 0 ? (changeAmount / first.value) * 100 : 0;

  useEffect(() => {
    onChange?.(enough ? { pct: changePct, amount: changeAmount } : null);
  }, [enough, changePct, changeAmount, onChange]);

  const W = 340;
  const H = 236;
  const padX = 6;
  const bottom = 46; // room for the day labels
  const baseY = H - bottom;
  const linesTop = 118; // the lines live in the lower part, the number sits above
  const linesBottom = baseY - 12;

  const values = points.map((p) => p.value);
  const lo = Math.min(...values, invested);
  const hi = Math.max(...values, invested);
  const span = hi - lo || 1;
  const yOf = (v: number) => linesTop + (1 - (v - lo) / span) * (linesBottom - linesTop);
  const xOf = (i: number) => padX + (i / Math.max(points.length - 1, 1)) * (W - padX * 2);

  const moves = points.map((p, i) => (i === 0 ? 0 : Math.abs(p.value - points[i - 1].value)));
  const maxMove = Math.max(...moves, 1);

  const path = (get: (i: number) => number) =>
    points.map((_, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)} ${get(i).toFixed(1)}`).join(" ");

  const idx = active ?? points.length - 1;
  const cur = points[idx];

  const pick = (clientX: number, el: SVGSVGElement) => {
    const rect = el.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * W;

    setActive(Math.max(0, Math.min(points.length - 1, Math.round(((px - padX) / (W - padX * 2)) * (points.length - 1)))));
  };

  const marks = enough
    ? Array.from(new Set([0, 1, 2, 3, 4].map((k) => Math.round((k / 4) * (points.length - 1)))))
    : [];

  const labelOf = (iso: string) => {
    const d = new Date(iso + "T00:00:00");

    return {
      top: String(d.getDate()),
      bottom: d.toLocaleDateString(lang === "bn" ? "bn-BD-u-nu-latn" : "en-US", range === "1w" ? { weekday: "short" } : { month: "short" }),
    };
  };

  const tipText = cur ? formatCurrency(cur.value) : "";
  const tipW = Math.max(70, tipText.length * 7 + 18);
  const tipX = cur ? Math.max(tipW / 2, Math.min(W - tipW / 2, xOf(idx))) : 0;
  const tipY = cur ? Math.max(4, yOf(cur.value) - 44) : 0;

  return (
    <section>
      <div className="relative">
        {enough ? (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full select-none"
            style={{ touchAction: "pan-y" }}
            role="img"
            aria-label={x.overTime}
            onPointerDown={(e) => pick(e.clientX, e.currentTarget)}
            onPointerMove={(e) => (e.buttons > 0 || e.pointerType === "mouse") && pick(e.clientX, e.currentTarget)}
            onPointerLeave={() => setActive(null)}
          >
            {points.map((p, i) => (
              <line
                key={p.id}
                x1={xOf(i)}
                x2={xOf(i)}
                y1={baseY}
                y2={baseY - Math.max(6, (moves[i] / maxMove) * 150)}
                stroke="var(--card)"
                strokeOpacity=".85"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            ))}

            <path d={path(() => yOf(invested))} fill="none" stroke="#9FB4C7" strokeWidth="3" strokeLinecap="round" opacity=".9" />
            <path d={path((i) => yOf(points[i].value))} fill="none" stroke="var(--gold)" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" />

            {cur && (
              <>
                <circle cx={xOf(idx)} cy={yOf(cur.value)} r="4.5" fill="var(--gold)" stroke="var(--card)" strokeWidth="2" />

                {active !== null && (
                  <>
                    <line x1={xOf(idx)} x2={xOf(idx)} y1={tipY + 24} y2={baseY} stroke="var(--foreground)" strokeWidth="2" />
                    <circle cx={xOf(idx)} cy={tipY + 24} r="3.5" fill="var(--foreground)" />

                    <g transform={`translate(${tipX} ${tipY})`}>
                      <rect x={-tipW / 2} width={tipW} height="24" rx="8" fill="var(--foreground)" />
                      <text y="16.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--background)">
                        {tipText}
                      </text>
                    </g>
                  </>
                )}
              </>
            )}

            {marks.map((i) => {
              const l = labelOf(points[i].date);
              const on = i === idx;
              const anchor = i === 0 ? "start" : i === points.length - 1 ? "end" : "middle";
              const px = i === 0 ? padX : i === points.length - 1 ? W - padX : xOf(i);

              return (
                <text key={i} x={px} textAnchor={anchor} fill={on ? "var(--foreground)" : "var(--muted)"} fontWeight={on ? 700 : 500}>
                  <tspan x={px} y={H - 26} fontSize="15">
                    {l.top}
                  </tspan>
                  <tspan x={px} y={H - 8} fontSize="12">
                    {l.bottom}
                  </tspan>
                </text>
              );
            })}
          </svg>
        ) : (
          <div className="pt-1">
            {header}
            <div className="glass mx-1 mt-4 rounded-3xl p-5 text-center text-xs text-[var(--muted)]">{x.noHistory}</div>
          </div>
        )}

        {enough && <div className="pointer-events-none absolute inset-x-0 top-1">{header}</div>}
      </div>

      <div className="mt-1 flex items-center justify-between gap-2 px-1">
        <div className="glass flex gap-0.5 rounded-full p-0.5">
          {RANGES.map(([id, , en, bn]) => (
            <button
              key={id}
              type="button"
              aria-pressed={range === id}
              onClick={() => {
                setRange(id);
                setActive(null);
              }}
              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                range === id ? "bg-[var(--foreground)] text-[var(--background)]" : "text-[var(--muted)]"
              }`}
            >
              {lang === "bn" ? bn : en}
            </button>
          ))}
        </div>

        <p className="flex items-center gap-3 text-[11px] text-[var(--muted)]">
          <span className="flex items-center gap-1">
            <i className="inline-block h-1 w-3 rounded" style={{ background: "var(--gold)" }} />
            {x.value}
          </span>

          <span className="flex items-center gap-1">
            <i className="inline-block h-1 w-3 rounded" style={{ background: "#9FB4C7" }} />
            {x.invested}
          </span>
        </p>
      </div>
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
    <section className="glass rounded-3xl p-4">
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
    <section className="glass rounded-3xl p-4">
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
