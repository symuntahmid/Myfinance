"use client";

import { playSound, setSoundOn, soundOn } from "@/app/utils/sound";
import PageHeader from "@/app/components/PageHeader";
import AppLogo from "@/app/components/AppLogo";
import CustomRemindersEditor from "@/app/components/CustomRemindersEditor";
import {
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";

import Link from "next/link";
import { hashPasscode, markUnlocked } from "@/app/data/passcode";
import { CONTACT_EMAIL, FEEDBACK_ENABLED } from "@/app/data/appInfo";
import { requestNotificationPermission } from "@/app/services/browserNotification";

import { countries, countryLabel } from "@/app/data/countries";
import { ACCENTS } from "@/app/data/themes";
import {
  useTheme,
} from "@/app/context/ThemeContext";

import { Globe2,
  Languages,
  Coins,
  Bell,
  Moon,
  Volume2,
  MessageSquare,
  Play,
  ShieldCheck,
  Check,
  FileText,
  Download,
  Upload,
  Lock,
  Trash2,
  LogOut,
  ChevronRight,
  X,
} from "lucide-react";

import {
  getSettings,
  updateSettings,
} from "@/app/data/settings";

import {
  exportMyFinanceData,
  importMyFinanceData,
  deleteAllAccountData,
} from "@/app/data/accountData";

import {
  useLanguage,
} from "@/app/context/LanguageContext";
import { getProfile } from "@/app/data/profile";
import { getLevel, getPlayer } from "@/app/data/player";

/* ==========================================
   TYPES
========================================== */

type SettingRowProps = {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  value?: string;
  href?: string;
  onClick?: () => void;
  right?: ReactNode;
  danger?: boolean;
};

type ModalProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

/* ==========================================
   ROW
========================================== */

function SettingRow({
  icon,
  title,
  subtitle,
  value,
  href,
  onClick,
  right,
  danger = false,
}: SettingRowProps) {
  const body = (
    <>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          danger
            ? "bg-red-500/10 text-red-500"
            : "bg-[var(--primary)]/10 text-[var(--primary)]"
        }`}
      >
        {icon}
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={`block text-sm font-semibold ${
            danger ? "text-red-600" : "text-[var(--foreground)]"
          }`}
        >
          {title}
        </span>

        {subtitle && (
          <span className="mt-0.5 block text-xs text-[var(--muted)]">
            {subtitle}
          </span>
        )}
      </span>

      {value && (
        <span className="max-w-[40%] truncate text-sm text-[var(--muted)]">
          {value}
        </span>
      )}

      {right ?? (
        <ChevronRight size={16} className="shrink-0 text-[var(--muted)]/60" />
      )}
    </>
  );

  const cls =
    "flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-[var(--background)]";

  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={cls}>
      {body}
    </button>
  );
}

/* ==========================================
   GROUP
========================================== */

function SettingGroup({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      {title && (
        <h2 className="mb-2 px-1 text-xs font-semibold text-[var(--muted)]">
          {title}
        </h2>
      )}

      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        {children}
      </div>
    </section>
  );
}

/* ==========================================
   DIVIDER
========================================== */

function Divider() {
  return <div className="ml-[60px] border-t border-[var(--border)]" />;
}

/* ==========================================
   MODAL
========================================== */

function Modal({
  open,
  onClose,
  children,
}: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-[var(--card)] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-[var(--muted)] hover:bg-[var(--background)]"
        >
          <X size={18} />
        </button>

        {children}
      </div>
    </div>
  );
}

/* ==========================================
   SETTINGS PAGE
========================================== */

export default function Settings() {

const { t, language: languageCode } = useLanguage();
  const [sound, setSound] = useState(true);

  useEffect(() => {
    const load = () => setSound(soundOn());

    load();
  }, []);
  const {
  theme,
  toggleTheme,
  accent,
  setAccent,
} = useTheme();

  const [passcodeStep, setPasscodeStep] =
  useState<"create" | "confirm">("create");

const [passcodeInput, setPasscodeInput] =
  useState("");

const [passcodeConfirm, setPasscodeConfirm] =
  useState("");

  const [settings, setSettings] =
    useState(getSettings());


  const [regionalOpen, setRegionalOpen] =
    useState(false);

  const [remindersOpen, setRemindersOpen] =
    useState(false);

  const [passcodeOpen, setPasscodeOpen] =
    useState(false);

  const [feedbackOpen, setFeedbackOpen] =
    useState(false);

  const [feedbackText, setFeedbackText] =
    useState("");

  const [feedbackSent, setFeedbackSent] =
    useState(false);

  const [notifState, setNotifState] =
    useState<string>("unsupported");

  useEffect(() => {
    const timer = setTimeout(() => {
      setNotifState(
        typeof Notification === "undefined"
          ? "unsupported"
          : Notification.permission
      );
    }, 0);

    return () => clearTimeout(timer);
  }, [remindersOpen]);

  const [deleteOpen, setDeleteOpen] =
    useState(false);


  const [country, setCountry] =
    useState(settings.country);

  const [language, setLanguage] =
    useState(settings.language);

  const [currency, setCurrency] =
    useState(settings.currency);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  /* ========================================
     REFRESH SETTINGS
  ======================================== */

  const [me, setMe] = useState({ name: "", avatar: "", level: 1 });

  useEffect(() => {
    const refresh = () => {
      const profile = getProfile();

      setSettings(getSettings());
      setMe({
        name:
          profile.displayName ||
          `${profile.firstName} ${profile.lastName}`.trim() ||
          getPlayer().name,
        avatar: profile.avatar || "",
        level: getLevel().level,
      });
    };

    refresh();

    window.addEventListener(
      "settingsUpdated",
      refresh
    );


    return () => {
      window.removeEventListener(
        "settingsUpdated",
        refresh
      );
    };
  }, []);



  /* ========================================
     UPDATE
  ======================================== */

  function changeSetting(
    updates: Partial<typeof settings>
  ) {
    updateSettings(updates);
    setSettings(getSettings());
  }

  /* ========================================
     IMPORT
  ======================================== */

  async function handleImport(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target.files?.[0];

    if (!file) return;

    try {
      await importMyFinanceData(file);

      setSettings(getSettings());

      alert(
        "Your ShorolMoney data was imported successfully."
      );
    } catch {
      alert(
        "This backup file is invalid or could not be imported."
      );
    }

    event.target.value = "";
  }

  /* ========================================
     DELETE
  ======================================== */



  function handleDelete() {
  deleteAllAccountData();

  setDeleteOpen(false);

  setSettings(getSettings());
}

  const langName: Record<string, string> = { en: "English", bn: "বাংলা" };

  const on = (flag: boolean) => (flag ? t("stOn") : t("stOff"));

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-24">
      <PageHeader title={t("settings")} />

      {/* WHO YOU ARE */}

      <Link
        href="/profile"
        className="flex items-center gap-4 rounded-3xl bg-[var(--forest)] p-4 text-[var(--on-forest)]"
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/15 text-xl font-bold">
          {me.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={me.avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            (me.name || "?").slice(0, 1).toUpperCase()
          )}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-bold">{me.name}</span>

          <span className="block text-xs opacity-75">
            {t("stLevel", { n: me.level.toLocaleString("en-US") })}
            {" · "}
            {t("stViewProfile")}
          </span>
        </span>

        <ChevronRight size={18} className="shrink-0 opacity-70" />
      </Link>

      {/* REGION */}

      <SettingGroup title={t("regionalPreferences")}>
        <SettingRow
          icon={<Globe2 size={18} />}
          title={t("country")}
          value={countryLabel(settings.country, languageCode === "bn" ? "bn" : "en")}
          href="/settings/country"
        />

        <Divider />

        <SettingRow
          icon={<Languages size={18} />}
          title={t("language")}
          value={langName[settings.language] ?? settings.language}
          href="/settings/language"
        />

        <Divider />

        <SettingRow
          icon={<Coins size={18} />}
          title={t("currency")}
          value={settings.currency}
          onClick={() => setRegionalOpen(true)}
        />
      </SettingGroup>

      {/* PREFERENCES */}

      <SettingGroup title={t("preferences")}>
        <SettingRow
          icon={<Bell size={18} />}
          title={t("reminders")}
          value={on(settings.remindersEnabled)}
          onClick={() => setRemindersOpen(true)}
        />

        <Divider />

        <SettingRow
          icon={<Moon size={18} />}
          title={t("darkMode")}
          onClick={toggleTheme}
          right={
            <span
              role="switch"
              aria-checked={theme === "dark"}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                theme === "dark" ? "bg-[var(--primary)]" : "bg-[var(--border)]"
              }`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
                  theme === "dark" ? "left-6" : "left-1"
                }`}
              />
            </span>
          }
        />
        <Divider />

        <SettingRow
          icon={<Volume2 size={18} />}
          title={languageCode === "bn" ? "শব্দ" : "Sound effects"}
          onClick={() => {
            const next = !sound;

            setSoundOn(next);
            setSound(next);

            if (next) playSound("coin", true);
          }}
          right={
            <span
              role="switch"
              aria-checked={sound}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${sound ? "bg-[var(--primary)]" : "bg-[var(--border)]"}`}
            >
              <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${sound ? "left-6" : "left-1"}`} />
            </span>
          }
        />
      </SettingGroup>

      {/* COLOR THEME */}

      <SettingGroup title={languageCode === "bn" ? "রঙের থিম" : "Color theme"}>
        <div className="px-4 py-4">
          <p className="mb-3 text-xs text-[var(--muted)]">
            {languageCode === "bn" ? "আপনার অ্যাপের রং বেছে নিন।" : "Pick the color of your app."}
          </p>

          <ul className="grid grid-cols-5 gap-2">
            {ACCENTS.map((item) => {
              const picked = accent === item.id;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={picked}
                    onClick={() => setAccent(item.id)}
                    className="flex w-full flex-col items-center gap-1.5 active:scale-95"
                  >
                    <span
                      className="relative flex h-12 w-12 items-center justify-center rounded-full"
                      style={{
                        background: `linear-gradient(135deg, ${item.swatch[0]} 55%, ${item.swatch[1]} 55%)`,
                        boxShadow: picked ? `0 0 0 3px var(--card), 0 0 0 5px ${item.swatch[0]}` : "inset 0 0 0 1px rgba(0,0,0,.08)",
                      }}
                    >
                      {picked && <Check size={20} strokeWidth={3} className="text-white" aria-hidden="true" />}
                    </span>

                    <span className={`text-[11px] ${picked ? "font-bold" : "font-medium text-[var(--muted)]"}`}>
                      {languageCode === "bn" ? item.bn : item.en}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </SettingGroup>

      {/* SECURITY AND BACKUP */}

      <SettingGroup title={t("stSecurity")}>
        <SettingRow
          icon={<Lock size={18} />}
          title={t("passcodeLock")}
          value={on(settings.passcodeEnabled)}
          onClick={() => setPasscodeOpen(true)}
        />

        <Divider />

        <SettingRow
          icon={<Download size={18} />}
          title={t("exportData")}
          subtitle={t("downloadBackup")}
          onClick={() => exportMyFinanceData()}
        />

        <Divider />

        <SettingRow
          icon={<Upload size={18} />}
          title={t("importData")}
          subtitle={t("restoreBackup")}
          onClick={() => fileInputRef.current?.click()}
        />

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleImport}
        />
      </SettingGroup>

      {/* HELP */}

      <SettingGroup title={t("support")}>
        {FEEDBACK_ENABLED && (
          <>
            <SettingRow
              icon={<MessageSquare size={18} />}
              title={t("sendFeedback")}
              subtitle={t("helpUsImprove")}
              onClick={() => {
                setFeedbackSent(false);
                setFeedbackOpen(true);
              }}
            />

            <Divider />
          </>
        )}

        <SettingRow
          icon={<Play size={18} />}
          title={languageCode === "bn" ? "আমাদের গল্প দেখুন" : "Watch our story"}
          onClick={() => window.dispatchEvent(new Event("showStory"))}
        />

        <Divider />

        <SettingRow
          icon={<ShieldCheck size={18} />}
          title={t("privacyPolicy")}
          href="/privacy"
        />

        <Divider />

        <SettingRow
          icon={<FileText size={18} />}
          title={t("termsOfUse")}
          href="/terms"
        />
      </SettingGroup>

      <SettingGroup title={t("stDanger")}>
        <SettingRow
          icon={<Trash2 size={18} />}
          title={t("deleteAccountData")}
          subtitle={t("permanentlyRemoveData")}
          danger
          onClick={() => setDeleteOpen(true)}
        />
      </SettingGroup>

      <p className="pt-2 text-center text-[11px] text-[var(--muted)]">
        {languageCode === "bn" ? "সরলমানি · আপনার ব্যক্তিগত সিএফও" : "ShorolMoney · Your Personal CFO"}
      </p>

      {/* ======================================
          REGIONAL MODAL
      ====================================== */}

      <Modal
        open={regionalOpen}
        onClose={() =>
          setRegionalOpen(false)
        }
      >
        <h2 className="text-xl font-bold text-[var(--foreground)]">
          {t("regionalPreferences")}
        </h2>

        <div className="mt-6 space-y-4">

          <SettingRow
  icon={<Coins size={19} />}
  title={t("currency")}
  subtitle={settings.currency}
  onClick={() => {
    window.location.href =
      "/settings/currency";
  }}
/>
        </div>

        <button
          type="button"
          onClick={() => {
            changeSetting({

  currency,
});

            setRegionalOpen(false);
          }}
          className="mt-6 w-full rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white"
        >
          {t("savePreferences")}
        </button>
      </Modal>


      {/* ======================================
          REMINDERS MODAL
      ====================================== */}

      <Modal
        open={remindersOpen}
        onClose={() =>
          setRemindersOpen(false)
        }
      >
        <h2 className="text-xl font-bold text-[var(--foreground)]">
          {t("reminders")}
        </h2>

        <p className="mt-1 text-sm text-[var(--muted)]">
          {t("keepFinancialHabits")}
        </p>

        <button
          type="button"
          onClick={() =>
            changeSetting({
              remindersEnabled:
                !settings.remindersEnabled,
            })
          }
          className="mt-6 flex w-full items-center justify-between rounded-2xl bg-[var(--background)] p-4"
        >
          <span className="text-sm font-semibold text-[var(--foreground)]">
            {t("financialReminders")}
          </span>

          <span
            className={`relative h-6 w-11 rounded-full ${
              settings.remindersEnabled
                ? "bg-[var(--primary)]"
                : "bg-[var(--border)]"
            }`}
          >
            <span
              className={`absolute top-1 h-4 w-4 rounded-full bg-[var(--card)] transition ${
                settings.remindersEnabled
                  ? "left-6"
                  : "left-1"
              }`}
            />
          </span>
        </button>

        <div className="mt-3 rounded-2xl bg-[var(--background)] p-4">
          <button
            type="button"
            onClick={() => changeSetting({ eveningCheckIn: !settings.eveningCheckIn })}
            className="flex w-full items-center justify-between text-left"
          >
            <span>
              <span className="block text-sm font-semibold text-[var(--foreground)]">
                {languageCode === "bn" ? "সন্ধ্যার চেক-ইন" : "Evening check-in"}
              </span>

              <span className="mt-0.5 block text-xs text-[var(--muted)]">
                {languageCode === "bn" ? "আজ কিছু না লিখলে মনে করিয়ে দেবে" : "A nudge if nothing is written today"}
              </span>
            </span>

            <span
              className={`relative h-6 w-11 shrink-0 rounded-full ${
                settings.eveningCheckIn ? "bg-[var(--primary)]" : "bg-[var(--border)]"
              }`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-[var(--card)] transition ${
                  settings.eveningCheckIn ? "left-6" : "left-1"
                }`}
              />
            </span>
          </button>

          {settings.eveningCheckIn && (
            <label className="mt-3 flex items-center justify-between text-sm font-semibold text-[var(--foreground)]">
              {languageCode === "bn" ? "কখন" : "Time"}

              <input
                type="time"
                value={settings.eveningTime || "21:00"}
                onChange={(event) => {
                  if (event.target.value) {
                    changeSetting({ eveningTime: event.target.value });
                  }
                }}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm"
              />
            </label>
          )}
        </div>

        {settings.remindersEnabled && notifState !== "unsupported" && (
          <div className="mt-3 rounded-2xl bg-[var(--background)] p-4 text-xs leading-relaxed text-[var(--muted)]">
            {notifState === "granted" ? (
              <p>
                {languageCode === "bn"
                  ? "অ্যাপ খোলা থাকলে রিমাইন্ডার দেখানো হবে। অ্যাপ বন্ধ থাকলে আসবে না — সেটার জন্য পরে অ্যাকাউন্ট যোগ হবে।"
                  : "Reminders show while the app is open. They will not arrive when it is closed; that needs accounts, which come later."}
              </p>
            ) : notifState === "denied" ? (
              <p>
                {languageCode === "bn"
                  ? "ব্রাউজারে নোটিফিকেশন বন্ধ আছে। ব্রাউজারের সাইট সেটিংস থেকে চালু করতে পারেন।"
                  : "Notifications are blocked in your browser. You can turn them on in the browser's site settings."}
              </p>
            ) : (
              <>
                <p>
                  {languageCode === "bn"
                    ? "রিমাইন্ডার দেখাতে ব্রাউজারের অনুমতি লাগবে।"
                    : "To show reminders, your browser needs your permission."}
                </p>

                <button
                  type="button"
                  onClick={async () => {
                    await requestNotificationPermission();
                    setNotifState(Notification.permission);
                  }}
                  className="mt-3 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  {languageCode === "bn"
                    ? "নোটিফিকেশন চালু করুন"
                    : "Allow notifications"}
                </button>
              </>
            )}
          </div>
        )}

        {(
          [
            ["salaryDay", "salaryDayLabel"],
            ["rentDay", "rentDayLabel"],
          ] as const
        ).map(([field, label]) => (
          <label
            key={field}
            className="mt-4 block"
          >
            <span className="text-sm font-semibold text-[var(--foreground)]">
              {t(label)}
            </span>

            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={31}
              placeholder={t("dayOfMonthHint")}
              value={settings[field] ?? ""}
              onChange={(event) => {
                const value = Number(event.target.value);

                changeSetting({
                  [field]:
                    event.target.value !== "" &&
                    value >= 1 &&
                    value <= 31
                      ? Math.floor(value)
                      : null,
                });
              }}
              className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 text-sm text-[var(--foreground)]"
            />
          </label>
        ))}

        <CustomRemindersEditor />
      </Modal>

{/* ======================================
    PASSCODE MODAL
====================================== */}

<Modal
  open={passcodeOpen}
  onClose={() => {
    setPasscodeOpen(false);
    setPasscodeStep("create");
    setPasscodeInput("");
    setPasscodeConfirm("");
  }}
>
  <h2 className="text-xl font-bold text-[var(--foreground)]">
    {t("passcodeLock")}
  </h2>

  <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
    {t("protectAccountWithPasscode")}
  </p>

  {!settings.passcodeEnabled ? (
    <>
      <div className="mt-5 rounded-2xl bg-[var(--background)] p-4">
        <div className="flex items-center gap-3">
          <Lock
            size={20}
            className="text-slate-600 dark:text-slate-300"
          />

          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">
              {t("setupPasscode")}
            </p>

            <p className="mt-0.5 text-xs text-[var(--muted)]">
              {t("useFourToSixDigitPasscode")}
            </p>
          </div>
        </div>
      </div>

      {passcodeStep === "create" ? (
        <>
          <label className="mt-6 block text-sm font-semibold text-[var(--foreground)]">
            {t("createPasscode")}
          </label>

          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={passcodeInput}
            onChange={(event) => {
              const value =
                event.target.value.replace(
                  /\D/g,
                  ""
                );

              setPasscodeInput(value);
            }}
            placeholder={t("enterFourToSixDigits")}
            className="mt-2 w-full rounded-xl border border-[var(--border)] px-4 py-3 text-center text-lg tracking-[0.4em] placeholder:text-sm placeholder:tracking-normal outline-none focus:border-[var(--primary)]"
          />

          <button
            type="button"
            disabled={
              passcodeInput.length < 4
            }
            onClick={() => {
              setPasscodeStep("confirm");
            }}
            className="mt-5 w-full rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t("continue")}
          </button>
        </>
      ) : (
        <>
          <label className="mt-6 block text-sm font-semibold text-[var(--foreground)]">
            {t("confirmPasscode")}
          </label>

          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={passcodeConfirm}
            onChange={(event) => {
              const value =
                event.target.value.replace(
                  /\D/g,
                  ""
                );

              setPasscodeConfirm(value);
            }}
            placeholder={t("enterPasscodeAgain")}
            className="mt-2 w-full rounded-xl border border-[var(--border)] px-4 py-3 text-center text-lg tracking-[0.4em] placeholder:text-sm placeholder:tracking-normal outline-none focus:border-[var(--primary)]"
          />

          {passcodeConfirm.length > 0 &&
            passcodeConfirm !== passcodeInput && (
              <p className="mt-2 text-xs font-medium text-red-500">
                {t("passcodesDoNotMatch")}
              </p>
            )}

          <button
            type="button"
            disabled={
              passcodeConfirm.length < 4 ||
              passcodeConfirm !== passcodeInput
            }
            onClick={async () => {
              const hash =
                await hashPasscode(
                  passcodeInput
                );

              updateSettings({
                passcodeEnabled: true,
                passcodeHash: hash,
              });

              markUnlocked(true);

              setSettings(getSettings());

              setPasscodeOpen(false);
              setPasscodeStep("create");
              setPasscodeInput("");
              setPasscodeConfirm("");
            }}
            className="mt-5 w-full rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t("enablePasscodeLock")}
          </button>
        </>
      )}
    </>
  ) : (
    <>
      <div className="mt-5 rounded-2xl bg-[var(--primary)]/10 p-4">
        <div className="flex items-center gap-3">
          <ShieldCheck
            size={21}
            className="text-emerald-600"
          />

          <div>
            <p className="text-sm font-semibold text-emerald-700">
              {t("passcodeLockEnabled")}
            </p>

            <p className="mt-0.5 text-xs text-emerald-600">
              {t("accountProtected")}
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setPasscodeOpen(false);
          window.dispatchEvent(new Event("lockNow"));
        }}
        className="mt-6 w-full rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white"
      >
        {languageCode === "bn" ? "অ্যাপ এখনই লক করুন" : "Lock app now"}
      </button>

      <button
        type="button"
        onClick={() => {
          updateSettings({
            passcodeEnabled: false,
            passcodeHash: null,
          });

          setSettings(getSettings());

          setPasscodeOpen(false);
        }}
        className="mt-3 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100"
      >
        {t("disablePasscodeLock")}
      </button>
    </>
  )}
</Modal>

      {/* ======================================
          FEEDBACK MODAL
      ====================================== */}

      <Modal
        open={feedbackOpen}
        onClose={() =>
          setFeedbackOpen(false)
        }
      >
        <h2 className="text-xl font-bold text-[var(--foreground)]">
          {t("sendFeedback")}
        </h2>

        <p className="mt-1 text-sm text-[var(--muted)]">
          {t("tellUsHowToImprove")}
        </p>

        <textarea
          rows={5}
          value={feedbackText}
          onChange={(e) => setFeedbackText(e.target.value)}
          placeholder={t("writeFeedback")}
          className="mt-5 w-full resize-none rounded-xl border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-[var(--primary)]"
        />

        <button
          type="button"
          disabled={feedbackText.trim().length === 0}
          onClick={() => {
            const body = `${feedbackText.trim()}\n\n---\nShorolMoney feedback\n${navigator.userAgent}`;

            window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
              "ShorolMoney feedback"
            )}&body=${encodeURIComponent(body)}`;

            setFeedbackSent(true);
          }}
          className="mt-4 w-full rounded-full bg-[var(--primary)] px-4 py-3 text-sm font-bold text-white disabled:opacity-40"
        >
          {t("sendFeedback")}
        </button>

        {feedbackSent && (
          <p className="mt-3 text-center text-xs font-medium text-[var(--muted)]">
            {languageCode === "bn"
              ? "আপনার ইমেইল অ্যাপ খুলেছে। শেষ করতে সেন্ড চাপুন।"
              : "Your email app opened. Press send to finish."}
          </p>
        )}
      </Modal>


      {/* ======================================
          DELETE MODAL
      ====================================== */}

      <Modal
        open={deleteOpen}
        onClose={() =>
          setDeleteOpen(false)
        }
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <Trash2 size={24} />
        </div>

        <h2 className="mt-5 text-xl font-bold text-[var(--foreground)]">
          {t("deleteAccountDataQuestion")}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          {t("deleteAccountWarning")}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">

          <button
            type="button"
            onClick={() =>
              setDeleteOpen(false)
            }
            className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--foreground)]"
          >
            {t("cancel")}
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700"
          >
            {t("deleteData")}
          </button>

        </div>
      </Modal>

      <div className="flex flex-col items-center gap-2 pt-4 text-center">
        <AppLogo size={56} className="shadow-md" />
        <p className="text-sm font-bold">ShorolMoney</p>
        {CONTACT_EMAIL && <p className="text-xs text-[var(--muted)]">{CONTACT_EMAIL}</p>}
        <p className="max-w-xs text-[11px] leading-relaxed text-[var(--muted)]">
          {languageCode === "bn"
            ? "এই অ্যাপ কোনো ব্যাংক বা সরকারি সংস্থার সাথে যুক্ত নয়। এখানকার হিসাব আনুমানিক, আর্থিক বা কর পরামর্শ নয়।"
            : "This app is not connected to any bank or government body. Its numbers are estimates, not financial or tax advice."}
        </p>
      </div>

    </div>

  );
}