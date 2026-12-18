import "server-only";
import notifier from "node-notifier";
import { and, eq, lte } from "drizzle-orm";
import { db, sqlDb } from "@/db";
import { importantDates, reminderLog } from "@/db/schema";

function nextOccurrence(date: string, repeatsYearly: boolean, now: Date) {
  if (!repeatsYearly) return date;
  const [, month, day] = date.split("-").map(Number);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let year = today.getFullYear(); year <= today.getFullYear() + 1; year += 1) {
    const occurrenceDay = month === 2 && day === 29 && new Date(year, 1, 29).getMonth() !== 1 ? 28 : day;
    const candidate = new Date(year, month - 1, occurrenceDay);
    if (candidate >= today) return `${year}-${String(month).padStart(2, "0")}-${String(occurrenceDay).padStart(2, "0")}`;
  }
  return date;
}

function addDays(date: string, amount: number) {
  const result = new Date(`${date}T12:00:00`);
  result.setDate(result.getDate() + amount);
  return `${result.getFullYear()}-${String(result.getMonth() + 1).padStart(2, "0")}-${String(result.getDate()).padStart(2, "0")}`;
}

function notifyDesktop(message: string) {
  return new Promise<void>((resolve) => notifier.notify({ title: "Planner", message, wait: false }, () => resolve()));
}

export async function checkDueReminders(now = new Date()) {
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const rows = await db.select().from(importantDates).where(lte(importantDates.date, `${now.getFullYear() + 1}-12-31`));
  let fired = 0;
  for (const row of rows) {
    const occurrence = nextOccurrence(row.date, row.repeatsYearly, now);
    if (occurrence < today) continue;
    const offsets = JSON.parse(row.remindOffsets) as number[];
    for (const offset of offsets) {
      const dueDate = addDays(occurrence, -offset);
      if (today < dueDate || today > occurrence || (today === dueDate && time < row.remindTime)) continue;
      const claim = sqlDb.prepare("INSERT INTO reminder_log (important_date_id, occurrence_date, offset_days, fired_at) VALUES (?, ?, ?, ?) ON CONFLICT(important_date_id, occurrence_date, offset_days) DO NOTHING").run(row.id, occurrence, offset, now.toISOString());
      if (!claim.changes) continue;
      const reminderLabel = offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : `In ${offset} days`;
      await notifyDesktop(`${reminderLabel}: ${row.title}`);
      fired += 1;
    }
  }
  return fired;
}

const globalForReminder = globalThis as typeof globalThis & { plannerReminderTimer?: ReturnType<typeof setInterval> };
export function startReminderScheduler() {
  if (globalForReminder.plannerReminderTimer) return;
  void checkDueReminders().catch((error: unknown) => console.error("Planner reminder check failed", error));
  globalForReminder.plannerReminderTimer = setInterval(() => {
    void checkDueReminders().catch((error: unknown) => console.error("Planner reminder check failed", error));
  }, 15 * 60 * 1000);
  globalForReminder.plannerReminderTimer.unref?.();
}
