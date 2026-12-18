import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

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
