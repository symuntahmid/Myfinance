/* The debt types offered when adding a debt. If the person kept the
   suggested name, it is shown in whichever language the app is in now. */

const EN = ["Bank loan", "Friend or family", "Shop (baki)", "Mobile or EMI", "Credit card", "Other"];
const BN = ["ব্যাংক ঋণ", "বন্ধু বা পরিবার", "দোকানের বাকি", "মোবাইল বা কিস্তি", "ক্রেডিট কার্ড", "অন্য"];

export function debtName(name: string, lang: "en" | "bn"): string {
  const list = lang === "bn" ? BN : EN;
  const at = EN.indexOf(name) >= 0 ? EN.indexOf(name) : BN.indexOf(name);

  return at >= 0 ? list[at] : name;
}
