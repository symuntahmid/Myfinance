"use client";

import BudgetPlan from "@/app/components/BudgetPlan";
import GoalsMonthlyLine from "@/app/components/GoalsMonthlyLine";
import SpendingMindMap from "@/app/components/SpendingMindMap";

export default function MoneyPage() {
  return (
    <div className="space-y-5 pb-28">
      <BudgetPlan />

      <GoalsMonthlyLine />

      <SpendingMindMap />
    </div>
  );
}
