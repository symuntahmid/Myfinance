import type { Metadata } from "next";

import LegalPage from "@/app/components/LegalPage";
import { TERMS } from "@/app/data/legal";

export const metadata: Metadata = { title: "Terms of Use | MyFinance" };

export default function TermsPage() {
  return <LegalPage docs={TERMS} />;
}
