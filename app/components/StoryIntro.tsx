"use client";

import { useEffect, useRef, useState } from "react";

import { getSettings } from "@/app/data/settings";

/* A short story: dawn over the paddy fields, a sapling that grows into a tree of coins, and a skyline
   rising behind it. It is a real 3D scene (loaded only when it plays). A phone that cannot do 3D, or has
   reduced motion turned on, gets a flat drawing of the same story. It plays on the very first open and
   again from Settings, "Watch our story". Tap anywhere to skip. */

export const STORY_SEEN = "myfinance-story-seen";

const TOTAL_MS = 8600;
const FADE_MS = 500;

const TEXT = {
  en: { line: "Grow with Bangladesh.", name: "ShorolMoney", skip: "Skip" },
  bn: { line: "বাংলাদেশের সাথে বাড়ুন।", name: "সরলমানি", skip: "এড়িয়ে যান" },
} as const;

/* Coins on the tree: x, y, and a delay in seconds after the tree has grown. */
const COINS: [number, number, number][] = [
  [135, 452, 0],
  [228, 437, 0.15],
  [150, 417, 0.3],
  [205, 402, 0.45],
  [180, 436, 0.6],
  [118, 488, 0.75],
  [242, 474, 0.9],
  [160, 470, 1.05],
  [199, 466, 1.2],
];

/* Kept inside x 40 to 320, so a tall phone screen never crops them. */
const BARS: [number, number][] = [
  [40, 34],
  [66, 52],
  [92, 74],
  [248, 96],
  [274, 120],
  [300, 150],
];

export default function StoryIntro() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [bn, setBn] = useState(false);
  const [round, setRound] = useState(0);
  const [mode, setMode] = useState<"3d" | "svg" | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const play = () => {
      setBn(getSettings().language === "bn");
      setClosing(false);
      setRound((value) => value + 1);
      setOpen(true);
    };

    const load = () => {
      try {
        if (!localStorage.getItem(STORY_SEEN)) {
          localStorage.setItem(STORY_SEEN, "1");
          play();
        }
      } catch {
        /* no storage: skip the story rather than show it every time */
      }
    };

    load();

    window.addEventListener("showStory", play);

    return () => window.removeEventListener("showStory", play);
  }, []);

  /* Pick 3D when the phone can do it, and start it. */
  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;
    let handle: { stop: () => void } | null = null;

    const canWebgl = () => {
      try {
        const canvas = document.createElement("canvas");

        return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
      } catch {
        return false;
      }
    };

    const begin = async () => {
      setMode(null);

      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (reduced || !canWebgl()) {
        setMode("svg");

        return;
      }

      try {
        const scene = await import("@/app/components/story3d");

        if (cancelled || !hostRef.current) {
          return;
        }

        handle = scene.startStory3D(hostRef.current);
        setMode("3d");
      } catch {
        if (!cancelled) {
          setMode("svg");
        }
      }
    };

    begin();

    return () => {
      cancelled = true;
      handle?.stop();
    };
  }, [open, round]);

  /* The clock starts when the picture is ready. */
  useEffect(() => {
    if (!open || mode === null) {
      return;
    }

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const wait = reduced ? 2200 : TOTAL_MS;
    const a = setTimeout(() => setClosing(true), wait);
    const b = setTimeout(() => setOpen(false), wait + FADE_MS);

    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [open, round, mode]);

  if (!open) {
    return null;
  }

  const x = TEXT[bn ? "bn" : "en"];

  const skip = () => {
    setClosing(true);
    setTimeout(() => setOpen(false), FADE_MS);
  };

  return (
    <div
      key={round}
      className="story-root fixed inset-0 z-[3100] overflow-hidden"
      data-closing={closing}
      onClick={skip}
      role="dialog"
      aria-label={x.name}
    >
      <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />

      {mode === "svg" && (
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 360 640"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F9D98C" />
            <stop offset=".55" stopColor="#FBEBC6" />
            <stop offset="1" stopColor="#D6EFDC" />
          </linearGradient>
          <linearGradient id="st-river" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9BDCE8" />
            <stop offset="1" stopColor="#5BB9D0" />
          </linearGradient>
        </defs>

        <rect width="360" height="640" fill="url(#st-sky)" />

        <circle className="st-sun" cx="180" cy="318" r="36" fill="#F4B93A" />
        <circle className="st-sun st-glow" cx="180" cy="318" r="58" fill="#F4B93A" opacity=".18" />

        {[0, 1, 2].map((i) => (
          <path
            key={i}
            className="st-bird"
            d="M0 0 q5 -6 10 0 q5 -6 10 0"
            fill="none"
            stroke="#35615A"
            strokeWidth="1.6"
            strokeLinecap="round"
            style={{ animationDelay: `${0.6 + i * 0.9}s`, ["--y" as string]: `${176 + i * 24}px` }}
          />
        ))}

        <path d="M0 362 Q60 330 120 350 T240 344 T360 338 V640 H0Z" fill="#9AD3A6" />

        {BARS.map(([bx, h], i) => (
          <g key={bx} className="st-bar" style={{ animationDelay: `${4.4 + i * 0.28}s` }}>
            <rect x={bx} y={400 - h} width="20" height={h} rx="2" fill="#0E8A63" />
            <rect x={bx} y={400 - h} width="20" height="5" rx="2" fill="#35B687" />
            {[0, 1, 2].map((row) => (
              <rect key={row} x={bx + 5} y={400 - h + 12 + row * 14} width="4" height="5" fill="#FBEBC6" opacity=".8" />
            ))}
            {[0, 1, 2].map((row) => (
              <rect key={`b${row}`} x={bx + 12} y={400 - h + 12 + row * 14} width="4" height="5" fill="#FBEBC6" opacity=".8" />
            ))}
          </g>
        ))}

        <path d="M0 402 Q90 380 180 395 T360 384 V640 H0Z" fill="#5CBB84" />

        <path
          d="M172 392 C152 424 226 440 192 486 S124 548 140 640 H238 C214 560 286 520 248 470 C216 432 240 410 204 392Z"
          fill="url(#st-river)"
        />
        <path d="M178 400 C166 424 214 436 196 470" fill="none" stroke="#fff" strokeWidth="1.4" opacity=".5" />

        <g className="st-boat">
          <path d="M-13 0 Q0 9 13 0 L10 -3 L-10 -3Z" fill="#7A4B2A" />
          <path d="M-1 -4 V-19 L9 -5Z" fill="#fff" />
        </g>

        <path d="M0 506 Q100 476 200 494 T360 484 V640 H0Z" fill="#2E9A62" />
        {[536, 566, 598, 630].map((y) => (
          <path key={y} d={`M0 ${y} Q180 ${y - 22} 360 ${y}`} fill="none" stroke="#7FD3A2" strokeWidth="1.6" opacity=".55" />
        ))}

        {/* the tree */}
        <g className="st-trunk">
          <path d="M180 566 C178 526 184 496 180 448" fill="none" stroke="#5B3A29" strokeWidth="8" strokeLinecap="round" />
        </g>
        <g className="st-branches" fill="none" stroke="#5B3A29" strokeWidth="4" strokeLinecap="round">
          <path d="M180 506 Q150 486 135 455" />
          <path d="M180 490 Q212 474 228 440" />
          <path d="M180 470 Q160 448 150 420" />
          <path d="M180 452 Q200 432 205 405" />
          <path d="M180 520 Q146 508 120 490" />
          <path d="M180 505 Q216 496 242 476" />
        </g>
        {COINS.map(([cx, cy, delay]) => (
          <g key={`${cx}-${cy}`} className="st-leaf" style={{ animationDelay: `${3.2 + delay * 0.5}s` }}>
            <ellipse cx={cx - 7} cy={cy + 8} rx="9" ry="5" fill="#3FA66A" transform={`rotate(-30 ${cx - 7} ${cy + 8})`} />
            <ellipse cx={cx + 8} cy={cy + 9} rx="9" ry="5" fill="#2E9A62" transform={`rotate(25 ${cx + 8} ${cy + 9})`} />
          </g>
        ))}
        {COINS.map(([cx, cy, delay]) => (
          <g key={`c-${cx}-${cy}`} className="st-coin" style={{ animationDelay: `${3.6 + delay}s` }}>
            <circle cx={cx} cy={cy} r="12" fill="#F2B632" stroke="#C98A12" strokeWidth="1.5" />
            <circle cx={cx} cy={cy} r="8.5" fill="none" stroke="#FBD878" strokeWidth="1" />
            <text x={cx} y={cy + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#8A5A06">
              ৳
            </text>
          </g>
        ))}
      </svg>
      )}

      {mode !== null && (
      <div className="st-text pointer-events-none absolute inset-x-0 top-[13%] px-8 text-center">
        <p className="font-hand text-[28px] font-semibold leading-tight text-[#0E3B2B]">{x.line}</p>
        <p className="mt-2 text-sm font-semibold tracking-wide text-[#0E3B2B]/70">{x.name}</p>
      </div>
      )}

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          skip();
        }}
        className="absolute right-4 rounded-full bg-black/10 px-4 py-2 text-sm font-semibold text-[#0E3B2B] active:scale-95"
        style={{ top: "calc(env(safe-area-inset-top) + 0.75rem)" }}
      >
        {x.skip}
      </button>
    </div>
  );
}
