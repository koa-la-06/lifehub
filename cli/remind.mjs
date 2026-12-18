#!/usr/bin/env node
import Database from "better-sqlite3";
import notifier from "node-notifier";
import { homedir } from "node:os";
import { join } from "node:path";

const dataDir = process.env.LIFE_DATA_DIR || join(homedir(), "life-hub", "data");
const dbPath = process.env.LIFE_DB_PATH || join(dataDir, "life.db");
const db = new Database(dbPath, { timeout: 5000, readonly: false });
db.pragma("journal_mode = WAL");
db.pragma("busy_timeout = 5000");

const pad = (value) => String(value).padStart(2, "0");
const isoToday = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
function occurrenceDate(date, repeatsYearly, now) {
  if (!repeatsYearly) return date;
  const [, month, day] = date.split("-").map(Number);
  for (let year = now.getFullYear(); year <= now.getFullYear() + 1; year += 1) {
    const dayOfMonth = month === 2 && day === 29 && new Date(year, 1, 29).getMonth() !== 1 ? 28 : day;
    const candidate = new Date(year, month - 1, dayOfMonth);
    if (candidate >= new Date(now.getFullYear(), now.getMonth(), now.getDate())) return `${year}-${pad(month)}-${pad(dayOfMonth)}`;
  }
  return date;
}
function plusDays(date, amount) {
  const value = new Date(`${date}T12:00:00`);
  value.setDate(value.getDate() + amount);
  return isoToday(value);
}
function send(message) {
  return new Promise((resolve) => notifier.notify({ title: "Planner", message, wait: false }, () => resolve()));
}

export async function runReminders(now = new Date()) {
  const today = isoToday(now);
  const currentTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const rows = db.prepare("SELECT id, title, date, repeats_yearly, remind_offsets, remind_time FROM important_dates").all();
  const claim = db.prepare("INSERT INTO reminder_log (important_date_id, occurrence_date, offset_days, fired_at) VALUES (?, ?, ?, ?) ON CONFLICT(important_date_id, occurrence_date, offset_days) DO NOTHING");
  let count = 0;
  for (const row of rows) {
    const occurrence = occurrenceDate(row.date, Boolean(row.repeats_yearly), now);
    const offsets = JSON.parse(row.remind_offsets || "[1,0]");
    for (const offset of offsets) {
      const target = plusDays(occurrence, -Number(offset));
      if (today < target || today > occurrence || (today === target && currentTime < row.remind_time)) continue;
      const inserted = claim.run(row.id, occurrence, Number(offset), now.toISOString());
      if (!inserted.changes) continue;
      const message = occurrence === today ? `Today: ${row.title}` : Number(offset) === 1 ? `Tomorrow: ${row.title}` : `In ${Number(offset)} days: ${row.title}`;
      await send(message);
      console.log(message);
      count += 1;
    }
  }
  return count;
}

try {
  const total = await runReminders();
  console.log(total ? `Sent ${total} reminder(s).` : "No reminders are due.");
} catch (error) {
  console.error(`Reminder check failed: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
} finally {
  db.close();
}
