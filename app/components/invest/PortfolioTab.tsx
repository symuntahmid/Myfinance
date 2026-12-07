"use client";

import { BalanceChart, CompareBars, MixBar } from "@/app/components/invest/InvestCharts";
import { getPortfolioHistory, type PortfolioSnapshot } from "@/app/data/portfolioHistory";
import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import AddInvestmentModal from "@/app/components/AddInvestmentModal";
import EditInvestmentModal from "@/app/components/EditInvestmentModal";
import RemoveSheet from "@/app/components/invest/RemoveSheet";
import { useLanguage } from "@/app/context/LanguageContext";
import { formatCurrency } from "@/app/utils/currency";
import { TYPE_INFO } from "@/app/data/investLearn";
import {
  getInvestments,
  getPortfolioSummary,
  type Investment,
} from "@/app/data/investments";

export default function PortfolioTab() {
  const { t, language } = useLanguage();

  const [items, setItems] = useState<Investment[]>([]);
  const [summary, setSummary] = useState({ invested: 0, current: 0, profit: 0, returnPercentage: 0 });
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Investment | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Investment | null>(null);
  const [history, setHistory] = useState<PortfolioSnapshot[]>([]);
  const [move, setMove] = useState<{ pct: number; amount: number } | null>(null);
  const [, bump] = useState(0);

  useEffect(() => {
    const refresh = () => {
      setItems(getInvestments());
      setSummary(getPortfolioSummary());
      setHistory(getPortfolioHistory());
    };
    const redraw = () => bump((v) => v + 1);

    refresh();

    const openAdd = () => setAdding(true);

    window.addEventListener("openAddInvestment", openAdd);
    window.addEventListener("investmentsUpdated", refresh);
    window.addEventListener("currencyUpdated", redraw);
    window.addEventListener("languageUpdated", redraw);

    return () => {
      window.removeEventListener("openAddInvestment", openAdd);
      window.removeEventListener("investmentsUpdated", refresh);
      window.removeEventListener("currencyUpdated", redraw);
      window.removeEventListener("languageUpdated", redraw);
    };
  }, []);

  const locale = "en-US";
  const typeName = (type: Investment["type"]) =>
    TYPE_INFO[type]?.[language] ?? type;

  // Share of the portfolio by type, biggest first.
  const byType = new Map<Investment["type"], number>();

  items.forEach((item) =>
    byType.set(item.type, (byType.get(item.type) ?? 0) + (Number(item.currentValue) || 0))
  );

  const total = [...byType.values()].reduce((sum, v) => sum + v, 0);
  const mix = [...byType.entries()]
    .map(([type, value]) => ({ type, value, pct: total > 0 ? Math.round((value / total) * 100) : 0 }))
    .sort((a, b) => b.value - a.value);

  const heavy = mix[0] && mix[0].pct > 60 ? mix[0] : null;
  const gainUp = summary.profit >= 0;

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-6 text-center">
          <p className="text-lg font-bold">{t("ivNoneTitle")}</p>

          <p className="mt-1 text-sm text-[var(--muted)]">{t("ivNoneText")}</p>

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="rounded-full bg-[var(--primary)] py-3 text-sm font-bold text-white"
            >
              {t("ivAdd")}
            </button>

          </div>
        </section>
      ) : (
        <>
          <BalanceChart
            history={history}
            invested={summary.invested}
            lang={language === "bn" ? "bn" : "en"}
            onChange={setMove}
            header={
              <div className="text-center">
                <p className="text-[40px] font-bold leading-none tracking-tight [font-variant-numeric:tabular-nums]">
                  {formatCurrency(summary.current)}
                </p>

                <div className="mt-2 flex items-center justify-center gap-2">
                  <span
                    className="rounded-lg px-2.5 py-0.5 text-xs font-bold"
                    style={{
                      background: (move ? move.pct >= 0 : gainUp) ? "var(--gold)" : "var(--sun)",
                      color: "#2A1F05",
                    }}
                  >
                    {move
                      ? `${move.pct >= 0 ? "+" : "-"}${Math.abs(Math.round(move.pct * 100) / 100).toLocaleString(locale)}%`
                      : `${gainUp ? "+" : "-"}${Math.abs(Math.round(summary.returnPercentage * 10) / 10).toLocaleString(locale)}%`}
                  </span>

                  <span className="text-xs text-[var(--muted)]">
                    {t("ivGain")}:{" "}
                    <b style={{ color: gainUp ? "var(--success)" : "var(--sun)" }}>
                      {gainUp ? "+" : "-"}
                      {formatCurrency(Math.abs(summary.profit))}
                    </b>
                  </span>
                </div>
              </div>
            }
          />

          <div className="flex justify-center">
            <span className="glass rounded-full px-5 py-1.5 text-xs font-bold">{t("ivHoldings")}</span>
          </div>

          <ul className="glass space-y-2 rounded-[28px] p-2.5">
            {items.map((item) => {
              const gain = (Number(item.currentValue) || 0) - (Number(item.investedAmount) || 0);
              const pct = item.investedAmount > 0 ? (gain / item.investedAmount) * 100 : 0;
              const open = openId === item.id;

              return (
                <li key={item.id} className="glass rounded-2xl">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="flex w-full items-center gap-3 px-3 py-3 text-left"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                      {TYPE_INFO[item.type]?.emoji ?? "💼"}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{item.name}</span>
                      <span className="block truncate text-xs text-[var(--muted)]">
                        {formatCurrency(item.currentValue)}{" "}
                        <span style={{ color: gain >= 0 ? "var(--success)" : "var(--sun)" }} className="font-semibold">
                          {gain >= 0 ? "+" : "-"}
                          {Math.abs(Math.round(pct * 10) / 10).toLocaleString(locale)}%
                        </span>
                      </span>
                    </span>

                    <span className="shrink-0 text-right text-base font-bold [font-variant-numeric:tabular-nums]">
                      {gain >= 0 ? "+" : "-"}
                      {formatCurrency(Math.abs(gain))}
                    </span>
                  </button>

                  {open && (
                    <div className="flex gap-2 px-3 pb-3">
                      <button
                        type="button"
                        onClick={() => setEditing(item)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] py-2 text-sm font-semibold"
                      >
                        <Pencil size={14} />
                        {t("txEdit")}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRemoving(item);
                          setOpenId(null);
                        }}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-red-200 py-2 text-sm font-semibold text-red-600"
                      >
                        <Trash2 size={14} />
                        {t("txDelete")}
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <CompareBars items={items} lang={language === "bn" ? "bn" : "en"} />

          <MixBar mix={mix} typeName={typeName} lang={language === "bn" ? "bn" : "en"} />

          {heavy && (
            <p className="rounded-xl bg-[var(--gold-soft)] px-3 py-2 text-xs font-semibold">
              {t("ivSpread", { pct: heavy.pct.toLocaleString(locale), type: typeName(heavy.type) })}
            </p>
          )}

        </>
      )}

      {removing && <RemoveSheet investment={removing} onClose={() => setRemoving(null)} />}

      <AddInvestmentModal open={adding} onClose={() => setAdding(false)} />

      <EditInvestmentModal
        open={editing !== null}
        investment={editing}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}
