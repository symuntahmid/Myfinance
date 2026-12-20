"use client";

import PageHeader from "@/app/components/PageHeader";
import NearbyBank from "@/app/components/NearbyBank";
import PageLinks from "@/app/components/PageLinks";
import { useEffect, useState } from "react";
import { ArrowLeftRight, ChevronDown, Plus, Trash2, X } from "lucide-react";
import type { ReactNode } from "react";

import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import {
  accountName,
  addAccount,
  deleteAccount,
  getAccounts,
  getBalances,
  setCurrentBalance,
  transferBetween,
  type Account,
} from "@/app/data/accounts";

const field =
  "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-base font-semibold text-[var(--foreground)] outline-none focus:border-[var(--primary)]";

const button =
  "rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40";

const SHADES = [
  "var(--primary)",
  "var(--gold)",
  "color-mix(in srgb, var(--primary) 55%, var(--card))",
  "color-mix(in srgb, var(--gold) 55%, var(--card))",
  "color-mix(in srgb, var(--primary) 30%, var(--card))",
];

/* A bottom sheet, declared once outside the page. */
function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-[1000]">
      <button type="button" aria-label="close" onClick={onClose} className="absolute inset-0 bg-black/40" />

      <div
        className="absolute bottom-0 left-0 right-0 max-h-[88dvh] overflow-y-auto rounded-t-[32px] bg-[var(--card)] p-5"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 1.5rem)" }}
      >
        <div className="mb-4 flex items-center justify-between">
          <p className="text-lg font-bold">{title}</p>
          <button type="button" aria-label="close" onClick={onClose} className="rounded-full p-2 text-[var(--muted)]">
            <X size={20} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function cleanNumber(value: string): string {
  return value.replace(/[^\d.]/g, "");
}

export default function AccountsPage() {
  const { t, language } = useLanguage();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});

  const [panel, setPanel] = useState<"none" | "add" | "move">("none");

  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📱");
  const [opening, setOpening] = useState("");

  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [amount, setAmount] = useState("");
  const [fee, setFee] = useState("");
  const [error, setError] = useState("");

  const [fixId, setFixId] = useState<string | null>(null);
  const [fixValue, setFixValue] = useState("");

  useEffect(() => {
    const refresh = () => {
      setAccounts(getAccounts());
      setBalances(getBalances());
    };

    refresh();

    const events = [
      "accountsUpdated",
      "transactionsUpdated",
      "languageUpdated",
    ];

    events.forEach((e) => window.addEventListener(e, refresh));

    return () =>
      events.forEach((e) =>
        window.removeEventListener(e, refresh)
      );
  }, []);

  const total = accounts.reduce(
    (sum, item) => sum + (balances[item.id] ?? 0),
    0
  );

  function openMove() {
    setFromId(accounts[1]?.id ?? accounts[0]?.id ?? "");
    setToId(accounts[0]?.id ?? "");
    setAmount("");
    setFee("");
    setError("");
    setPanel("move");
  }

  function saveMove() {
    const from = accounts.find((item) => item.id === fromId);
    const to = accounts.find((item) => item.id === toId);

    if (!from || !to || from.id === to.id) {
      setError(t("transferDifferent"));
      return;
    }

    if (!(Number(amount) > 0)) {
      setError(language === "bn" ? "টাকার অঙ্ক লিখুন।" : "Enter an amount.");
      return;
    }

    if (Number(amount) + (Number(fee) || 0) > (balances[from.id] ?? 0)) {
      setError(
        language === "bn"
          ? `${accountName(from, language)}-এ এত টাকা নেই (আছে ${formatCurrency(balances[from.id] ?? 0)})।`
          : `${accountName(from, language)} only has ${formatCurrency(balances[from.id] ?? 0)}.`
      );
      return;
    }

    transferBetween({
      from,
      to,
      amount: Number(amount),
      fee: Number(fee) || 0,
    });

    setPanel("none");
  }

  const positive = accounts.reduce((sum, item) => sum + Math.max(balances[item.id] ?? 0, 0), 0);
  const share = (id: string) => (positive > 0 ? Math.max(balances[id] ?? 0, 0) / positive : 0);

  const sheetTitle = panel === "add" ? t("addAccount") : t("transferMoney");

  const form = (
    <>
      {panel === "add" && (
        <div>
          <div className="grid grid-cols-[4rem_1fr] gap-3">
            <label className="text-xs text-[var(--muted)]">
              &nbsp;
              <input value={emoji} maxLength={2} onChange={(e) => setEmoji(e.target.value)} className={`${field} text-center`} />
            </label>

            <label className="text-xs text-[var(--muted)]">
              {t("accountNameLabel")}
              <input value={name} maxLength={30} placeholder={t("accountNamePlaceholder")} onChange={(e) => setName(e.target.value)} className={field} />
            </label>
          </div>

          <label className="mt-3 block text-xs text-[var(--muted)]">
            {t("currentBalanceLabel")}
            <input inputMode="decimal" value={opening} onChange={(e) => setOpening(cleanNumber(e.target.value))} className={field} />
          </label>

          <button
            type="button"
            disabled={!name.trim()}
            onClick={() => {
              addAccount({ name, emoji: emoji.trim() || "💼", openingBalance: Number(opening) || 0 });
              setPanel("none");
            }}
            className={`${button} mt-5 w-full`}
          >
            {t("saveLabel")}
          </button>
        </div>
      )}

      {panel === "move" && (
        <div>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ["transferFromLabel", fromId, setFromId],
                ["transferToLabel", toId, setToId],
              ] as const
            ).map(([label, value, setter]) => (
              <label key={label} className="text-xs text-[var(--muted)]">
                {t(label)}
                <select value={value} onChange={(e) => setter(e.target.value)} className={field}>
                  {accounts.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.emoji} {accountName(item, language)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="text-xs text-[var(--muted)]">
              {t("transferAmountLabel")}
              <input inputMode="decimal" value={amount} onChange={(e) => setAmount(cleanNumber(e.target.value))} className={field} />
            </label>

            <label className="text-xs text-[var(--muted)]">
              {t("transferFeeLabel")}
              <input inputMode="decimal" value={fee} onChange={(e) => setFee(cleanNumber(e.target.value))} className={field} />
            </label>
          </div>

          {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

          <button type="button" onClick={saveMove} className={`${button} mt-5 w-full`}>
            {t("transferMoney")}
          </button>
        </div>
      )}
    </>
  );

  return (
    <div className="space-y-4 pb-24">
      <PageHeader title={t("accountsTitle")} sub={t("accountsSubtitle")} />

      {/* total, and how it is spread across the accounts */}
      <section className="rounded-3xl bg-[var(--forest)] p-5 text-[var(--on-forest)]">
        <p className="text-sm opacity-80">{t("totalBalance")}</p>
        <p className="mt-1 text-3xl font-bold [font-variant-numeric:tabular-nums]">{formatCurrency(total)}</p>

        {positive > 0 && (
          <div className="mt-4 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
            {accounts.map((item, index) =>
              share(item.id) > 0 ? (
                <span key={item.id} style={{ width: `${share(item.id) * 100}%`, background: SHADES[index % SHADES.length] }} />
              ) : null
            )}
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={openMove}
            disabled={accounts.length < 2}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
          >
            <ArrowLeftRight size={16} />
            {t("transferMoney")}
          </button>

          <button
            type="button"
            onClick={() => {
              setName("");
              setOpening("");
              setPanel("add");
            }}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[var(--forest)]"
          >
            <Plus size={16} />
            {t("addAccount")}
          </button>
        </div>
      </section>

      {/* one list, one row per account; tap a row for its actions */}
      <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        {accounts.map((item, index) => {
          const open = fixId === item.id;
          const bal = balances[item.id] ?? 0;

          return (
            <li key={item.id}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => {
                  setFixId(open ? null : item.id);
                  setFixValue(String(bal));
                }}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--background)] text-2xl">{item.emoji}</span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{accountName(item, language)}</span>

                  <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-[var(--border)]" aria-hidden="true">
                    <span className="block h-full rounded-full" style={{ width: `${Math.round(share(item.id) * 100)}%`, background: SHADES[index % SHADES.length] }} />
                  </span>
                </span>

                <span className={`shrink-0 text-base font-bold [font-variant-numeric:tabular-nums] ${bal < 0 ? "text-red-500" : ""}`}>{formatCurrency(bal)}</span>

                <ChevronDown size={16} className={`shrink-0 text-[var(--muted)] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>

              {open && (
                <div className="flex items-center gap-2 bg-[var(--background)] px-4 py-3">
                  <input
                    inputMode="decimal"
                    autoFocus
                    value={fixValue}
                    onChange={(e) => setFixValue(e.target.value.replace(/[^\d.-]/g, ""))}
                    className={`${field} mt-0 min-w-0 flex-1`}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      if (fixValue !== "" && !isNaN(Number(fixValue))) setCurrentBalance(item.id, Number(fixValue));
                      setFixId(null);
                    }}
                    className={button}
                  >
                    {t("fixBalance")}
                  </button>

                  <button
                    type="button"
                    aria-label="delete"
                    onClick={() => {
                      if (window.confirm(t("deleteAccountConfirm"))) deleteAccount(item.id);
                    }}
                    className="rounded-full p-2.5 text-red-500"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <p className="text-xs leading-5 text-[var(--muted)]">{t("accountsHint")}</p>

      <PageLinks items={[{ href: "/net-worth", en: "Net worth", bn: "মোট সম্পদ" }]} />

      <NearbyBank />

      {panel !== "none" && (
        <Sheet title={sheetTitle} onClose={() => setPanel("none")}>
          {form}
        </Sheet>
      )}
    </div>
  );
}
