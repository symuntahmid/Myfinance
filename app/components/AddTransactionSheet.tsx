"use client";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import {
  X,
  Wallet,
  Receipt,
  TrendingUp,
} from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;

  onIncome: () => void;
  onExpense: () => void;
  onInvestment: () => void;
}

export default function AddTransactionSheet({
  open,
  onClose,
  onIncome,
  onExpense,
  onInvestment,
}: Props) {

    const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

if (!mounted) return null;
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  return (
    <>
      {/* Backdrop */}

      <div
        onClick={onClose}
        className={`fixed inset-0 z-[990] bg-black/30 backdrop-blur-sm transition-all duration-300
        ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Bottom Sheet */}

      <div
        className={`fixed bottom-0 left-0 right-0 z-[1000]
        rounded-t-[34px]
        bg-white
        shadow-[0_-30px_80px_rgba(0,0,0,.18)]
        transition-all duration-300 ease-out
        ${
          open
            ? "translate-y-0"
            : "translate-y-full"
        }`}
      >
        {/* Handle */}

        <div className="flex justify-center pt-3">
          <div className="h-1.5 w-14 rounded-full bg-slate-300" />
        </div>

        {/* Header */}

        <div className="flex items-center justify-between px-6 pt-6">

          <div>

            <h2 className="text-2xl font-bold">
              Add Transaction
            </h2>

            <p className="mt-1 text-slate-500">
              Choose what you'd like to add
            </p>

          </div>

          <button
            onClick={onClose}
            className="rounded-full p-2 hover:bg-slate-100"
          >
            <X size={22} />
          </button>

        </div>

        {/* Actions */}

        <div className="mt-8 space-y-4 px-6">

          <button
            onClick={onIncome}
            className="flex w-full items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 transition hover:scale-[1.02] hover:shadow-xl"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-500 text-white">
              <Wallet size={26} />
            </div>

            <div className="text-left">

              <h3 className="font-bold text-lg">
                Add Income
              </h3>

              <p className="text-sm text-slate-500">
                Salary, freelance, business...
              </p>

            </div>

          </button>

          <button
            onClick={onExpense}
            className="flex w-full items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 transition hover:scale-[1.02] hover:shadow-xl"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500 text-white">
              <Receipt size={26} />
            </div>

            <div className="text-left">

              <h3 className="font-bold text-lg">
                Add Expense
              </h3>

              <p className="text-sm text-slate-500">
                Shopping, food, bills...
              </p>

            </div>

          </button>

          <button
            onClick={onInvestment}
            className="flex w-full items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 transition hover:scale-[1.02] hover:shadow-xl"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500 text-white">
              <TrendingUp size={26} />
            </div>

            <div className="text-left">

              <h3 className="font-bold text-lg">
                Add Investment
              </h3>

              <p className="text-sm text-slate-500">
                Stocks, crypto, ETFs...
              </p>

            </div>

          </button>

        </div>

        {/* Cancel */}

        <div className="p-6">

          <button
            onClick={onClose}
            className="w-full rounded-2xl bg-slate-100 py-4 font-semibold transition hover:bg-slate-200"
          >
            Cancel
          </button>

        </div>

      </div>
    </>
  );
}