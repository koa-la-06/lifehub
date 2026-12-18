import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const records = sqliteTable("records", {
  id: text("id").primaryKey(),
  collection: text("collection").notNull(),
  title: text("title").notNull().default("Untitled"),
  payload: text("payload").notNull().default("{}"),
  recordDate: text("record_date"),
  status: text("status"),
  deletedAt: text("deleted_at"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const diaryPins = sqliteTable("diary_pin", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pinHash: text("pin_hash").notNull(),
  createdAt: text("created_at").notNull(),
});

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  notes: text("notes").notNull().default(""),
  date: text("date"),
  startAt: text("start_at"),
  endAt: text("end_at"),
  allDay: integer("all_day", { mode: "boolean" }).notNull().default(false),
  status: text("status").notNull().default("To do"),
  priority: text("priority").notNull().default("Normal"),
  category: text("category").notNull().default("Personal"),
  estimate: integer("estimate"),
  recurrence: text("recurrence").notNull().default("Never"),
  goal: text("goal"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [index("tasks_date_idx").on(table.date), index("tasks_status_idx").on(table.status)]);

export const dayNotes = sqliteTable("day_notes", {
  date: text("date").primaryKey(),
  notes: text("notes").notNull().default(""),
  forTomorrow: text("for_tomorrow").notNull().default(""),
  priorities: text("priorities").notNull().default("[]"),
  updatedAt: text("updated_at").notNull(),
});

export const monthNotes = sqliteTable("month_notes", {
  year: integer("year").notNull(),
  month: integer("month").notNull(),
  notes: text("notes").notNull().default(""),
  updatedAt: text("updated_at").notNull(),
}, (table) => [primaryKey({ columns: [table.year, table.month], name: "month_notes_pk" })]);

export const importantDates = sqliteTable("important_dates", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  kind: text("kind").notNull().default("Other"),
  date: text("date").notNull(),
  repeatsYearly: integer("repeats_yearly", { mode: "boolean" }).notNull().default(false),
  yearKnown: integer("year_known"),
  remindOffsets: text("remind_offsets").notNull().default("[1,0]"),
  remindTime: text("remind_time").notNull().default("09:00"),
  notes: text("notes").notNull().default(""),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [index("important_dates_date_idx").on(table.date)]);

export const reminderLog = sqliteTable("reminder_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  importantDateId: text("important_date_id").notNull(),
  occurrenceDate: text("occurrence_date").notNull(),
  offsetDays: integer("offset_days").notNull(),
  firedAt: text("fired_at").notNull(),
}, (table) => [uniqueIndex("reminder_log_occurrence_unique").on(table.importantDateId, table.occurrenceDate, table.offsetDays)]);
