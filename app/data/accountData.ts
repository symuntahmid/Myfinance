"use client";

import { getSettings, saveSettings } from "./settings";

const STORAGE_KEYS = {
  transactions: "myfinance-transactions",
  investments: "myfinance-investments",
  budgets: "myfinance-budgets",
  player: "myfinance-player",
  settings: "myfinance-settings",
  portfolioHistory: "myfinance-portfolio-history",
  goals: "myfinance-goals",
  achievements: "myfinance-achievements",
  dailyJourney: "myfinance-daily-journey",
  dailyStreak: "myfinance-daily-streak",
  streakHistory: "myfinance-streak-history",
  streakFreeze: "myfinance-streak-freeze",
  customReminders: "myfinance-custom-reminders",
  accounts: "myfinance-accounts",
  plan: "myfinance-plan",
  planCategories: "myfinance-plan-categories",
  bills: "myfinance-bills",
  debts: "myfinance-debts",
  netWorthHistory: "myfinance-networth-history",
  lifeGoals: "myfinance-life-goals",
  freedom: "myfinance-freedom",
  needWant: "myfinance-need-want",
  homePlan: "myfinance-home-plan",
  debtPlan: "myfinance-debt-plan",
  investGrow: "myfinance-invest-grow",
  investRetire: "myfinance-invest-retire",
  somiti: "myfinance-somiti",
  occasions: "myfinance-occasions",
  timeMachine: "myfinance-time-machine",
};

/* ==========================================
   HELPERS
========================================== */

function getStoredArray(key: string) {
  if (typeof window === "undefined") {
    return [];
  }

  const saved = localStorage.getItem(key);

  if (!saved) {
    return [];
  }

  try {
    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getStoredObject(key: string) {
  if (typeof window === "undefined") {
    return null;
  }

  const saved = localStorage.getItem(key);

  if (!saved) {
    return null;
  }

  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

/* The app lock stays on the phone. A backup file never carries the PIN
   (its hash could be guessed offline) and a restored file can never switch
   the lock off or plant a new PIN. */
const SECURITY_KEYS = ["myfinance-lock-guard", "myfinance-unlocked"];
const MAX_BACKUP_BYTES = 15 * 1024 * 1024;

function withoutLock(settingsJson: string): string {
  try {
    const parsed = JSON.parse(settingsJson);

    if (parsed && typeof parsed === "object") {
      parsed.passcodeEnabled = false;
      parsed.passcodeHash = null;
    }

    return JSON.stringify(parsed);
  } catch {
    return settingsJson;
  }
}

function keepThisPhonesLock(settingsJson: string): string {
  try {
    const incoming = JSON.parse(settingsJson);
    const mine = JSON.parse(localStorage.getItem("myfinance-settings") || "{}");

    if (incoming && typeof incoming === "object") {
      incoming.passcodeEnabled = Boolean(mine?.passcodeEnabled);
      incoming.passcodeHash = typeof mine?.passcodeHash === "string" ? mine.passcodeHash : null;
    }

    return JSON.stringify(incoming);
  } catch {
    return settingsJson;
  }
}

/* ==========================================
   EXPORT
========================================== */

export function exportMyFinanceData() {
  if (typeof window === "undefined") {
    return;
  }

  // Version 2: a copy of everything the app keeps on this phone
  // (every "myfinance-" entry), so nothing is forgotten.
  const keys: Record<string, string> = {};

  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);

    if (key && key.startsWith("myfinance-") && !SECURITY_KEYS.includes(key)) {
      keys[key] = localStorage.getItem(key) ?? "";
    }
  }

  if (keys["myfinance-settings"]) keys["myfinance-settings"] = withoutLock(keys["myfinance-settings"]);

  // Remember when the last backup was made (it is kept inside the backup too).
  try {
    const stamp = new Date().toISOString();

    localStorage.setItem("myfinance-last-backup", stamp);
    keys["myfinance-last-backup"] = stamp;
  } catch {}

  const backup = {
    app: "myfinance",
    version: 2,
    exportedAt: new Date().toISOString(),
    keys,
  };

  const blob = new Blob(
    [
      JSON.stringify(
        backup,
        null,
        2
      ),
    ],
    {
      type: "application/json",
    }
  );

  const url =
    URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;

  link.download =
    `shorolmoney-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);

  window.dispatchEvent(new Event("backupUpdated"));
}

/* ==========================================
   IMPORT
========================================== */

export async function importMyFinanceData(
  file: File
) {
  if (typeof window === "undefined") {
    return;
  }

  if (file.size > MAX_BACKUP_BYTES) {
    throw new Error("This file is too big to be a backup.");
  }

  const text =
    await file.text();

  let backup: Record<string, unknown>;

  try {
    backup = JSON.parse(text);
  } catch {
    throw new Error(
      "Invalid JSON backup file."
    );
  }

  /* ------------------------------------------
     BASIC VALIDATION
  ------------------------------------------ */

  if (
    !backup ||
    typeof backup !== "object"
  ) {
    throw new Error(
      "Invalid ShorolMoney backup."
    );
  }

  if (backup.version === 2 && backup.keys && typeof backup.keys === "object") {
    const entries = Object.entries(backup.keys as Record<string, unknown>).filter(
      ([key, value]) =>
        key.startsWith("myfinance-") &&
        !SECURITY_KEYS.includes(key) &&
        typeof value === "string" &&
        value.length < MAX_BACKUP_BYTES
    )
      .slice(0, 500)
      .map(([key, value]): [string, unknown] => [
        key,
        key === "myfinance-settings" ? keepThisPhonesLock(value as string) : value,
      ]);

    if (entries.length === 0) {
      throw new Error("The backup is empty.");
    }

    // A value that looks like JSON must really be JSON, so a broken or
    // tampered file cannot crash the app later.
    for (const [key, value] of entries) {
      const text = (value as string).trim();

      if (text.startsWith("[") || text.startsWith("{")) {
        try {
          JSON.parse(text);
        } catch {
          throw new Error(`The backup is damaged (${key}).`);
        }
      }
    }

    // Keep a copy of the current data so we can put it back if anything fails.
    const previous: Array<[string, string]> = [];

    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      const value = key ? localStorage.getItem(key) : null;

      if (key && value !== null && key.startsWith("myfinance-")) {
        previous.push([key, value]);
      }
    }

    const clearAll = () => {
      for (let i = localStorage.length - 1; i >= 0; i -= 1) {
        const key = localStorage.key(i);

        if (key && key.startsWith("myfinance-")) {
          localStorage.removeItem(key);
        }
      }
    };

    try {
      clearAll();
      entries.forEach(([key, value]) => localStorage.setItem(key, value as string));
    } catch {
      // Storage is full or blocked: restore what was there before.
      clearAll();
      previous.forEach(([key, value]) => {
        try {
          localStorage.setItem(key, value);
        } catch {
          /* nothing more we can do */
        }
      });

      throw new Error("Could not restore the backup. Your current data was kept.");
    }

    // Reload so every screen reads the restored data.
    setTimeout(() => window.location.reload(), 300);

    return;
  }

  if (
    backup.version !== 1
  ) {
    throw new Error(
      "Unsupported ShorolMoney backup version."
    );
  }

  /* ------------------------------------------
     VALIDATE MAIN DATA
  ------------------------------------------ */

  const arrayKeys = [
    "transactions",
    "investments",
    "budgets",
    "portfolioHistory",
    "goals",
    "achievements",
    "dailyJourney",
  ];

  for (const key of arrayKeys) {
    if (
      backup[key] !== undefined &&
      !Array.isArray(backup[key])
    ) {
      throw new Error(
        `Invalid ${key} data.`
      );
    }
  }

  if (
    backup.settings !== undefined &&
    (
      !backup.settings ||
      typeof backup.settings !== "object"
    )
  ) {
    throw new Error(
      "Invalid settings data."
    );
  }

  /* ------------------------------------------
     RESTORE ARRAYS
  ------------------------------------------ */

  const restoreArray = (
    key: string,
    value: unknown
  ) => {
    if (Array.isArray(value)) {
      localStorage.setItem(
        key,
        JSON.stringify(value)
      );
    }
  };

  restoreArray(
    STORAGE_KEYS.transactions,
    backup.transactions
  );

  restoreArray(
    STORAGE_KEYS.investments,
    backup.investments
  );

  restoreArray(
    STORAGE_KEYS.budgets,
    backup.budgets
  );

  restoreArray(
    STORAGE_KEYS.portfolioHistory,
    backup.portfolioHistory
  );

  restoreArray(
    STORAGE_KEYS.goals,
    backup.goals
  );

  restoreArray(
    STORAGE_KEYS.achievements,
    backup.achievements
  );

  restoreArray(
    STORAGE_KEYS.dailyJourney,
    backup.dailyJourney
  );

  /* ------------------------------------------
     RESTORE PLAYER
  ------------------------------------------ */

  if (
    backup.player &&
    typeof backup.player === "object"
  ) {
    localStorage.setItem(
      STORAGE_KEYS.player,
      JSON.stringify(
        backup.player
      )
    );
  }

  /* ------------------------------------------
     RESTORE SETTINGS
  ------------------------------------------ */

  if (
    backup.settings &&
    typeof backup.settings === "object"
  ) {
    saveSettings({
      ...(backup.settings as Parameters<typeof saveSettings>[0]),
      passcodeEnabled: getSettings().passcodeEnabled,
      passcodeHash: getSettings().passcodeHash,
    });
  }

  /* ------------------------------------------
     REFRESH APPLICATION
  ------------------------------------------ */

  window.dispatchEvent(
    new Event("transactionsUpdated")
  );

  window.dispatchEvent(
    new Event("investmentsUpdated")
  );

  window.dispatchEvent(
    new Event("budgetsUpdated")
  );

  window.dispatchEvent(
    new Event("settingsUpdated")
  );

  window.dispatchEvent(
    new Event("player-updated")
  );

  window.dispatchEvent(
    new Event("countryUpdated")
  );

  window.dispatchEvent(
    new Event("languageUpdated")
  );

  window.dispatchEvent(
    new Event("currencyUpdated")
  );

  window.dispatchEvent(
    new Event("dailyJourneyUpdated")
  );

  /*
   * Give React components time to
   * receive the restored localStorage data.
   */

  await new Promise(
    (resolve) =>
      setTimeout(resolve, 100)
  );

  return true;
}

/* ==========================================
   DELETE ALL ACCOUNT DATA
========================================== */

export function deleteAllAccountData() {
  if (typeof window === "undefined") {
    return;
  }

  Object.values(
    STORAGE_KEYS
  ).forEach((key) => {
    localStorage.removeItem(key);
  });

  // Also everything else the app keeps (receipt photos, backup reminders,
  // quick-add memory...). "Delete my data" must mean all of it.
  Object.keys(localStorage)
    .filter((key) => key.startsWith("myfinance-"))
    .forEach((key) => localStorage.removeItem(key));

  window.dispatchEvent(
    new Event("transactionsUpdated")
  );

  window.dispatchEvent(
    new Event("investmentsUpdated")
  );

  window.dispatchEvent(
    new Event("budgetsUpdated")
  );

  window.dispatchEvent(
    new Event("settingsUpdated")
  );

  window.dispatchEvent(
    new Event("player-updated")
  );

  window.dispatchEvent(
    new Event("dailyJourneyUpdated")
  );
}