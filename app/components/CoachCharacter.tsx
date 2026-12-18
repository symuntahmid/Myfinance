"use client";

/* Money Coach: a friendly line-drawn advisor (glasses, bow tie, tablet)
   with a coin, a chart and a calculator floating around. One accent colour
   follows the app theme. Moods: happy = wave, alert = shake and worry,
   cheer = jump and sparkle. Motion is CSS and stops for reduced motion.
   `face` shows only the head, for small buttons. */

export type CoachMood = "happy" | "alert" | "cheer";

const INK = "var(--foreground)";
const PAPER = "var(--card)";
const ACCENT = "var(--primary)";

function Sleeve({ d }: { d: string }) {
  return (
    <>
      <path d={d} stroke={INK} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={PAPER} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
}

export default function CoachCharacter({
  mood = "happy",
  size = 96,
  face = false,
  className = "",
}: {
  mood?: CoachMood;
  size?: number;
  face?: boolean;
  className?: string;
}) {
  const box = face ? [70, 38, 100, 112] : [0, 0, 240, 262];

  return (
    <svg
      viewBox={box.join(" ")}
      width={size}
      height={(size * box[3]) / box[2]}
      aria-hidden="true"
      className={`coach-char coach-${mood} ${className}`}
      fill="none"
      stroke={INK}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {!face && (
        <>
          {/* floating money things */}
          <g className="coach-float" style={{ animationDelay: "0s" }}>
            <circle cx="42" cy="70" r="20" fill={PAPER} />
            <circle cx="42" cy="70" r="15" strokeDasharray="2 3" />
            <text x="42" y="77" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK} stroke="none">৳</text>
          </g>
          <g className="coach-float" style={{ animationDelay: "-1.2s" }}>
            <rect x="148" y="14" width="56" height="42" rx="3" fill={PAPER} />
            <rect x="158" y="36" width="7" height="12" fill={ACCENT} stroke="none" />
            <rect x="170" y="30" width="7" height="18" fill={ACCENT} stroke="none" />
            <rect x="182" y="24" width="7" height="24" fill={ACCENT} stroke="none" />
            <path d="M156 32 L170 22 L178 26 L194 18" stroke={INK} />
          </g>
          <g className="coach-float" style={{ animationDelay: "-2.2s" }}>
            <g transform="translate(-186 74) rotate(-10 208 90)">
              <rect x="190" y="68" width="36" height="46" rx="4" fill={PAPER} />
              <rect x="195" y="73" width="26" height="9" rx="1.5" />
              <path d="M197 92h4M208 92h4M219 92h0M197 102h4M208 102h4M219 102h0" strokeWidth="3.2" />
            </g>
          </g>
          <path className="coach-spark" d="M92 30v8M88 34h8M24 118v7M20.5 121.5h7M228 150v7M224.5 153.5h7" strokeWidth="1.8" />

          <ellipse className="coach-shadow" cx="120" cy="258" rx="52" ry="4" fill={INK} opacity="0.12" stroke="none" />
        </>
      )}

      <g className="coach-body">
        {!face && (
          <>
            {/* torso */}
            <path d="M58 256 Q58 178 106 152 L120 168 L134 152 Q182 178 182 256" fill={PAPER} />
            <path d="M120 168 V256" strokeDasharray="5 6" strokeWidth="1.6" />
            {/* collar and bow tie */}
            <path d="M106 150 L120 168 L110 172 L98 158Z M134 150 L120 168 L130 172 L142 158Z" fill={PAPER} />
            <path d="M120 168 L106 160 L106 178Z M120 168 L134 160 L134 178Z" fill={ACCENT} />
            <circle cx="120" cy="168" r="3.4" fill={ACCENT} />

            {/* left arm holds a tablet */}
            <Sleeve d="M70 188 Q64 214 94 222" />
            <g transform="rotate(-8 112 222)">
              <rect x="88" y="198" width="54" height="42" rx="5" fill={PAPER} />
              <rect x="94" y="204" width="42" height="6" rx="2" fill={ACCENT} stroke="none" />
              <path d="M95 218h30M95 226h22" strokeWidth="2" />
            </g>
            <circle cx="96" cy="226" r="6.5" fill={PAPER} />

            {/* right arm waves */}
            <g className="coach-arm">
              <Sleeve d="M172 190 Q196 176 198 140" />
              <circle cx="198" cy="132" r="9" fill={PAPER} />
              <path d="M193 126 V117 M198 124 V114 M203 126 V117" strokeWidth="2.2" />
            </g>

            {/* neck */}
            <path d="M108 138 V152 M132 138 V152" />
          </>
        )}

        {/* head */}
        <ellipse cx="82" cy="100" rx="5" ry="7" fill={PAPER} />
        <ellipse cx="158" cy="100" rx="5" ry="7" fill={PAPER} />
        <ellipse cx="120" cy="98" rx="38" ry="42" fill={PAPER} />

        {/* hair: short, side parted */}
        <path d="M82 92 Q76 50 118 48 Q162 46 158 92 Q150 70 130 66 Q100 64 82 92Z" fill={INK} />
        <path d="M118 49 Q126 58 142 62" stroke={PAPER} strokeWidth="1.6" />

        {/* eyes + glasses */}
        <g className="coach-eyes" stroke="none" fill={INK}>
          <ellipse cx="106" cy="100" rx="3.2" ry="4.2" />
          <ellipse cx="134" cy="100" rx="3.2" ry="4.2" />
        </g>
        <circle cx="106" cy="100" r="11" strokeWidth="2.2" />
        <circle cx="134" cy="100" r="11" strokeWidth="2.2" />
        <path d="M117 99 Q120 96 123 99 M95 98 L84 96 M145 98 L156 96" strokeWidth="2" />

        <circle cx="94" cy="118" r="5" fill="#F48C8C" opacity="0.5" stroke="none" />
        <circle cx="146" cy="118" r="5" fill="#F48C8C" opacity="0.5" stroke="none" />
        <path d="M122 106 Q118 112 122 114" strokeWidth="1.8" />

        {mood === "alert" ? (
          <>
            <path d="M96 84 L112 88 M144 84 L128 88" strokeWidth="2.6" />
            <ellipse cx="120" cy="127" rx="5" ry="6" fill={INK} />
            <path className="coach-sweat" d="M160 80 Q166 90 160 94 Q154 90 160 80Z" fill="#7CC4F2" stroke="none" />
          </>
        ) : mood === "cheer" ? (
          <path d="M104 122 Q120 142 136 122Z" fill={INK} />
        ) : (
          <path d="M107 124 Q120 135 133 124" strokeWidth="2.8" />
        )}
      </g>
    </svg>
  );
}
