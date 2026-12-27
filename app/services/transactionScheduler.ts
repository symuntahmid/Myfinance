import { getTransactions } from "@/app/data/transactions";
import { accountName, getAccounts, normalizeSource } from "@/app/data/accounts";
import { runRecurring } from "@/app/data/recurring";

import { isNotificationRead, sendBrowserNotification } from "@/app/services/browserNotification";
import { getCustomReminders, getDueReminders } from "@/app/data/customReminders";
import { getSettings } from "@/app/data/settings";
import { todayLocal } from "@/app/utils/date";
import { formatCurrency } from "@/app/utils/currency";
import { categoryLabel } from "@/app/data/categoryLabel";
import { nothingWrittenToday } from "@/app/data/checkIn";

const TYPE_BN: Record<string, string> = {
  Income: "আয়",
  Expense: "খরচ",
  Investment: "বিনিয়োগ",
  Transfer: "ট্রান্সফার",
};

/* -------------------------------- */
/* Helpers                          */
/* -------------------------------- */

/* Recurring entries are made from the rules in app/data/recurring.ts */
export function runTransactionScheduler() {
  runRecurring();

  return getTransactions();
}

/* -------------------------------- */
/* Reminder Types                   */
/* -------------------------------- */

export type ReminderNotification = {
  id: string;
  title: string;
  message: string;
  date: string;
};

/* -------------------------------- */
/* Reminder Generator               */
/* -------------------------------- */

export function getReminderNotifications() {
  const lang = getSettings().language === "bn" ? "bn" : "en";
  const transactions = getTransactions();

  const notifications: ReminderNotification[] = [];

  const today = new Date();

  transactions.forEach((transaction) => {
    if (!transaction.reminder) return;

    const dueDate = new Date(transaction.date);

    let reminderDate = new Date(dueDate);

    switch (transaction.reminderType) {
      case "1day":
        reminderDate.setDate(reminderDate.getDate() - 1);
        break;

      case "3days":
        reminderDate.setDate(reminderDate.getDate() - 3);
        break;

      case "1week":
        reminderDate.setDate(reminderDate.getDate() - 7);
        break;

      case "custom":
        if (transaction.reminderDate) {
          reminderDate = new Date(
            transaction.reminderDate
          );
        }
        break;

      case "due":
      default:
        break;
    }

    if (
      reminderDate.toDateString() ===
      today.toDateString()
    ) {
      const account = getAccounts().find((a) => a.source === normalizeSource(transaction.source));

      const title =
        (account ? accountName(account, lang) : transaction.source) ||
        transaction.category ||
        transaction.type;

      const what = transaction.category
        ? categoryLabel(transaction.category, lang)
        : lang === "bn"
          ? TYPE_BN[transaction.type] ?? transaction.type
          : transaction.type;

      const message = transaction.note || `${what} • ${formatCurrency(transaction.amount)}`;

      notifications.push({
        id: String(transaction.id),
        title,
        message,
        date: transaction.date,
      });

      sendBrowserNotification(
        `${transaction.id}-${transaction.date}`,
        title,
        message
      );
    }
  });

  /* Reminders the person made (tax, a DPS deposit, a family event...) */
  const bn = getSettings().language === "bn";

  getDueReminders(getCustomReminders(), todayLocal(today), 3).forEach((r) => {
    const message =
      r.daysLeft === 0
        ? bn
          ? "আজ"
          : "Today"
        : bn
          ? `আর ${r.daysLeft} দিন`
          : r.daysLeft === 1
            ? "Tomorrow"
            : `In ${r.daysLeft} days`;

    notifications.push({
      id: `custom-${r.id}`,
      title: r.title,
      message,
      date: todayLocal(today),
    });

    sendBrowserNotification(`custom-${r.id}-${todayLocal(today)}`, r.title, message);
  });

  /* The evening check-in: only after the time you chose, only while today is empty. */
  const settings = getSettings();
  const now = new Date();
  const clock = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  if (settings.eveningCheckIn && clock >= (settings.eveningTime || "21:00") && nothingWrittenToday()) {
    const title = bn ? "আজ কিছু লিখেছেন?" : "Anything to write today?";
    const message = bn ? "একটা খরচ লিখুন। কিছু না হয়ে থাকলে সেটাও জানান।" : "Add one entry, or say nothing was spent.";
    const id = `checkin-${todayLocal(now)}`;

    notifications.push({ id, title, message, date: todayLocal(now) });

    sendBrowserNotification(id, title, message);
  }

  return notifications.filter((n) => !isNotificationRead(n.id));
}
