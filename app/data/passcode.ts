/* Helpers for the app lock (PIN). The PIN never leaves the phone.
   The lock keeps casual onlookers out; it is not strong encryption. */

export const UNLOCKED_KEY = "myfinance-unlocked";

export async function hashPasscode(passcode: string) {
  const data = new TextEncoder().encode(passcode);
  const buffer = await crypto.subtle.digest("SHA-256", data);

  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function markUnlocked(value: boolean) {
  try {
    if (value) sessionStorage.setItem(UNLOCKED_KEY, "1");
    else sessionStorage.removeItem(UNLOCKED_KEY);
  } catch {
    /* fine */
  }
}

export function isUnlocked() {
  try {
    return sessionStorage.getItem(UNLOCKED_KEY) === "1";
  } catch {
    return false;
  }
}
