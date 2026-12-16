/* Helpers for the app lock (PIN). The PIN never leaves the phone.
   The lock keeps casual onlookers out; it is not strong encryption. */

export const UNLOCKED_KEY = "myfinance-unlocked";

const ITERATIONS = 210000;

function toHex(buffer: ArrayBuffer | Uint8Array) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex: string) {
  const out = new Uint8Array(hex.length / 2);

  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }

  return out;
}

async function pbkdf2(passcode: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passcode),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations },
    key,
    256
  );

  return toHex(bits);
}

/* Old versions stored a plain SHA-256 of the PIN. We still accept it so
   nobody is locked out, then upgrade it on the next successful unlock. */
async function legacyHash(passcode: string) {
  const buffer = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(passcode)
  );

  return toHex(buffer);
}

/* New format: pbkdf2$<iterations>$<salt hex>$<hash hex> */
export async function hashPasscode(passcode: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(passcode, salt, ITERATIONS);

  return `pbkdf2$${ITERATIONS}$${toHex(salt)}$${hash}`;
}

function sameText(a: string, b: string) {
  if (a.length !== b.length) return false;

  let diff = 0;

  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return diff === 0;
}

export async function verifyPasscode(
  passcode: string,
  stored: string | null
): Promise<{ ok: boolean; upgrade: string | null }> {
  if (!stored) return { ok: false, upgrade: null };

  if (stored.startsWith("pbkdf2$")) {
    const [, iterText, saltHex, hashHex] = stored.split("$");
    const iterations = Number(iterText);

    if (!iterations || !saltHex || !hashHex) return { ok: false, upgrade: null };

    const hash = await pbkdf2(passcode, fromHex(saltHex), iterations);

    return { ok: sameText(hash, hashHex), upgrade: null };
  }

  // Legacy SHA-256 hash.
  const ok = sameText(await legacyHash(passcode), stored);

  return { ok, upgrade: ok ? await hashPasscode(passcode) : null };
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
