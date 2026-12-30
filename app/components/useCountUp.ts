"use client";

import { useEffect, useRef, useState } from "react";

/* A number that glides to its new value (about half a second) instead of jumping.
   Phones set to reduce motion get the value straight away. */
export function useCountUp(value: number, ms = 600): number {
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const origin = from.current;
    let frame = 0;

    const tick = (now: number) => {
      const p = reduce ? 1 : Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = origin + (value - origin) * eased;

      from.current = next;
      setShown(next);

      if (p < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [value, ms]);

  return Math.round(shown);
}
