"use client";

import { useEffect, useState } from "react";

import { activeCover } from "@/app/data/covers";

/* The owner's cover picture behind a green header. The header must be
   "relative isolate overflow-hidden". With no cover set, it renders nothing. */

export default function CoverImage() {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSrc(activeCover()), 0);

    return () => clearTimeout(timer);
  }, []);

  if (!src) return null;

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        onError={() => setSrc(null)}
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />

      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#04140F]/45 via-[#04140F]/35 to-[#04140F]/80" />
    </>
  );
}
