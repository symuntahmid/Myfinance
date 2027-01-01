"use client";

import PageHeader from "@/app/components/PageHeader";
import { useLanguage } from "@/app/context/LanguageContext";
import TransactionTable from "@/app/components/TransactionTable";

export default function TransactionsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-4 pb-24">
      <PageHeader title={t("txTitle")} />

      <TransactionTable />
    </div>
  );
}
