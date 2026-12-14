import { getTransactions } from "@/app/data/transactions";
import { runRecurring } from "@/app/data/recurring";

import { isNotificationRead, sendBrowserNotification } from "@/app/services/browserNotification";
import { getCustomReminders, getDueReminders } from "@/app/data/customReminders";
import { getSettings } from "@/app/data/settings";
import { todayLocal } from "@/app/utils/date";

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
      const title =
        transaction.source ||
        transaction.category ||
        transaction.type;

      const message =
        transaction.note ||
        `${transaction.category ?? transaction.type} • $${transaction.amount.toLocaleString()}`;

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

  return notifications.filter((n) => !isNotificationRead(n.id));
}
