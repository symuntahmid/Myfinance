"use client";

/* Coin Coach: a small original character (a friendly gold coin) that
   waves, blinks and bobs. The mood changes what it does:
   happy = wave, alert = shake and look worried, cheer = jump.
   All motion is CSS and stops for people who prefer reduced motion. */

export type CoachMood = "happy" | "alert" | "cheer";

export default function CoachCharacter({
  mood = "happy",
  size = 96,
  className = "",
}: {
  mood?: CoachMood;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 130"
      width={size}
      height={(size * 130) / 120}
      aria-hidden="true"
      className={`coach-char coach-${mood} ${className}`}
    >
      <defs>
        <radialGradient id="coachCoin" cx="35%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#FFE9A3" />
          <stop offset="55%" stopColor="#F5B73B" />
          <stop offset="100%" stopColor="#D98E12" />
        </radialGradient>
      </defs>

      <ellipse className="coach-shadow" cx="60" cy="123" rx="28" ry="5" fill="#000" opacity="0.18" />

      <g className="coach-body">
        {/* waving arm (behind the coin edge) */}
        <g className="coach-arm">
          <path d="M96 66 Q112 58 110 40" stroke="#D98E12" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="110" cy="37" r="7" fill="#FFD36B" stroke="#D98E12" strokeWidth="2" />
        </g>
        <path d="M24 70 Q10 74 12 90" stroke="#D98E12" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="12" cy="92" r="7" fill="#FFD36B" stroke="#D98E12" strokeWidth="2" />

        {/* feet */}
        <ellipse cx="46" cy="116" rx="9" ry="5" fill="#D98E12" />
        <ellipse cx="74" cy="116" rx="9" ry="5" fill="#D98E12" />

        {/* coin */}
        <circle cx="60" cy="66" r="42" fill="url(#coachCoin)" stroke="#C47F0C" strokeWidth="3" />
        <circle cx="60" cy="66" r="34" fill="none" stroke="#C47F0C" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.6" />

        {/* sprout */}
        <path d="M60 24 Q60 14 60 10" stroke="#1F8A5B" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path className="coach-leaf" d="M60 12 Q74 4 80 14 Q68 20 60 12Z" fill="#2FB373" />
        <path className="coach-leaf" d="M60 14 Q47 8 41 17 Q52 22 60 14Z" fill="#1F8A5B" />

        {/* face */}
        <g className="coach-eyes">
          <ellipse cx="46" cy="62" rx="5" ry="6.5" fill="#3A2504" />
          <ellipse cx="74" cy="62" rx="5" ry="6.5" fill="#3A2504" />
          <circle cx="47.5" cy="60" r="1.7" fill="#fff" />
          <circle cx="75.5" cy="60" r="1.7" fill="#fff" />
        </g>
        <circle cx="36" cy="75" r="5" fill="#F48C6B" opacity="0.45" />
        <circle cx="84" cy="75" r="5" fill="#F48C6B" opacity="0.45" />

        {mood === "alert" ? (
          <>
            <path d="M39 50 L52 54 M81 50 L68 54" stroke="#3A2504" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="60" cy="80" rx="5" ry="6" fill="#3A2504" />
          </>
        ) : mood === "cheer" ? (
          <path d="M44 74 Q60 96 76 74 Z" fill="#3A2504" stroke="#3A2504" strokeWidth="2" strokeLinejoin="round" />
        ) : (
          <path d="M47 76 Q60 88 73 76" stroke="#3A2504" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        )}

        {mood === "cheer" && (
          <g className="coach-sparks" fill="#FFD36B">
            <path d="M12 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" />
            <path d="M104 16 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" />
          </g>
        )}
        {mood === "alert" && (
          <path className="coach-sweat" d="M92 42 Q98 52 92 56 Q86 52 92 42Z" fill="#7CC4F2" />
        )}
      </g>
    </svg>
  );
}
