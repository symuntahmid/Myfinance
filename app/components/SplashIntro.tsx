"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Calculator,
  CalendarOff,
  CreditCard,
  FileText,
  LineChart,
  Plane,
  Sunrise,
  Target,
  Users,
  Wallet,
} from "lucide-react";

import { BD_DHAKA, BD_PATH, BD_VIEWBOX } from "@/app/data/bangladeshMap";
import { getSettings } from "@/app/data/settings";

/* The first thing you see when the app opens: the map of Bangladesh,
   with the app's tools circling it. Shows once each time the app is opened. */

const FLAG = "myfinance-splash-seen";
const SHOW_MS = 3300;
const FADE_MS = 450;

type Item = { Icon: typeof Wallet; color: string; name: { en: string; bn: string } };

const RING_1: Item[] = [
  { Icon: Wallet, color: "var(--primary)", name: { en: "Budget", bn: "বাজেট" } },
  { Icon: Target, color: "#F59E0B", name: { en: "Goals", bn: "লক্ষ্য" } },
  { Icon: Calculator, color: "#3B82F6", name: { en: "Calculators", bn: "ক্যালকুলেটর" } },
  { Icon: Bell, color: "#EC4899", name: { en: "Reminders", bn: "রিমাইন্ডার" } },
];

const RING_2: Item[] = [
  { Icon: FileText, color: "#8B5CF6", name: { en: "Tax", bn: "কর" } },
  { Icon: Plane, color: "#0EA5E9", name: { en: "Trip", bn: "ট্রিপ" } },
  { Icon: Users, color: "#F97316", name: { en: "Somiti", bn: "সমিতি" } },
  { Icon: CreditCard, color: "#EF4444", name: { en: "Debts", bn: "ধার" } },
];

const RING_3: Item[] = [
  { Icon: LineChart, color: "#14B8A6", name: { en: "Portfolio", bn: "বিনিয়োগ" } },
  { Icon: Sunrise, color: "#F59E0B", name: { en: "Retirement", bn: "অবসর" } },
  { Icon: CalendarOff, color: "#64748B", name: { en: "Bank holidays", bn: "ব্যাংক ছুটি" } },
];

const RINGS = [
  { items: RING_1, r: 94, size: 38, dur: "34s", dir: "normal", back: "reverse", start: 0 },
  { items: RING_2, r: 130, size: 42, dur: "46s", dir: "reverse", back: "normal", start: 45 },
  { items: RING_3, r: 166, size: 38, dur: "58s", dir: "normal", back: "reverse", start: 20 },
];

const tint = (c: string) => `color-mix(in srgb, ${c} 20%, var(--card))`;

export default function SplashIntro() {
  const [show, setShow] = useState(true);
  const [closing, setClosing] = useState(false);
  const [bn, setBn] = useState(false);

  /* Already seen in this visit: do not show again. */
  useEffect(() => {
    const check = () => {
      try {
        /* The very first open plays the story instead. */
        if (!localStorage.getItem("myfinance-story-seen")) {
          setShow(false);

          return;
        }

        if (sessionStorage.getItem(FLAG)) {
          setShow(false);

          return;
        }

        sessionStorage.setItem(FLAG, "1");
      } catch {}

      setBn(getSettings().language === "bn");
    };

    check();
  }, []);

  useEffect(() => {
    if (!show) return;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const wait = reduced ? 1200 : SHOW_MS;
    const a = setTimeout(() => setClosing(true), wait);
    const b = setTimeout(() => setShow(false), wait + FADE_MS);

    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [show]);

  if (!show) return null;

  const skip = () => {
    setClosing(true);
    setTimeout(() => setShow(false), FADE_MS);
  };

  return (
    <div
      className="splash-root fixed inset-0 z-[3000] flex cursor-pointer flex-col items-center justify-center overflow-hidden"
      data-closing={closing}
      onClick={skip}
      role="presentation"
      style={{
        background:
          "radial-gradient(70% 50% at 50% 38%, color-mix(in srgb, var(--primary) 16%, var(--background)) 0%, var(--background) 75%)",
      }}
    >
      <div className="splash-stage relative h-[340px] w-[340px] shrink-0 lg:scale-125" aria-hidden="true">
        {/* orbit lines */}
        {[190, 262, 336].map((d) => (
          <span
            key={d}
            className="absolute left-1/2 top-1/2 rounded-full border border-[var(--border)]"
            style={{ width: d, height: d, marginLeft: -d / 2, marginTop: -d / 2 }}
          />
        ))}

        {/* the map */}
        <div className="absolute left-1/2 top-1/2 -ml-[75px] -mt-[75px] h-[150px] w-[150px]">
          <span
            className="absolute inset-0 rounded-full"
            style={{ background: "color-mix(in srgb, var(--primary) 12%, transparent)" }}
          />

          <span
            className="splash-core absolute inset-[18px] flex items-center justify-center rounded-full bg-[var(--forest)] shadow-lg"
            style={{ boxShadow: "0 10px 30px color-mix(in srgb, var(--forest) 35%, transparent)" }}
          >
            <svg viewBox={BD_VIEWBOX} className="h-[82px] w-[82px]">
              <path d={BD_PATH} fill="var(--on-forest)" opacity="0.95" />
              <circle cx={BD_DHAKA.x} cy={BD_DHAKA.y} r="2.8" fill="var(--gold)" />
              <circle
                cx={BD_DHAKA.x}
                cy={BD_DHAKA.y}
                r="2.8"
                fill="none"
                stroke="var(--gold)"
                strokeWidth="1"
                className="splash-ping"
                style={{ transformOrigin: `${BD_DHAKA.x}px ${BD_DHAKA.y}px` }}
              />
            </svg>
          </span>
        </div>

        {/* the tools, circling */}
        {RINGS.map((ring, ri) => (
          <div
            key={ri}
            className="splash-orbit"
            style={
              {
                "--dur": ring.dur,
                "--dir": ring.dir,
                "--dir-back": ring.back,
              } as React.CSSProperties
            }
          >
            {ring.items.map((it, i) => {
              const angle = ring.start + (360 / ring.items.length) * i;
              const Icon = it.Icon;

              return (
                <div
                  key={i}
                  className="splash-item"
                  style={
                    {
                      "--a": `${angle}deg`,
                      "--r": `${ring.r}px`,
                      "--s": `${ring.size}px`,
                      "--dur": ring.dur,
                      "--dir-back": ring.back,
                    } as React.CSSProperties
                  }
                >
                  <div className="splash-upright">
                    <span
                      className="splash-pop flex h-full w-full items-center justify-center rounded-full shadow-md ring-1 ring-black/5"
                      style={{ background: tint(it.color), color: it.color, "--d": `${0.5 + ri * 0.25 + i * 0.12}s` } as React.CSSProperties}
                    >
                      <Icon size={ring.size * 0.48} strokeWidth={2} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="splash-rise mt-6 text-center" style={{ "--d": "1.1s" } as React.CSSProperties}>
        <p className="text-3xl font-extrabold tracking-tight text-[var(--foreground)]">ShorolMoney</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {bn ? "আপনার টাকা, আপনার পরিকল্পনা" : "Your money, your plan"}
        </p>
      </div>
    </div>
  );
}
