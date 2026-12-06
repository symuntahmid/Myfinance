"use client";

import { useState } from "react";

import BudgetPlan from "@/app/components/BudgetPlan";
import GoalsMonthlyLine from "@/app/components/GoalsMonthlyLine";
import SpendingMindMap from "@/app/components/SpendingMindMap";
import QuickAddSheet from "@/app/components/QuickAddSheet";

export default function MoneyPage() {
  const [quickOpen, setQuickOpen] = useState(false);

  return (
    <div className="space-y-5 pb-28">
      <BudgetPlan onAddExpense={() => setQuickOpen(true)} />

      <GoalsMonthlyLine />

      <SpendingMindMap />

      <QuickAddSheet open={quickOpen} onClose={() => setQuickOpen(false)} />
    </div>
  );
}
