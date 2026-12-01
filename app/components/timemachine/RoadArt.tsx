"use client";

/* A rickshaw rolling toward a lit home. The more you save each month,
   the further it gets. Plain SVG, gentle movement only. */

export function RoadScene({
  progress,
  className = "",
}: {
  progress: number; // 0 to 1
  className?: string;
}) {
  const p = Math.min(Math.max(progress, 0), 1);
  const x = 52 + p * 170;

  return (
    <svg
      viewBox="0 0 320 110"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-hidden="true"
      className={`block h-24 w-full ${className}`}
    >
      <rect width="320" height="110" fill="#e9f0d6" />

      <circle cx="248" cy="30" r="18" fill="#f4b942" opacity="0.28" />
      <circle cx="248" cy="30" r="11" fill="#f4b942" />

      <g fill="#fff" opacity="0.75" className="dp-bob">
        <ellipse cx="60" cy="22" rx="22" ry="6" />
        <ellipse cx="170" cy="30" rx="18" ry="5" />
      </g>

      {/* fields, palms and the home at the end */}
      <path d="M0 66 Q80 56 160 64 T320 62 V82 H0 Z" fill="#9bb86a" />
      {[24, 110].map((px) => (
        <g key={px}>
          <path d={`M${px} 70 Q${px + 2} 54 ${px - 1} 42`} stroke="#6b5a3a" strokeWidth="2.2" fill="none" />
          {[-60, -20, 20, 60].map((rot) => (
            <ellipse
              key={rot}
              cx={px - 1}
              cy="40"
              rx="9"
              ry="2.4"
              fill="#4f8a45"
              transform={`rotate(${rot} ${px - 1} 42)`}
            />
          ))}
        </g>
      ))}
      <rect x="276" y="46" width="26" height="20" fill="#ecdcb8" />
      <path d="M271 48 L289 32 L307 48 Z" fill="#8a97a0" />
      <rect x="284" y="54" width="8" height="12" fill="#8a6a43" />
      <rect x="294" y="52" width="6" height="6" fill={p > 0.6 ? "#f4c542" : "#4f8f9a"} />

      {/* road */}
      <rect y="80" width="320" height="30" fill="#8c8478" />
      <path d="M0 95 H320" stroke="#f3ead2" strokeWidth="2" strokeDasharray="12 10" />

      {/* rickshaw */}
      <g style={{ transform: `translateX(${x}px)`, transition: "transform 0.5s ease" }}>
        <g className="dp-bob">
          <circle cx="-14" cy="88" r="9" fill="none" stroke="#333" strokeWidth="1.6" />
          <circle cx="18" cy="89" r="8" fill="none" stroke="#333" strokeWidth="1.6" />
          <path d="M-14 88 L-6 70 H12 L18 89" stroke="#c9503c" strokeWidth="2" fill="none" />
          <rect x="-20" y="68" width="22" height="4" rx="1" fill="#4f8f9a" />
          <path d="M-22 68 Q-10 40 4 68 Z" fill="#e2b955" stroke="#b58a2c" strokeWidth="0.8" />
          <path d="M-14 66 Q-10 48 -6 66" stroke="#b58a2c" strokeWidth="0.8" fill="none" />
          <circle cx="-9" cy="62" r="4" fill="#a9744a" />
          <rect x="-12" y="66" width="7" height="3" fill="#2e7d4f" />
          <circle cx="10" cy="52" r="4.4" fill="#a9744a" />
          <ellipse cx="10" cy="48.6" rx="7" ry="1.8" fill="#e2b955" />
          <path d="M10 56 L8 70" stroke="#a9744a" strokeWidth="4" strokeLinecap="round" />
          <path d="M10 58 L19 66" stroke="#a9744a" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
