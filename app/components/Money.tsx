"use client";

import { useCountUp } from "@/app/components/useCountUp";
import { formatCurrency } from "@/app/utils/currency";

/* An amount that glides to its value. Use it for big numbers, not for lists. */
export default function Money({ value }: { value: number }) {
  return <>{formatCurrency(useCountUp(value))}</>;
}
