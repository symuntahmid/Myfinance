"use client";

import { useEffect, useState } from "react";

/* Goal climber: a line-drawn person with a flag who steps up a staircase of
   bars as a goal fills up. At 100% he stands on top, the flag waves and
   sparkles appear. `progress` is 0 to 100. `onDark` draws light lines for
   dark cards. Motion stops for reduced motion. */

const BARS = [
  { x: 55, h: 18 },
  { x: 120, h: 40 },
  { x: 185, h: 62 },
  { x: 250, h: 84 },
];
const GROUND = 190;

export default function GoalClimber({
  progress,
  done = false,
  onDark = false,
  size = 280,
  className = "",
}: {
  progress: number;
  done?: boolean;
  onDark?: boolean;
  size?: number;
  className?: string;
}) {
  const ink = onDark ? "#F4F7F5" : "var(--foreground)";
  const paper = onDark ? "rgba(255,255,255,.12)" : "var(--card)";
  const accent = onDark ? "var(--gold)" : "var(--primary)";
  const flagFill = onDark ? "var(--gold)" : "var(--primary)";

  const target = done || progress >= 75 ? 3 : progress >= 50 ? 2 : progress >= 25 ? 1 : 0;

  // Start on the first bar, then climb, so the page shows the step when it opens.
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = window.setTimeout(() => setStep(target), 450);
    return () => window.clearTimeout(id);
  }, [target]);

  const bar = BARS[step];
  const topY = GROUND - bar.h;

  return (
    <svg
      viewBox="0 0 320 200"
      width={size}
      height={(size * 200) / 320}
      aria-hidden="true"
      className={`goal-climber ${done ? "goal-done" : ""} ${className}`}
      fill="none"
      stroke={ink}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 190 H312" strokeWidth="2" />

      {/* a floating coin */}
      <g className="coach-float" style={{ animationDelay: "-1s" }}>
        <circle cx="38" cy="46" r="16" fill={paper} />
        <circle cx="38" cy="46" r="11" strokeDasharray="2 3" />
        <text x="38" y="52" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} stroke="none">৳</text>
      </g>
      <path className="coach-spark" d="M96 34v8M92 38h8M214 24v7M210.5 27.5h7" strokeWidth="1.8" />

      {/* the staircase */}
      {BARS.map((b, i) => (
        <g key={b.x}>
          <rect
            x={b.x - 23}
            y={GROUND - b.h}
            width="46"
            height={b.h}
            rx="2"
            fill={i <= step ? accent : paper}
            fillOpacity={i <= step ? 0.22 : 1}
          />
          <path d={`M${b.x + 23} ${GROUND - b.h} l6 -5 v${b.h} l-6 5`} fill={ink} fillOpacity=".12" strokeWidth="1.6" />
        </g>
      ))}

      {/* the climber */}
      <g
        className="goal-person"
        style={{ transform: `translate(${bar.x}px, ${topY}px) scale(.8)` }}
      >
        <g className="goal-hop">
          {/* flag */}
          <path d="M27 -74 V-112" strokeWidth="2.4" />
          <path className="goal-flag" d="M27 -112 H52 L46 -103 L52 -94 H27Z" fill={flagFill} />
          {/* legs and shoes */}
          <rect x="-13" y="-30" width="26" height="28" rx="3" fill={ink} />
          <path d="M0 -30 V-12" stroke={paper} strokeWidth="1.5" />
          <ellipse cx="-8" cy="0" rx="9" ry="4" fill={ink} />
          <ellipse cx="8" cy="0" rx="9" ry="4" fill={ink} />
          {/* arms */}
          <path d="M-16 -54 Q-24 -44 -20 -33" strokeWidth="6" stroke={ink} />
          <path d="M-16 -54 Q-24 -44 -20 -33" strokeWidth="3" stroke={paper} />
          <path d="M16 -54 Q27 -58 27 -72" strokeWidth="6" stroke={ink} />
          <path d="M16 -54 Q27 -58 27 -72" strokeWidth="3" stroke={paper} />
          <circle cx="27" cy="-75" r="4.5" fill={paper} />
          {/* striped shirt and tie */}
          <rect x="-17" y="-60" width="34" height="32" rx="6" fill={paper} />
          <path d="M-15 -52 H15 M-16 -45 H16 M-16 -38 H16 M-15 -31 H15" strokeWidth="1" opacity=".6" />
          <path d="M0 -58 L-4 -52 L0 -34 L4 -52Z" fill={accent} stroke="none" />
          {/* head */}
          <ellipse cx="0" cy="-73" rx="11" ry="12.5" fill={paper} />
          <path d="M-12 -74 Q-16 -92 -4 -90 Q0 -96 8 -91 Q16 -88 12 -74 Q6 -81 0 -80 Q-7 -80 -12 -74Z" fill={ink} />
          <g className="coach-eyes" stroke="none" fill={ink}>
            <ellipse cx="-4" cy="-72" rx="1.4" ry="1.9" />
            <ellipse cx="4.5" cy="-72" rx="1.4" ry="1.9" />
          </g>
          {done ? (
            <path d="M-5 -66 Q0 -59 5 -66Z" fill={ink} strokeWidth="1.2" />
          ) : (
            <path d="M-4 -66 Q0 -63 4 -66" strokeWidth="1.6" />
          )}
        </g>
      </g>

      {done && (
        <g className="coach-spark" fill={accent} stroke="none">
          <path d="M150 40 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" />
          <path d="M296 110 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" />
          <path d="M20 100 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
        </g>
      )}
    </svg>
  );
}
