"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Lock } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { deleteAllAccountData } from "@/app/data/accountData";
import { isUnlocked, markUnlocked, verifyPasscode } from "@/app/data/passcode";
import { getSettings, updateSettings } from "@/app/data/settings";

/* The real PIN lock. Shows a PIN screen on open, and again when you come
   back after the app was away for a minute. Settings can lock it at once. */

const AWAY_MS = 60_000;
const MAX_TRIES = 5;
const COOLDOWN_MS = 30_000;
const GUARD_KEY = "myfinance-lock-guard";

/* Wrong tries are remembered across reloads, so refreshing the page
   does not give an onlooker fresh attempts. Each block lasts longer. */
function readGuard(): { tries: number; until: number; blocks: number } {
  try {
    const raw = JSON.parse(localStorage.getItem(GUARD_KEY) || "{}");

    return {
      tries: Number(raw.tries) || 0,
      until: Number(raw.until) || 0,
      blocks: Number(raw.blocks) || 0,
    };
  } catch {
    return { tries: 0, until: 0, blocks: 0 };
  }
}

function writeGuard(guard: { tries: number; until: number; blocks: number } | null) {
  try {
    if (guard) localStorage.setItem(GUARD_KEY, JSON.stringify(guard));
    else localStorage.removeItem(GUARD_KEY);
  } catch {
    /* fine */
  }
}

const TEXT = {
  en: {
    title: "Enter your PIN",
    hint: "4 to 6 digits",
    unlock: "Unlock",
    wrong: "That PIN is not right. Try again.",
    wait: "Too many tries. Please wait a little.",
    forgot: "Forgot your PIN?",
    forgotBody:
      "Your data is only on this phone, so we cannot reset the PIN for you. You can erase the data here and start again. If you saved a backup, you can restore it afterwards.",
    erase: "Erase data and start again",
    eraseSure: "Tap again to erase everything",
    back: "Back",
  },
  bn: {
    title: "আপনার পিন দিন",
    hint: "৪ থেকে ৬ সংখ্যা",
    unlock: "খুলুন",
    wrong: "পিন ঠিক হয়নি। আবার চেষ্টা করুন।",
    wait: "অনেকবার ভুল হয়েছে। একটু অপেক্ষা করুন।",
    forgot: "পিন ভুলে গেছেন?",
    forgotBody:
      "আপনার তথ্য শুধু এই ফোনেই আছে, তাই আমরা পিন রিসেট করে দিতে পারি না। এখান থেকে তথ্য মুছে নতুন করে শুরু করতে পারেন। ব্যাকআপ সেভ করা থাকলে পরে ফিরিয়ে আনতে পারবেন।",
    erase: "তথ্য মুছে নতুন করে শুরু করুন",
    eraseSure: "সব মুছতে আবার চাপ দিন",
    back: "ফিরে যান",
  },
} as const;

function needsLock() {
  const settings = getSettings();

  return Boolean(settings.passcodeEnabled && settings.passcodeHash) && !isUnlocked();
}

export default function AppLock({ children }: { children: ReactNode }) {
  const { language } = useLanguage();
  const x = TEXT[language === "bn" ? "bn" : "en"];

  const [checked, setChecked] = useState(false);
  const [locked, setLocked] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<"wrong" | "wait" | null>(null);
  const [forgot, setForgot] = useState(false);
  const [sure, setSure] = useState(false);

  const awaySince = useRef(0);

  const lockNow = useCallback(() => {
    markUnlocked(false);
    setPin("");
    setError(null);
    setForgot(false);
    setSure(false);
    setLocked(true);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLocked(needsLock());
      setChecked(true);
    }, 0);

    const onVisible = () => {
      if (document.visibilityState === "hidden") {
        awaySince.current = Date.now();

        return;
      }

      const settings = getSettings();

      if (
        settings.passcodeEnabled &&
        settings.passcodeHash &&
        awaySince.current > 0 &&
        Date.now() - awaySince.current > AWAY_MS
      ) {
        lockNow();
      }

      awaySince.current = 0;
    };

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("lockNow", lockNow);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("lockNow", lockNow);
    };
  }, [lockNow]);

  const unlock = async () => {
    const guard = readGuard();

    if (Date.now() < guard.until) {
      setError("wait");

      return;
    }

    const settings = getSettings();
    const result = await verifyPasscode(pin, settings.passcodeHash);

    if (result.ok) {
      if (result.upgrade) updateSettings({ passcodeHash: result.upgrade });

      writeGuard(null);
      markUnlocked(true);
      setPin("");
      setError(null);
      setLocked(false);

      return;
    }

    const tries = guard.tries + 1;

    setPin("");

    if (tries >= MAX_TRIES) {
      const blocks = guard.blocks + 1;

      writeGuard({
        tries: 0,
        blocks,
        until: Date.now() + COOLDOWN_MS * 2 ** Math.min(blocks - 1, 6),
      });
      setError("wait");
    } else {
      writeGuard({ ...guard, tries });
      setError("wrong");
    }
  };

  const erase = () => {
    if (!sure) {
      setSure(true);

      return;
    }

    deleteAllAccountData();
    updateSettings({ passcodeEnabled: false, passcodeHash: null });
    markUnlocked(false);
    window.location.reload();
  };

  return (
    <>
      <div className={checked ? "" : "invisible"} aria-hidden={locked || undefined}>
        {locked ? null : children}
      </div>

      {locked && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={x.title}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-[var(--background)] px-6"
        >
          <div className="w-full max-w-xs space-y-5 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--primary)]/10 text-[var(--primary)]">
              <Lock size={26} aria-hidden="true" />
            </span>

            {!forgot ? (
              <>
                <h1 className="text-xl font-bold">{x.title}</h1>

                <input
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  autoFocus
                  maxLength={6}
                  value={pin}
                  placeholder={x.hint}
                  aria-label={x.title}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, ""));
                    setError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && pin.length >= 4) unlock();
                  }}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-center text-xl tracking-[0.4em] outline-none placeholder:text-sm placeholder:tracking-normal focus:border-[var(--primary)]"
                />

                {error && (
                  <p role="alert" className="text-sm font-medium text-red-500">
                    {error === "wrong" ? x.wrong : x.wait}
                  </p>
                )}

                <button
                  type="button"
                  disabled={pin.length < 4}
                  onClick={unlock}
                  className="w-full rounded-full bg-[var(--primary)] px-4 py-3 text-base font-bold text-white disabled:opacity-40"
                >
                  {x.unlock}
                </button>

                <button
                  type="button"
                  onClick={() => setForgot(true)}
                  className="text-sm font-semibold text-[var(--muted)]"
                >
                  {x.forgot}
                </button>
              </>
            ) : (
              <>
                <h1 className="text-xl font-bold">{x.forgot}</h1>

                <p className="text-sm leading-relaxed text-[var(--muted)]">{x.forgotBody}</p>

                <button
                  type="button"
                  onClick={erase}
                  className="w-full rounded-full bg-red-600 px-4 py-3 text-base font-bold text-white"
                >
                  {sure ? x.eraseSure : x.erase}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setForgot(false);
                    setSure(false);
                  }}
                  className="text-sm font-semibold text-[var(--muted)]"
                >
                  {x.back}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
