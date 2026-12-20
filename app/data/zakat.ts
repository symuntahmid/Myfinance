/* ==========================================
   ZAKAT

   The rule (as commonly taught in Bangladesh):
   - Zakat is 2.5% of your net zakatable wealth.
   - It is due only when that wealth is at least the nisab
     and you have held it for one lunar year.
   - Nisab is 52.5 vori of silver (612.36 g) or
     7.5 vori of gold (87.48 g).
   - Debts you must pay soon are taken off first.

   This is a guide, not a fatwa. Prices below are sample
   market prices; the person can change them.
========================================== */

export const ZAKAT_KEY = "myfinance-zakat";

export const VORI_GRAM = 11.664;
export const NISAB_SILVER_VORI = 52.5; // 612.36 g
export const NISAB_GOLD_VORI = 7.5; // 87.48 g
export const ZAKAT_RATE = 0.025;

/* Sample BAJUS market rates per vori, effective 19 Dec 2026
   (read from bajus.info). Update them to today's rate. */
export const PRICES_DATE = "2026-12-19";
export const DEFAULT_GOLD_22K = 203653;
export const DEFAULT_SILVER = 1983;

export type Basis = "silver" | "gold";

export type ZakatForm = {
  cash: string;
  bank: string;
  goldVori: string;
  goldKarat: "24" | "22" | "21" | "18";
  silverVori: string;
  business: string;
  investments: string;
  lent: string;
  other: string;
  debts: string;
  gold22Price: string;
  silverPrice: string;
  basis: Basis;
  heldYear: boolean;
};

export const EMPTY_FORM: ZakatForm = {
  cash: "",
  bank: "",
  goldVori: "",
  goldKarat: "22",
  silverVori: "",
  business: "",
  investments: "",
  lent: "",
  other: "",
  debts: "",
  gold22Price: String(DEFAULT_GOLD_22K),
  silverPrice: String(DEFAULT_SILVER),
  basis: "silver",
  heldYear: true,
};

export function num(value: string | number | undefined): number {
  const n = typeof value === "number" ? value : Number(String(value ?? "").replace(/,/g, ""));

  return Number.isFinite(n) && n > 0 ? n : 0;
}

export type ZakatResult = {
  goldValue: number;
  silverValue: number;
  assets: number;
  debts: number;
  net: number;
  nisabSilver: number;
  nisabGold: number;
  nisab: number;
  above: boolean;
  /* What 2.5% of your net wealth comes to, whether or not it is due yet. */
  amount: number;
  /* What you actually owe now (0 if below nisab or not held a year). */
  due: number;
  gapToNisab: number;
};

function round(value: number) {
  return Math.round(value);
}

export function computeZakat(form: ZakatForm): ZakatResult {
  const gold22 = num(form.gold22Price);
  const silver = num(form.silverPrice);

  // Gold is priced for 22K; other purities are scaled to it.
  const goldValue = num(form.goldVori) * (Number(form.goldKarat) / 22) * gold22;
  const silverValue = num(form.silverVori) * silver;

  const assets =
    num(form.cash) +
    num(form.bank) +
    goldValue +
    silverValue +
    num(form.business) +
    num(form.investments) +
    num(form.lent) +
    num(form.other);

  const debts = num(form.debts);
  const net = Math.max(assets - debts, 0);

  const nisabSilver = NISAB_SILVER_VORI * silver;
  // The gold nisab is 7.5 vori of pure (24K) gold.
  const nisabGold = NISAB_GOLD_VORI * gold22 * (24 / 22);
  const nisab = form.basis === "gold" ? nisabGold : nisabSilver;

  const above = nisab > 0 && net >= nisab;
  const amount = above ? net * ZAKAT_RATE : 0;

  return {
    goldValue: round(goldValue),
    silverValue: round(silverValue),
    assets: round(assets),
    debts: round(debts),
    net: round(net),
    nisabSilver: round(nisabSilver),
    nisabGold: round(nisabGold),
    nisab: round(nisab),
    above,
    amount: round(amount),
    due: form.heldYear ? round(amount) : 0,
    gapToNisab: above ? 0 : round(Math.max(nisab - net, 0)),
  };
}

/* ------------------------------------------
   Saving what the person typed (on this phone only)
------------------------------------------ */

export function loadForm(): ZakatForm {
  if (typeof window === "undefined") return EMPTY_FORM;

  try {
    const saved = JSON.parse(localStorage.getItem(ZAKAT_KEY) || "{}");

    return { ...EMPTY_FORM, ...(saved && typeof saved === "object" ? saved : {}) };
  } catch {
    return EMPTY_FORM;
  }
}

export function saveForm(form: ZakatForm) {
  try {
    localStorage.setItem(ZAKAT_KEY, JSON.stringify(form));
  } catch {
    /* storage full or blocked: the calculator still works */
  }
}
