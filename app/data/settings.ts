export type AppSettings = {
  country: string;

  // language code
  // en = English
  // bn = Bangla
  language: "en" | "bn";

  currency: string;

  remindersEnabled: boolean;

  // What matters most to the person, from the welcome step. It only chooses what the app suggests first.
  focus: "save" | "control" | "track" | null;

  // A gentle evening nudge when nothing is written down yet today
  eveningCheckIn: boolean;

  // "HH:MM", 24 hour
  eveningTime: string;

  // Day of the month (1-31), or null when not set
  salaryDay: number | null;

  rentDay: number | null;

  // What the person earns in a normal month (from the welcome step)
  monthlyIncome: number | null;

  darkMode: boolean;

  passcodeEnabled: boolean;

  passcodeHash: string | null;
};


const STORAGE_KEY =
  "myfinance-settings";


const DEFAULT_SETTINGS: AppSettings = {

  country:
    "Bangladesh",

  language:
    "bn",

  currency:
    "BDT",

  remindersEnabled:
    true,

  focus:
    null,

  eveningCheckIn:
    true,

  eveningTime:
    "21:00",

  salaryDay:
    null,

  rentDay:
    null,

  monthlyIncome:
    null,

  darkMode:
    false,

  passcodeEnabled:
    false,

  passcodeHash:
    null,

};


/* ==========================================
   GET SETTINGS
========================================== */

export function getSettings(): AppSettings {

  if (
    typeof window === "undefined"
  ) {
    return DEFAULT_SETTINGS;
  }


  const saved =
    localStorage.getItem(
      STORAGE_KEY
    );


  if (!saved) {
    return DEFAULT_SETTINGS;
  }


  try {

    const parsed =
      JSON.parse(saved);


    return {

      ...DEFAULT_SETTINGS,

      ...parsed,

      language:
        parsed.language === "en"
          ? "en"
          : "bn",

    };

  } catch {

    console.error(
      "Failed to load ShorolMoney settings."
    );

    return DEFAULT_SETTINGS;
  }
}


/* ==========================================
   SAVE SETTINGS
========================================== */

export function saveSettings(
  settings: AppSettings
) {

  if (
    typeof window === "undefined"
  ) {
    return;
  }


  const previousSettings =
    getSettings();


  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(settings)
  );


  window.dispatchEvent(
    new Event(
      "settingsUpdated"
    )
  );


  /*
   * Notify the application when
   * the language changes.
   */

  if (
    previousSettings.language !==
    settings.language
  ) {

    window.dispatchEvent(
      new Event(
        "languageUpdated"
      )
    );

  }
}


/* ==========================================
   UPDATE SETTINGS
========================================== */

export function updateSettings(
  updates: Partial<AppSettings>
) {

  const current =
    getSettings();


  saveSettings({

    ...current,

    ...updates,

  });
}


/* ==========================================
   RESET SETTINGS
========================================== */

export function resetSettings() {

  saveSettings(
    DEFAULT_SETTINGS
  );
}


/* ==========================================
   STORAGE KEY
========================================== */

export {
  STORAGE_KEY as SETTINGS_STORAGE_KEY
};