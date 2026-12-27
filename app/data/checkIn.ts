import { getTransactions } from "@/app/data/transactions";
import { getLiveStreak, isDayCounted, recordActiveDay } from "@/app/data/dailyJourney";
import { todayLocal } from "@/app/utils/date";

/* The daily check-in. A day counts when you write something down,
   or when you say there was nothing to write. */

/** True while today has neither an entry nor a "nothing spent" tap. */
export function nothingWrittenToday(): boolean {
  if (isDayCounted()) {
    return false;
  }

  const today = todayLocal();

  return !getTransactions().some((entry) => String(entry.date).slice(0, 10) === today);
}

/** "Nothing spent today": counts the day and returns the streak. */
export function sayNothingSpent(): number {
  recordActiveDay();

  return getLiveStreak();
}
