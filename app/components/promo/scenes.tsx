/* Illustrated scenes for the promotion zone.
   Each one is a wide picture (400 x 200) in the same flat, golden-hour style
   as the paddy cover. Subjects sit on the right so the title has room on the
   left. A scene can be swapped for a real photo: see PromoZone.tsx. */

import type { ReactNode } from "react";

const SKIN = ["#B9805A", "#A56F4A", "#C99068", "#8E5B3C"];

/* A simple flat person, about 90 units tall when scale is 1 */
function Person({
  x,
  y,
  s = 1,
  skin = SKIN[0],
  hair = "#1B1410",
  top = "#0B7F66",
  bottom = "#1F2A44",
  bun = false,
  long = false,
  children,
}: {
  x: number;
  y: number;
  s?: number;
  skin?: string;
  hair?: string;
  top?: string;
  bottom?: string;
  bun?: boolean;
  long?: boolean;
  children?: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {long && <rect x="-12" y="-8" width="24" height="34" rx="11" fill={hair} />}
      <rect x="-10" y="42" width="8" height="34" rx="3" fill={bottom} />
      <rect x="2" y="42" width="8" height="34" rx="3" fill={bottom} />
      <rect x="-15" y="9" width="30" height="40" rx="11" fill={top} />
      <rect x="-21" y="12" width="8" height="30" rx="4" fill={top} />
      <rect x="13" y="12" width="8" height="30" rx="4" fill={top} />
      <circle cx="-17" cy="43" r="4" fill={skin} />
      <circle cx="17" cy="43" r="4" fill={skin} />
      <rect x="-4" y="1" width="8" height="10" rx="3" fill={skin} />
      <circle cx="0" cy="-3" r="12" fill={skin} />
      <path d="M-12.5 -4 A12.5 12.5 0 0 1 12.5 -4 Q 4 -10 -12.5 -4 Z" fill={hair} />
      {bun && <circle cx="0" cy="-16" r="6" fill={hair} />}
      {children}
    </g>
  );
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      {/* The white cut-out edge around the people, like a sticker */}
      <filter id={`${id}-st`} x="-20%" y="-20%" width="140%" height="140%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d" />
        <feFlood floodColor="#ffffff" result="w" />
        <feComposite in="w" in2="d" operator="in" result="o" />
        <feMerge>
          <feMergeNode in="o" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/* ---------------- Modern Dhaka ---------------- */

export function DhakaScene() {
  const towers = [
    [8, 70, 26], [34, 52, 22], [60, 82, 30], [92, 40, 24], [118, 76, 28],
    [150, 58, 26], [180, 88, 30], [214, 46, 22], [240, 72, 30], [274, 36, 26],
    [304, 78, 28], [336, 54, 26], [366, 84, 34],
  ];

  return (
    <Svg>
      <Defs id="dh" />
      <defs>
        <linearGradient id="dh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B5873" />
          <stop offset="0.55" stopColor="#4FA3A5" />
          <stop offset="1" stopColor="#F2B35E" />
        </linearGradient>
        <radialGradient id="dh-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF1C9" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFF1C9" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="200" fill="url(#dh-sky)" />
      <circle cx="250" cy="120" r="70" fill="url(#dh-sun)" />
      <circle cx="250" cy="120" r="18" fill="#FFF3D2" />

      {towers.map(([x, h, w], i) => (
        <rect key={`f${i}`} x={x - 6} y={168 - h - 18} width={w} height={h + 18} fill="#2C6B78" opacity="0.55" />
      ))}

      {towers.map(([x, h, w], i) => (
        <g key={`n${i}`}>
          <rect x={x} y={170 - h} width={w} height={h} fill="#17394B" />
          {Array.from({ length: Math.floor(h / 12) }).map((_, r) =>
            Array.from({ length: Math.floor(w / 8) }).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={x + 4 + c * 8}
                y={176 - h + r * 12}
                width="3.5"
                height="5"
                fill={(r * 3 + c + i) % 4 === 0 ? "#FFD27A" : "#2E5B70"}
              />
            ))
          )}
        </g>
      ))}

      <rect y="166" width="400" height="34" fill="#1E2B33" />
      <rect y="166" width="400" height="3" fill="#F2B35E" opacity="0.5" />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={i * 48 + 6} y="186" width="24" height="3" rx="1.5" fill="#E8D9A8" opacity="0.7" />
      ))}

      {/* Rickshaw with its bright hood */}
      <g transform="translate(112 150)">
        <circle cx="0" cy="14" r="12" fill="none" stroke="#10181D" strokeWidth="3" />
        <circle cx="42" cy="14" r="12" fill="none" stroke="#10181D" strokeWidth="3" />
        <path d="M-2 14 L 14 -6 L 40 -6 L 42 14" fill="none" stroke="#10181D" strokeWidth="3" strokeLinejoin="round" />
        <rect x="12" y="-14" width="28" height="12" rx="3" fill="#D8362F" />
        <path d="M10 -14 Q 26 -40 44 -14 Z" fill="#E3AE31" />
        <path d="M14 -14 Q 26 -34 40 -14" fill="none" stroke="#D8362F" strokeWidth="3" />
      </g>

      <g filter="url(#dh-st)">
        <Person x={300} y={86} s={1.12} skin={SKIN[1]} top="#0B7F66" bottom="#1F2A44" long hair="#1B1410">
          <rect x="12" y="26" width="9" height="15" rx="2" fill="#10181D" />
          <rect x="13.4" y="28" width="6.2" height="9" rx="1" fill="#6FD4B5" />
        </Person>
        <Person x={352} y={96} s={1} skin={SKIN[2]} top="#E3AE31" bottom="#2A2F4F" hair="#2A1A12" />
      </g>
    </Svg>
  );
}

/* ---------------- Saint Martin ---------------- */

function Palm({ x, y, lean, scale = 1 }: { x: number; y: number; lean: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={`M0 0 Q ${lean * 0.4} -50 ${lean} -92`} fill="none" stroke="#3B2A1C" strokeWidth="5" strokeLinecap="round" />
      <g transform={`translate(${lean} -92)`} fill="#14502E">
        {[-70, -35, 0, 35, 70, 110, -110].map((a) => (
          <ellipse key={a} cx="0" cy="-18" rx="5" ry="26" transform={`rotate(${a})`} />
        ))}
        <circle cx="-3" cy="2" r="4" fill="#5A3A1E" />
        <circle cx="4" cy="3" r="4" fill="#5A3A1E" />
      </g>
    </g>
  );
}

export function StMartinScene() {
  return (
    <Svg>
      <Defs id="sm" />
      <defs>
        <linearGradient id="sm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2E8FB8" />
          <stop offset="1" stopColor="#FFD9A0" />
        </linearGradient>
        <linearGradient id="sm-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#21A6B8" />
          <stop offset="1" stopColor="#0C6C87" />
        </linearGradient>
        <radialGradient id="sm-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF4D0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFF4D0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="200" fill="url(#sm-sky)" />
      <circle cx="210" cy="104" r="64" fill="url(#sm-sun)" />
      <circle cx="210" cy="104" r="16" fill="#FFF6DA" />
      <ellipse cx="90" cy="40" rx="50" ry="7" fill="#fff" opacity="0.25" />
      <ellipse cx="300" cy="28" rx="40" ry="6" fill="#fff" opacity="0.2" />

      <rect y="104" width="400" height="50" fill="url(#sm-sea)" />
      {[20, 80, 150, 260, 330].map((x, i) => (
        <path key={x} d={`M${x} ${116 + (i % 3) * 10} q 10 -5 20 0 t 20 0`} fill="none" stroke="#E7FAFF" strokeWidth="1.6" opacity="0.7" />
      ))}
      <rect x="150" y="106" width="120" height="3" fill="#FFF1C8" opacity="0.5" />

      {/* a fishing boat */}
      <g transform="translate(120 112)">
        <path d="M0 8 Q 24 20 50 8 L 44 0 L 6 0 Z" fill="#5A341C" />
        <rect x="22" y="-26" width="2.5" height="26" fill="#3B2A1C" />
        <path d="M24.5 -26 L 44 -4 L 24.5 -4 Z" fill="#FFF3D6" />
      </g>

      <path d="M0 154 Q 120 144 400 156 L 400 200 L 0 200 Z" fill="#F2D49B" />
      <path d="M0 170 Q 160 160 400 172 L 400 200 L 0 200 Z" fill="#E7BF7C" opacity="0.7" />

      <Palm x={22} y={190} lean={26} scale={1.05} />
      <Palm x={58} y={196} lean={-10} scale={0.8} />
      <Palm x={392} y={196} lean={-30} scale={1.1} />

      <g filter="url(#sm-st)">
        <Person x={282} y={96} s={1.12} skin={SKIN[0]} top="#E8573F" bottom="#1F4F7A" long>
          <path d="M-16 -8 Q 0 -28 16 -8 Z" fill="#F5E6B8" />
        </Person>
        <Person x={334} y={100} s={1.05} skin={SKIN[2]} top="#0B7F66" bottom="#F1E7D0" hair="#2A1A12" bun />
      </g>
    </Svg>
  );
}

/* ---------------- Halkhata, the new ledger ---------------- */

export function HalkhataScene() {
  return (
    <Svg>
      <Defs id="hk" />
      <defs>
        <linearGradient id="hk-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7E1620" />
          <stop offset="0.6" stopColor="#C73A2A" />
          <stop offset="1" stopColor="#E88A3C" />
        </linearGradient>
        <radialGradient id="hk-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE9B0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFE9B0" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="200" fill="url(#hk-bg)" />
      <circle cx="310" cy="104" r="92" fill="url(#hk-glow)" />
      <circle cx="310" cy="104" r="46" fill="#FFF0C8" opacity="0.95" />

      {/* paper bunting */}
      <path d="M0 8 Q 200 34 400 8" fill="none" stroke="#FFE9B0" strokeWidth="1.2" opacity="0.8" />
      {Array.from({ length: 14 }).map((_, i) => {
        const x = 14 + i * 28;
        const y = 10 + Math.sin((i / 13) * Math.PI) * 14;

        return (
          <path
            key={i}
            d={`M${x - 7} ${y} L ${x + 7} ${y} L ${x} ${y + 15} Z`}
            fill={["#E3AE31", "#FFF0C8", "#0B7F66", "#FFF0C8"][i % 4]}
          />
        );
      })}

      {/* alpona border */}
      <rect y="172" width="400" height="28" fill="#FFF0C8" />
      {Array.from({ length: 20 }).map((_, i) => (
        <g key={i} transform={`translate(${i * 20 + 10} 186)`}>
          <circle r="5.5" fill="none" stroke="#C73A2A" strokeWidth="1.6" />
          <circle r="1.8" fill="#C73A2A" />
          <path d="M-10 0 Q -5 -7 0 0 Q 5 7 10 0" fill="none" stroke="#C73A2A" strokeWidth="1" opacity="0.7" />
        </g>
      ))}

      <g filter="url(#hk-st)">
        <Person x={282} y={82} s={1.18} skin={SKIN[2]} top="#F6EAD0" bottom="#F6EAD0" hair="#1B1410">
          <rect x="6" y="20" width="22" height="28" rx="2" fill="#A81E1E" />
          <rect x="9" y="23" width="16" height="2" fill="#E3AE31" />
          <rect x="9" y="28" width="16" height="2" fill="#E3AE31" opacity="0.7" />
        </Person>
        <Person x={342} y={90} s={1.08} skin={SKIN[1]} top="#C9252B" bottom="#C9252B" hair="#1B1410" bun>
          <rect x="-15" y="24" width="30" height="5" fill="#fff" />
          <rect x="-24" y="30" width="14" height="10" rx="2" fill="#E3AE31" />
        </Person>
      </g>
    </Svg>
  );
}

/* ---------------- Somiti, together ---------------- */

export function SomitiScene() {
  return (
    <Svg>
      <Defs id="so" />
      <defs>
        <linearGradient id="so-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7DC7B5" />
          <stop offset="1" stopColor="#F6E3A4" />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill="url(#so-sky)" />
      <circle cx="70" cy="46" r="20" fill="#FFF3C9" opacity="0.9" />
      <path d="M0 128 Q 100 104 220 124 T 400 118 L 400 200 L 0 200 Z" fill="#6FAE6A" />
      <path d="M0 150 Q 140 132 400 148 L 400 200 L 0 200 Z" fill="#4F9A57" />

      {/* a banyan tree */}
      <g>
        <rect x="318" y="86" width="16" height="70" rx="6" fill="#4A321F" />
        {[330, 345, 358, 308].map((x, i) => (
          <rect key={x} x={x} y="110" width="2.4" height={44 - i * 4} fill="#4A321F" opacity="0.8" />
        ))}
        <circle cx="326" cy="68" r="38" fill="#1F6B3D" />
        <circle cx="290" cy="82" r="26" fill="#2A7D46" />
        <circle cx="366" cy="80" r="28" fill="#2A7D46" />
        <circle cx="326" cy="44" r="22" fill="#34904F" />
      </g>

      {/* a village house */}
      <g transform="translate(150 98)">
        <rect x="0" y="22" width="58" height="34" fill="#D9B27A" />
        <path d="M-8 24 L 29 -2 L 66 24 Z" fill="#8A5A2B" />
        <rect x="22" y="34" width="14" height="22" fill="#6B4423" />
      </g>

      {/* shapla in the pond */}
      <ellipse cx="60" cy="176" rx="56" ry="12" fill="#2C7F8C" opacity="0.85" />
      {[30, 56, 84].map((x) => (
        <g key={x} transform={`translate(${x} 172)`}>
          <ellipse cx="0" cy="3" rx="9" ry="3" fill="#2F7A3A" />
          <path d="M0 0 Q -7 -8 0 -12 Q 7 -8 0 0 Z" fill="#FFFFFF" />
          <circle cy="-3" r="1.8" fill="#E3AE31" />
        </g>
      ))}

      <g filter="url(#so-st)">
        <Person x={238} y={98} s={0.95} skin={SKIN[0]} top="#E3AE31" bottom="#1F2A44" hair="#1B1410" bun long />
        <Person x={278} y={92} s={1.1} skin={SKIN[2]} top="#0B7F66" bottom="#2A2F4F" hair="#2A1A12" />
        <Person x={322} y={98} s={0.98} skin={SKIN[1]} top="#C9252B" bottom="#F1E7D0" hair="#1B1410" long />
        <Person x={364} y={104} s={0.82} skin={SKIN[3]} top="#2B6FB5" bottom="#2A2F4F" hair="#1B1410" />
      </g>

      {/* the group's coin jar */}
      <g transform="translate(300 170)">
        <ellipse cx="0" cy="10" rx="14" ry="4" fill="#00000030" />
        <path d="M-12 -6 Q -14 10 0 10 Q 14 10 12 -6 Z" fill="#B5651D" />
        <ellipse cx="0" cy="-6" rx="12" ry="4" fill="#E3AE31" />
        <circle cx="0" cy="-8" r="4" fill="#FFD76A" />
      </g>
    </Svg>
  );
}
