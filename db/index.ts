import "server-only";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import * as schema from "./schema";

const dataDir = process.env.LIFE_DATA_DIR || join(process.env.HOME || process.cwd(), "life-hub", "data");
const dbPath = process.env.LIFE_DB_PATH || join(dataDir, "life.db");
mkdirSync(dirname(dbPath), { recursive: true });
mkdirSync(process.env.LIFE_AUDIO_DIR || join(dataDir, "audio"), { recursive: true });

const globalForDb = globalThis as unknown as { sqlite?: Database.Database };
const sqlite = globalForDb.sqlite ?? new Database(dbPath);
if (process.env.NODE_ENV !== "production") globalForDb.sqlite = sqlite;
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");
export const db = drizzle(sqlite, { schema });
const migrationFolder = join(process.cwd(), "db", "migrations");
const hasExistingRecords = Boolean(sqlite.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'records'").get());
if (hasExistingRecords) {
  const journal = JSON.parse(readFileSync(join(migrationFolder, "meta", "_journal.json"), "utf8")) as { entries: Array<{ tag: string; when: number }> };
  sqlite.exec("CREATE TABLE IF NOT EXISTS __drizzle_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, hash TEXT NOT NULL, created_at NUMERIC)");
  const hasMigrationHistory = Boolean(sqlite.prepare("SELECT id FROM __drizzle_migrations LIMIT 1").get());
  if (!hasMigrationHistory && journal.entries[0]) {
    const first = journal.entries[0];
    const sql = readFileSync(join(migrationFolder, `${first.tag}.sql`), "utf8");
    sqlite.prepare("INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)").run(createHash("sha256").update(sql).digest("hex"), first.when);
  }
}
migrate(db, { migrationsFolder: migrationFolder });
sqlite.exec("CREATE INDEX IF NOT EXISTS records_collection_date_idx ON records(collection, record_date); CREATE INDEX IF NOT EXISTS records_collection_status_idx ON records(collection, status);");
export const sqlDb = sqlite;
export const storagePaths = { dataDir, dbPath, audioDir: process.env.LIFE_AUDIO_DIR || join(dataDir, "audio") };
