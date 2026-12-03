"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { useLanguage } from "@/app/context/LanguageContext";
import { APP_NAME, POLICY_UPDATED } from "@/app/data/appInfo";
import type { LegalDoc } from "@/app/data/legal";

export default function LegalPage({
  docs,
}: {
  docs: { en: LegalDoc; bn: LegalDoc };
}) {
  const { language, setLanguage } = useLanguage();
  const lang = language === "bn" ? "bn" : "en";
  const doc = docs[lang];

  return (
    <main className="mx-auto min-h-screen max-w-2xl bg-[var(--background)] px-5 py-6 text-[var(--foreground)]">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/settings"
          className="flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {APP_NAME}
        </Link>

        <div className="flex overflow-hidden rounded-full border border-[var(--border)] text-xs font-bold">
          {(["en", "bn"] as const).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => setLanguage(code)}
              className={`px-3 py-1.5 ${
                lang === code
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--muted)]"
              }`}
            >
              {code === "en" ? "English" : "বাংলা"}
            </button>
          ))}
        </div>
      </div>

      <h1 className="mt-6 text-2xl font-bold">{doc.title}</h1>

      <p className="mt-1 text-xs text-[var(--muted)]">
        {lang === "bn" ? "সর্বশেষ হালনাগাদ: " : "Last updated: "}
        {POLICY_UPDATED[lang]}
      </p>

      <p className="mt-4 text-sm leading-relaxed">{doc.intro}</p>

      <div className="mt-6 space-y-5 pb-16">
        {doc.sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-base font-bold">{section.title}</h2>

            <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
              {section.body}
            </p>
          </section>
        ))}
      </div>
    </main>
  );
}
