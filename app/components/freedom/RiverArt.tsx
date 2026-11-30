"use client";

/* A boat crossing the river: left bank is where you start, the far bank
   is financial freedom. The boat moves as you finish steps. */

export function RiverScene({
  progress,
  className = "",
}: {
  progress: number; // 0 to 1
  className?: string;
}) {
  const p = Math.min(Math.max(progress, 0), 1);
  const boatX = 52 + p * 190;
  const arrived = p >= 1;

  return (
    <svg
      viewBox="0 0 320 130"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-hidden="true"
      className={`block h-28 w-full ${className}`}
    >
      <rect width="320" height="130" fill={arrived ? "#ffe7a3" : "#e3ecd0"} />

      <circle cx="160" cy="34" r="20" fill="#f4b942" opacity="0.25" />
      <circle cx="160" cy="34" r="12" fill="#f4b942" />

      <g fill="#fff" opacity="0.7" className="dp-bob">
        <ellipse cx="70" cy="24" rx="22" ry="6" />
        <ellipse cx="250" cy="30" rx="20" ry="5" />
      </g>

      {/* near bank: a hut and a palm */}
      <path d="M0 70 Q30 62 60 70 V86 H0 Z" fill="#8fae62" />
      <rect x="14" y="52" width="22" height="16" fill="#ecdcb8" />
      <path d="M10 54 L25 40 L40 54 Z" fill="#8a97a0" />
      <rect x="22" y="58" width="6" height="10" fill="#8a6a43" />
      <path d="M50 72 Q52 56 49 44" stroke="#6b5a3a" strokeWidth="2.4" fill="none" />
      {[-60, -20, 20, 60].map((rot) => (
        <ellipse key={rot} cx="49" cy="42" rx="10" ry="2.6" fill="#4f8a45" transform={`rotate(${rot} 49 44)`} />
      ))}

      {/* far bank: golden field and a lit house */}
      <path d="M260 70 Q290 62 320 70 V86 H260 Z" fill={arrived ? "#cfa83b" : "#a3a74a"} />
      <rect x="284" y="52" width="22" height="16" fill="#ecdcb8" />
      <path d="M280 54 L295 40 L310 54 Z" fill="#8a97a0" />
      <rect x="289" y="58" width="6" height="10" fill={arrived ? "#f4c542" : "#8a6a43"} />

      {/* river */}
      <rect y="84" width="320" height="46" fill="#5fa3b5" />
      <g stroke="#fff" strokeWidth="1.2" fill="none" opacity="0.5" className="dp-bob">
        <path d="M20 100 q8 -4 16 0 t16 0" />
        <path d="M120 112 q8 -4 16 0 t16 0" />
        <path d="M210 98 q8 -4 16 0 t16 0" />
        <path d="M70 120 q8 -4 16 0 t16 0" />
      </g>

      {/* boat */}
      <g style={{ transform: `translateX(${boatX}px)`, transition: "transform 0.8s ease" }}>
        <g className="dp-bob">
        <path d="M-22 88 Q0 104 22 88 L18 94 Q0 102 -18 94 Z" fill="#8a6a43" />
        <path d="M-22 88 H22" stroke="#6b4f2c" strokeWidth="2" />
        <path d="M0 88 V58" stroke="#6b4f2c" strokeWidth="2" />
        <path d="M2 60 Q18 70 14 84 L2 84 Z" fill="#f6f1e2" stroke="#d8d3c2" strokeWidth="0.8" />
        <circle cx="-8" cy="82" r="3.4" fill="#a9744a" />
        <rect x="-11" y="84" width="6" height="5" fill="#c0392b" />
        </g>
      </g>
    </svg>
  );
}
