"use client";

import { useEffect, useRef } from "react";

import { milestones, sayAmount } from "@/app/data/vision";

/* A slim path to the dream: a dashed line, a pin for where you are, and the
   stops on the way (1 lakh, 5 lakh, 10 lakh...). It replaces the big picture
   cards, so it takes one thin row. `compact` shows only the stops near you. */

export default function ProgressLine({
  dream,
  worth,
  lang,
  hidden = false,
  compact = false,
}: {
  dream: number;
  worth: number;
  lang: "en" | "bn";
  hidden?: boolean;
  compact?: boolean;
}) {
  const stops = [0, ...milestones(dream)]; // 0 is the start, with no label

  // The first stop above you, and how far you are along the way to it.
  let next = stops.findIndex((value) => value > worth);

  if (next === -1) next = stops.length - 1;

  const span = stops[next] - stops[next - 1];
  const frac = Math.min(Math.max((worth - stops[next - 1]) / span, 0), 1);
  const at = next - 1 + frac; // where the pin sits, in stop numbers

  // How many stops to draw.
  const lo = compact ? Math.max(0, next - 2) : 0;
  const hi = compact ? Math.min(stops.length - 1, lo + 3) : stops.length - 1;
  const shown = stops.slice(lo, hi + 1);
  const place = (index: number) => ((index - lo) / Math.max(hi - lo, 1)) * 100;
  const pinPct = Math.min(Math.max(place(at), 0), 100);

  const scroller = useRef<HTMLDivElement | null>(null);

  // On a long road, keep the pin in view.
  useEffect(() => {
    const box = scroller.current;

    if (!box || compact) return;

    box.scrollLeft = Math.max(0, (box.scrollWidth * pinPct) / 100 - box.clientWidth / 2);
  }, [pinPct, compact]);

  const width = compact ? undefined : Math.max(shown.length * 72, 280);

  return (
    <div ref={scroller} className="overflow-x-auto pb-1" role="img" aria-label={`${Math.round(at * 10) / 10}`}>
      <div className="relative mx-7 pt-8" style={{ minWidth: width, height: 78 }}>
        {/* the line: solid behind you, dashed ahead */}
        <div className="absolute left-0 right-0 top-[40px] border-t-2 border-dashed border-[var(--border)]" />
        <div
          className="absolute left-0 top-[39px] h-[3px] rounded-full bg-[var(--primary)] transition-[width] duration-700"
          style={{ width: `${pinPct}%` }}
        />

        {/* the stops */}
        {shown.map((value, offset) => {
          const index = lo + offset;
          const reached = worth >= value;
          const isDream = index === stops.length - 1;
          const isNext = index === next && !reached;

          return (
            <div key={value} className="absolute top-[33px] flex -translate-x-1/2 flex-col items-center" style={{ left: `${place(index)}%` }}>
              <span
                className={`block rounded-full border-2 ${isDream ? "h-4 w-4 -translate-y-px" : "h-3.5 w-3.5"} ${
                  reached
                    ? "border-[var(--primary)] bg-[var(--primary)]"
                    : isNext || isDream
                      ? "border-[var(--gold)] bg-[var(--card)]"
                      : "border-[var(--border)] bg-[var(--card)]"
                }`}
              />

              {index > 0 && (
                <span
                  className={`mt-2 block whitespace-nowrap text-center text-[11px] font-semibold ${
                    reached || isNext || isDream ? "" : "text-[var(--muted)]"
                  }`}
                >
                  {hidden ? "•••" : sayAmount(value, lang)}
                </span>
              )}
            </div>
          );
        })}

        {/* the pin: where you are now */}
        <div
          className="absolute top-[7px] -translate-x-1/2 transition-[left] duration-700"
          style={{ left: `${pinPct}%` }}
        >
          <svg width="24" height="32" viewBox="0 0 24 32" aria-hidden="true">
            <path
              d="M12 31 C12 31 2 19 2 11 A10 10 0 0 1 22 11 C22 19 12 31 12 31Z"
              fill="var(--primary)"
              stroke="var(--card)"
              strokeWidth="1.5"
            />
            <circle cx="12" cy="11" r="4" fill="var(--card)" />
          </svg>
        </div>
      </div>
    </div>
  );
}
