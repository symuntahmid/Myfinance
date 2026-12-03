/* "My Vision": a big number, who the person is becoming, one small step
   a day, and an if-then plan for the obstacle. Everything stays on the
   phone. The vision gives direction; the daily steps do the work. */

export const VISION_KEY = "myfinance-vision";

export type Vision = {
  dream: number | null; // the big number, in taka
  identity: string; // "I am someone who saves first"
  obstacle: string; // what usually stops me
  plan: string; // if that happens, I will...
  steps: string[]; // dates (YYYY-MM-DD) when today's step was done
  road: { years: number; startDay: string; startWorth: number; monthly: number } | null; // the chosen plan
  checkedMonth: string | null; // the last month whose check-in was answered
  celebrated: number | null; // the highest milestone already celebrated
  hideNumbers: boolean; // hide the digits (for sharing or for people nearby)
};

const EMPTY: Vision = { dream: null, identity: "", obstacle: "", plan: "", steps: [], road: null, checkedMonth: null, celebrated: null, hideNumbers: false };

export const DREAM_CHOICES = [10_000_000, 100_000_000, 1_000_000_000]; // 1 crore, 10 crore, 100 crore

const LADDER = [
  100_000, // 1 lakh
  500_000,
  1_000_000, // 10 lakh
  5_000_000,
  10_000_000, // 1 crore
  50_000_000,
  100_000_000, // 10 crore
  500_000_000,
  1_000_000_000, // 100 crore
  10_000_000_000, // 1,000 crore
];

export function isoDay(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

export function getVision(): Vision {
  if (typeof window === "undefined") return EMPTY;

  try {
    const raw = localStorage.getItem(VISION_KEY);

    if (!raw) return EMPTY;

    const parsed = JSON.parse(raw);

    return {
      dream: typeof parsed.dream === "number" && parsed.dream > 0 ? parsed.dream : null,
      identity: typeof parsed.identity === "string" ? parsed.identity : "",
      obstacle: typeof parsed.obstacle === "string" ? parsed.obstacle : "",
      plan: typeof parsed.plan === "string" ? parsed.plan : "",
      road:
        parsed.road &&
        typeof parsed.road.years === "number" &&
        typeof parsed.road.startDay === "string" &&
        typeof parsed.road.startWorth === "number" &&
        typeof parsed.road.monthly === "number"
          ? parsed.road
          : null,
      checkedMonth: typeof parsed.checkedMonth === "string" ? parsed.checkedMonth : null,
      celebrated: typeof parsed.celebrated === "number" ? parsed.celebrated : null,
      hideNumbers: parsed.hideNumbers === true,
      steps: Array.isArray(parsed.steps) ? parsed.steps.filter((s: unknown) => typeof s === "string") : [],
    };
  } catch {
    return EMPTY;
  }
}

export function saveVision(patch: Partial<Vision>) {
  const next = { ...getVision(), ...patch };

  localStorage.setItem(VISION_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("visionUpdated"));
}

/* Milestones on the way to the dream: the ladder rungs below it, then the dream. */
export function milestones(dream: number): number[] {
  return [...LADDER.filter((step) => step < dream), dream];
}

/* The first rung the person has not reached yet. */
export function nextMilestone(dream: number, worth: number): number {
  return milestones(dream).find((step) => step > worth) ?? dream;
}

export function stepDone(vision: Vision, day: string = isoDay()): boolean {
  return vision.steps.includes(day);
}

export function toggleStep(day: string = isoDay()) {
  const vision = getVision();
  const has = vision.steps.includes(day);

  saveVision({
    steps: has
      ? vision.steps.filter((d) => d !== day)
      : [...vision.steps, day].sort().slice(-400),
  });
}

/* How many of the last seven days (today included) had a step. */
export function lastSevenDays(vision: Vision, now: Date = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);

    date.setDate(now.getDate() - (6 - index));

    const day = isoDay(date);

    return { day, done: vision.steps.includes(day) };
  });
}

/* Today's small step. It changes with the day, and every one is doable in a minute. */
export const STEPS = {
  en: [
    "Write down every spend today.",
    "Save any amount today, even ৳50.",
    "Skip one thing you do not need, and keep that money.",
    "Open your budget and look at what is left.",
    "Pay a little extra on a debt, or check what you owe.",
    "Move ৳100 into your savings.",
    "Look at your goals and add something small.",
  ],
  bn: [
    "আজকের প্রতিটি খরচ লিখে রাখুন।",
    "আজ যেকোনো অঙ্ক সঞ্চয় করুন, ৫০ টাকা হলেও।",
    "একটা অপ্রয়োজনীয় জিনিস এড়িয়ে সেই টাকা রেখে দিন।",
    "বাজেট খুলে দেখুন কত বাকি আছে।",
    "ঋণে একটু বেশি দিন, অথবা কত দেনা আছে দেখুন।",
    "১০০ টাকা সঞ্চয়ে সরিয়ে রাখুন।",
    "লক্ষ্যগুলো দেখুন আর অল্প কিছু যোগ করুন।",
  ],
} as const;

export function stepOfDay(lang: "en" | "bn", now: Date = new Date()): string {
  const list = STEPS[lang];
  const dayNumber = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000
  );

  return list[dayNumber % list.length];
}

/* "1 crore", "10 lakh", "৳5,000": short and the way people say it in Bangladesh. */
export function sayAmount(value: number, lang: "en" | "bn"): string {
  const loc = lang === "bn" ? "bn-BD" : "en-US";
  const fmt = (n: number) =>
    n.toLocaleString(loc, { maximumFractionDigits: 2 });

  if (value >= 10_000_000) return `${fmt(value / 10_000_000)} ${lang === "bn" ? "কোটি" : "crore"}`;
  if (value >= 100_000) return `${fmt(value / 100_000)} ${lang === "bn" ? "লাখ" : "lakh"}`;

  return `৳${fmt(value)}`;
}
