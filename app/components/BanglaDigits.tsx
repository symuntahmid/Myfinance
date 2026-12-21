"use client";

import { useEffect } from "react";

import { useLanguage } from "@/app/context/LanguageContext";

/* In Bengali mode every number on screen is shown with Bangla digits
   (১ ২ ৩). In English mode they stay 1 2 3. The app writes numbers with
   English digits everywhere; this swaps them on the page as it changes,
   so every screen follows without being edited one by one. */

const BN = "০১২৩৪৫৬৭৮৯";

const toBn = (text: string) => text.replace(/\d/g, (d) => BN[Number(d)]);
const toEn = (text: string) => text.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));

const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "NOSCRIPT"]);

function swap(node: Node, convert: (text: string) => string, test: RegExp) {
  if (node.nodeType === Node.TEXT_NODE) {
    const value = node.nodeValue ?? "";

    if (test.test(value) && !SKIP.has(node.parentElement?.tagName ?? "")) {
      node.nodeValue = convert(value);
    }

    return;
  }

  if (node.nodeType !== Node.ELEMENT_NODE || SKIP.has((node as Element).tagName)) return;

  node.childNodes.forEach((child) => swap(child, convert, test));
}

export default function BanglaDigits() {
  const { language } = useLanguage();

  useEffect(() => {
    const bn = language === "bn";
    const convert = bn ? toBn : toEn;
    const test = bn ? /\d/ : /[০-৯]/;

    swap(document.body, convert, test);

    if (!bn) return;

    const observer = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === "characterData") swap(record.target, convert, test);

        record.addedNodes.forEach((added) => swap(added, convert, test));
      });
    });

    observer.observe(document.body, { childList: true, characterData: true, subtree: true });

    return () => observer.disconnect();
  }, [language]);

  return null;
}
