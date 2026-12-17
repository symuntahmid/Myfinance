"use client";

import PageHeader from "@/app/components/PageHeader";
import { useState } from "react";

import { useLanguage } from "@/app/context/LanguageContext";
import TransactionTable from "@/app/components/TransactionTable";
import FloatingActionButton from "@/app/components/FloatingActionButton";
import QuickAddSheet from "@/app/components/QuickAddSheet";

export default function TransactionsPage() {
  const { t } = useLanguage();

  const [quickOpen, setQuickOpen] = useState(false);

  return (
    <div className="space-y-4 pb-24">
      <PageHeader title={t("txTitle")} />

      <TransactionTable />

      <FloatingActionButton onClick={() => setQuickOpen(true)} />

      <QuickAddSheet open={quickOpen} onClose={() => setQuickOpen(false)} />
    </div>
  );
}
