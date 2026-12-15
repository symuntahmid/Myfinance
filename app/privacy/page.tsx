import type { Metadata } from "next";

import LegalPage from "@/app/components/LegalPage";
import { PRIVACY } from "@/app/data/legal";

export const metadata: Metadata = { title: "Privacy Policy | ShohozMoney" };

export default function PrivacyPage() {
  return <LegalPage docs={PRIVACY} />;
}
