/* Small sound effects, made with the browser's own audio (no files to load).
   They play only after a tap, stay quiet, and can be turned off in Settings. */

export type SoundName = "tick" | "coin" | "rise" | "cheer";

export const SOUND_KEY = "myfinance-sound";

export function soundOn(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    /* storage may be blocked */
  }
}

// [frequency in Hz, start in seconds, length in seconds]
const NOTES: Record<SoundName, [number, number, number][]> = {
  tick: [[1046, 0, 0.07]],
  coin: [
    [1318, 0, 0.07],
    [1760, 0.07, 0.16],
  ],
  rise: [
    [523, 0, 0.09],
    [659, 0.09, 0.09],
    [784, 0.18, 0.2],
  ],
  cheer: [
    [523, 0, 0.1],
    [659, 0.1, 0.1],
    [784, 0.2, 0.1],
    [1046, 0.3, 0.32],
  ],
};

let ctx: AudioContext | null = null;

export function playSound(name: SoundName, force = false) {
  if (typeof window === "undefined" || (!force && !soundOn())) return;

  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!Ctx) return;

    ctx = ctx ?? new Ctx();

    if (ctx.state === "suspended") void ctx.resume();

    const start = ctx.currentTime;

    NOTES[name].forEach(([freq, at, length]) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();

      osc.type = "triangle";
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0.0001, start + at);
      gain.gain.exponentialRampToValueAtTime(0.12, start + at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + at + length);

      osc.connect(gain);
      gain.connect(ctx!.destination);
      osc.start(start + at);
      osc.stop(start + at + length + 0.02);
    });
  } catch {
    /* no audio available: stay silent */
  }
}
