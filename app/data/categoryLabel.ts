import { quickExpenseCategories } from "@/app/data/quickAdd";

/* Names the app makes itself, which are stored in English. */
const SYSTEM: Record<string, { en: string; bn: string }> = {
  "Debt payment": { en: "Debt payment", bn: "ঋণ পরিশোধ" },
  Gift: { en: "Gifts", bn: "উপহার" },
  Salary: { en: "Salary", bn: "বেতন" },
  Freelance: { en: "Freelance", bn: "ফ্রিল্যান্স" },
  Business: { en: "Business", bn: "ব্যবসা" },
  Investment: { en: "Investment", bn: "বিনিয়োগ" },
  Savings: { en: "Savings", bn: "সঞ্চয়" },
  Insurance: { en: "Insurance", bn: "বীমা" },
  Shopping: { en: "Shopping", bn: "কেনাকাটা" },
  Travel: { en: "Travel", bn: "ভ্রমণ" },
  Subscriptions: { en: "Subscriptions", bn: "সাবস্ক্রিপশন" },
  Zakat: { en: "Zakat", bn: "যাকাত" },
  Freelancing: { en: "Freelancing", bn: "ফ্রিল্যান্সিং" },
  "Pocket Money": { en: "Pocket money", bn: "হাতখরচ" },
  Bonus: { en: "Bonus", bn: "বোনাস" },
  Interest: { en: "Interest", bn: "সুদ" },
  Refund: { en: "Refund", bn: "ফেরত" },
  "Rental Income": { en: "Rental income", bn: "ভাড়া থেকে আয়" },
  Dividend: { en: "Dividend", bn: "লভ্যাংশ" },
  Bank: { en: "Bank", bn: "ব্যাংক" },
  Stocks: { en: "Stocks", bn: "শেয়ার" },
  Bonds: { en: "Bonds", bn: "বন্ড" },
  Crypto: { en: "Crypto", bn: "ক্রিপ্টো" },
  ETF: { en: "ETF", bn: "ইটিএফ" },
  Gold: { en: "Gold", bn: "সোনা" },
  "Mutual Fund": { en: "Mutual fund", bn: "মিউচুয়াল ফান্ড" },
  "Real Estate": { en: "Real estate", bn: "জমি ও বাড়ি" },
};

/* A readable name for a stored category, in the person's language. */
export function categoryLabel(category: string, lang: "en" | "bn"): string {
  const found = quickExpenseCategories.find((item) => item.value === category);

  if (found) return found[lang];

  const plain = category.replace(/^[^\p{L}\p{N}]+/u, "");

  return SYSTEM[plain]?.[lang] ?? plain;
}
