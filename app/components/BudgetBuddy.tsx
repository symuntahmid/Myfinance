/* Budget buddy: a friendly line-drawn person showing a board with a pie
   split into two parts (needs and wants). He waves, the pie pulses and a
   coin floats up. Motion stops for reduced motion. */

export default function BudgetBuddy({ size = 112, className = "" }: { size?: number; className?: string }) {
  const ink = "var(--foreground)";

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      fill="none"
      stroke={ink}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* floor */}
      <path d="M10 112 H110" strokeWidth="2" opacity=".25" />

      {/* floating coin */}
      <g className="dp-float">
        <circle cx="20" cy="26" r="7" fill="var(--gold)" stroke={ink} />
        <path d="M20 22 v8" strokeWidth="1.6" />
      </g>

      {/* body */}
      <path d="M26 112 v-24 a20 20 0 0 1 40 0 v24 z" fill="var(--primary)" />
      <path d="M40 70 l6 8 l6 -8" fill="var(--card)" strokeWidth="2" />

      {/* head */}
      <circle cx="46" cy="46" r="14" fill="var(--card)" />
      <path d="M32 44 a14 14 0 0 1 28 0 q-14 -8 -28 0" fill={ink} />
      <circle cx="41" cy="47" r="1.6" fill={ink} stroke="none" />
      <circle cx="51" cy="47" r="1.6" fill={ink} stroke="none" />
      <path d="M41 53 q5 5 10 0" strokeWidth="2" />

      {/* waving arm */}
      <g className="bb-wave" style={{ transformOrigin: "30px 88px", transformBox: "view-box" }}>
        <path d="M30 88 L16 74" stroke={ink} strokeWidth="5" />
        <circle cx="15" cy="72" r="3.4" fill="var(--card)" />
      </g>

      {/* arm holding the board */}
      <path d="M62 88 L72 80" strokeWidth="5" />

      {/* board */}
      <rect x="68" y="24" width="46" height="62" rx="6" fill="var(--card)" />
      <rect x="82" y="19" width="18" height="9" rx="3" fill="var(--gold)" />

      {/* pie: needs (big part) and wants */}
      <g className="bb-pop" style={{ transformOrigin: "91px 52px", transformBox: "view-box" }}>
        <circle cx="91" cy="52" r="13" fill="var(--gold)" />
        <path d="M91 52 L91 39 A13 13 0 1 1 102.52 59.64 Z" fill="var(--primary)" />
      </g>

      {/* legend */}
      <circle cx="79" cy="74" r="2.4" fill="var(--primary)" stroke="none" />
      <path d="M86 74 H104" strokeWidth="2" opacity=".5" />
      <circle cx="79" cy="80" r="2.4" fill="var(--gold)" stroke="none" />
      <path d="M86 80 H98" strokeWidth="2" opacity=".5" />
    </svg>
  );
}
