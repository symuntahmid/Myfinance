"use client";

import { useEffect, useState } from "react";

import { activeBanner } from "@/app/data/covers";

/* The owner's picture on the Budget page. Users cannot change it.
   It is set in app/data/covers.ts. With no picture set, it shows nothing. */

export default function BudgetBanner() {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSrc(activeBanner()), 0);

    return () => clearTimeout(timer);
  }, []);

  if (!src) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      onError={() => setSrc(null)}
      className="w-full rounded-2xl border border-[var(--border)] object-cover"
    />
  );
}
