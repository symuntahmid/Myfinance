"use client";

import { useState } from "react";
import { Delete } from "lucide-react";

/* A small keypad for the amount box: 450 + 120 + 80, then "Use".
   Multiply and divide go before add and take away, like on any calculator. */

const OPS = ["+", "−", "×", "÷"];

const TEXT = {
  en: { use: "Use", clear: "Clear", back: "Delete" },
  bn: { use: "ব্যবহার করুন", clear: "মুছুন", back: "মুছুন" },
} as const;

/** Works out "450+120×2". A trailing sign is ignored. Returns null if it cannot be worked out. */
export function evaluate(expression: string): number | null {
  const trimmed = OPS.includes(expression.slice(-1)) ? expression.slice(0, -1) : expression;

  if (!trimmed) return null;

  const parts = trimmed.split(/([+−×÷])/);
  const nums: number[] = [];
  const ops: string[] = [];

  for (let i = 0; i < parts.length; i += 1) {
    if (i % 2 === 0) {
      const value = Number(parts[i]);

      if (!Number.isFinite(value) || parts[i] === "") return null;

      nums.push(value);
    } else {
      ops.push(parts[i]);
    }
  }

  /* Multiply and divide first */
  for (let i = 0; i < ops.length; ) {
    if (ops[i] === "×" || ops[i] === "÷") {
      if (ops[i] === "÷" && nums[i + 1] === 0) return null;

      nums.splice(i, 2, ops[i] === "×" ? nums[i] * nums[i + 1] : nums[i] / nums[i + 1]);
      ops.splice(i, 1);
    } else {
      i += 1;
    }
  }

  let total = nums[0];

  ops.forEach((op, i) => {
    total = op === "+" ? total + nums[i + 1] : total - nums[i + 1];
  });

  return Math.round(total * 100) / 100;
}

export default function MiniCalc({
  initial,
  bn,
  onUse,
}: {
  initial: string;
  bn: boolean;
  onUse: (value: number) => void;
}) {
  const x = TEXT[bn ? "bn" : "en"];
  const [expr, setExpr] = useState(initial && Number(initial) > 0 ? initial : "");

  const result = evaluate(expr);
  const hasOp = OPS.some((op) => expr.includes(op));

  const press = (key: string) => {
    setExpr((current) => {
      if (OPS.includes(key)) {
        if (!current) return current;

        return OPS.includes(current.slice(-1)) ? current.slice(0, -1) + key : current + key;
      }

      if (key === ".") {
        const last = current.split(/[+−×÷]/).pop() ?? "";

        if (last.includes(".")) return current;

        return last === "" ? `${current}0.` : `${current}.`;
      }

      return current.length >= 24 ? current : current + key;
    });
  };

  const equals = () => {
    if (result !== null) setExpr(String(result));
  };

  const key =
    "flex h-11 items-center justify-center rounded-xl text-lg font-semibold active:scale-95 [font-variant-numeric:tabular-nums]";
  const plain = `${key} bg-[var(--card)] border border-[var(--border)]`;
  const sign = `${key} bg-[var(--primary)]/12 text-[var(--primary)]`;

  return (
    <div className="mt-2 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-2.5">
      <div className="mb-2 flex min-h-[2.75rem] flex-col items-end justify-center px-2">
        <span className="max-w-full truncate text-lg font-semibold [font-variant-numeric:tabular-nums]">
          {expr || "0"}
        </span>

        <span className="h-4 text-xs text-[var(--muted)] [font-variant-numeric:tabular-nums]">
          {hasOp && result !== null ? `= ${result.toLocaleString("en-US")}` : ""}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        <button type="button" onClick={() => setExpr("")} className={sign} aria-label={x.clear}>
          C
        </button>
        <button type="button" onClick={() => setExpr((c) => c.slice(0, -1))} className={sign} aria-label={x.back}>
          <Delete size={20} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => press("÷")} className={sign}>
          ÷
        </button>
        <button type="button" onClick={() => press("×")} className={sign}>
          ×
        </button>

        {["7", "8", "9"].map((d) => (
          <button key={d} type="button" onClick={() => press(d)} className={plain}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => press("−")} className={sign}>
          −
        </button>

        {["4", "5", "6"].map((d) => (
          <button key={d} type="button" onClick={() => press(d)} className={plain}>
            {d}
          </button>
        ))}
        <button type="button" onClick={() => press("+")} className={sign}>
          +
        </button>

        {["1", "2", "3"].map((d) => (
          <button key={d} type="button" onClick={() => press(d)} className={plain}>
            {d}
          </button>
        ))}
        <button type="button" onClick={equals} className={sign}>
          =
        </button>

        <button type="button" onClick={() => press("0")} className={plain}>
          0
        </button>
        <button type="button" onClick={() => press(".")} className={plain}>
          .
        </button>

        <button
          type="button"
          disabled={result === null || result <= 0}
          onClick={() => result !== null && result > 0 && onUse(result)}
          className={`${key} col-span-2 bg-[var(--primary)] text-base text-white disabled:opacity-40`}
        >
          {x.use}
        </button>
      </div>
    </div>
  );
}
