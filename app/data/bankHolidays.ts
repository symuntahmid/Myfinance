/* Bangladesh bank holidays.
   Source: Bangladesh Bank circulars (2026 list on bb.org.bd; 2027 circular of
   29 Nov 2026). Banks are also closed every Friday and Saturday.
   Dates marked `moon` can move by a day with the moon sighting. */

export type BankHoliday = {
  date: string; // first day, YYYY-MM-DD
  end?: string; // last day, when it is a run of days
  en: string;
  bn: string;
  moon?: boolean;
  hillOnly?: boolean; // only the three hill districts
};

export const HOLIDAY_YEARS = [2026, 2027] as const;
export const HOLIDAYS_CHECKED = "2026-12-10";

const H: Record<number, BankHoliday[]> = {
  2026: [
    { date: "2026-02-04", en: "Shab-e-Barat", bn: "শবে বরাত", moon: true },
    { date: "2026-02-21", en: "Shaheed Day and International Mother Language Day", bn: "শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস" },
    { date: "2026-03-17", en: "Shab-e-Qadr", bn: "শবে কদর", moon: true },
    { date: "2026-03-19", end: "2026-03-23", en: "Eid-ul-Fitr and Jumu'atul Wida", bn: "ঈদুল ফিতর ও জুমাতুল বিদা", moon: true },
    { date: "2026-03-26", en: "Independence and National Day", bn: "স্বাধীনতা ও জাতীয় দিবস" },
    { date: "2026-04-13", en: "Chaitra Sankranti", bn: "চৈত্র সংক্রান্তি", hillOnly: true },
    { date: "2026-04-14", en: "Pahela Baishakh", bn: "পহেলা বৈশাখ" },
    { date: "2026-05-01", en: "May Day and Buddha Purnima", bn: "মে দিবস ও বুদ্ধ পূর্ণিমা", moon: true },
    { date: "2026-05-26", end: "2026-05-31", en: "Eid-ul-Azha", bn: "ঈদুল আযহা", moon: true },
    { date: "2026-06-26", en: "Ashura", bn: "আশুরা", moon: true },
    { date: "2026-07-01", en: "Annual bank holiday", bn: "ব্যাংকের বার্ষিক ছুটি" },
    { date: "2026-08-05", en: "July Mass Uprising Day", bn: "জুলাই গণ-অভ্যুত্থান দিবস" },
    { date: "2026-08-26", en: "Eid-e-Milad-un-Nabi", bn: "ঈদে মিলাদুন্নবী (সা.)", moon: true },
    { date: "2026-09-04", en: "Janmashtami", bn: "জন্মাষ্টমী" },
    { date: "2026-10-20", end: "2026-10-21", en: "Durga Puja", bn: "দুর্গাপূজা" },
    { date: "2026-12-16", en: "Victory Day", bn: "বিজয় দিবস" },
    { date: "2026-12-25", en: "Christmas Day", bn: "বড়দিন" },
    { date: "2026-12-31", en: "Annual bank holiday", bn: "ব্যাংকের বার্ষিক ছুটি" },
  ],
  2027: [
    { date: "2027-01-24", en: "Shab-e-Barat", bn: "শবে বরাত", moon: true },
    { date: "2027-02-21", en: "Shaheed Day and International Mother Language Day", bn: "শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস" },
    { date: "2027-03-05", en: "Jumu'atul Wida", bn: "জুমাতুল বিদা", moon: true },
    { date: "2027-03-07", en: "Shab-e-Qadr", bn: "শবে কদর", moon: true },
    { date: "2027-03-08", end: "2027-03-12", en: "Eid-ul-Fitr", bn: "ঈদুল ফিতর", moon: true },
    { date: "2027-03-26", en: "Independence and National Day", bn: "স্বাধীনতা ও জাতীয় দিবস" },
    { date: "2027-04-13", en: "Chaitra Sankranti", bn: "চৈত্র সংক্রান্তি", hillOnly: true },
    { date: "2027-04-14", en: "Pahela Baishakh", bn: "পহেলা বৈশাখ" },
    { date: "2027-05-01", en: "May Day", bn: "মে দিবস" },
    { date: "2027-05-15", end: "2027-05-20", en: "Eid-ul-Azha and Buddha Purnima", bn: "ঈদুল আযহা ও বুদ্ধ পূর্ণিমা", moon: true },
    { date: "2027-06-16", en: "Ashura", bn: "আশুরা", moon: true },
    { date: "2027-07-01", en: "Annual bank holiday", bn: "ব্যাংকের বার্ষিক ছুটি" },
    { date: "2027-08-05", en: "July Mass Uprising Day", bn: "জুলাই গণ-অভ্যুত্থান দিবস" },
    { date: "2027-08-15", en: "Eid-e-Milad-un-Nabi", bn: "ঈদে মিলাদুন্নবী (সা.)", moon: true },
    { date: "2027-08-25", en: "Janmashtami", bn: "জন্মাষ্টমী" },
    { date: "2027-10-09", end: "2027-10-10", en: "Durga Puja", bn: "দুর্গাপূজা" },
    { date: "2027-11-07", en: "National Revolution and Solidarity Day", bn: "জাতীয় বিপ্লব ও সংহতি দিবস" },
    { date: "2027-12-16", en: "Victory Day", bn: "বিজয় দিবস" },
    { date: "2027-12-25", en: "Christmas Day", bn: "বড়দিন" },
    { date: "2027-12-31", en: "Annual bank holiday", bn: "ব্যাংকের বার্ষিক ছুটি" },
  ],
};

export function isoOf(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export const parseIso = (iso: string) => new Date(`${iso}T00:00:00`);

export function holidaysOf(year: number): BankHoliday[] {
  return H[year] ?? [];
}

/* every closed day of the year -> its holiday */
export function holidayDays(year: number): Map<string, BankHoliday> {
  const map = new Map<string, BankHoliday>();

  holidaysOf(year).forEach((h) => {
    const last = parseIso(h.end ?? h.date);

    for (let d = parseIso(h.date); d <= last; d.setDate(d.getDate() + 1)) {
      map.set(isoOf(d), h);
    }
  });

  return map;
}

/* Friday and Saturday: banks are closed every week. */
export const isWeekly = (iso: string) => [5, 6].includes(parseIso(iso).getDay());

export type Closed = { weekly: boolean; holiday: BankHoliday | null } | null;

export function bankClosed(iso: string): Closed {
  const holiday = holidayDays(parseIso(iso).getFullYear()).get(iso) ?? null;
  const weekly = isWeekly(iso);

  // Chaitra Sankranti only closes banks in the hill districts, so it is not a general closure.
  if (holiday?.hillOnly && !weekly) return null;

  return weekly || holiday ? { weekly, holiday } : null;
}

/* The last day banks are open on or before the date. */
export function lastOpenDay(iso: string): string {
  const d = parseIso(iso);

  for (let i = 0; i < 20 && bankClosed(isoOf(d)); i += 1) d.setDate(d.getDate() - 1);

  return isoOf(d);
}

/* Upcoming official holidays (not Fri/Sat), starting from a date. */
export function upcoming(fromIso: string, limit = 6): BankHoliday[] {
  return HOLIDAY_YEARS.flatMap((y) => holidaysOf(y))
    .filter((h) => (h.end ?? h.date) >= fromIso)
    .slice(0, limit);
}
