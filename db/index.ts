import "server-only";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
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
sqlite.pragma("busy_timeout = 5000");
sqlite.pragma("foreign_keys = ON");
export const db = drizzle(sqlite, { schema });
const migrationFolder = join(process.cwd(), "db", "migrations");
const journal = JSON.parse(readFileSync(join(migrationFolder, "meta", "_journal.json"), "utf8")) as { entries: Array<{ tag: string; when: number }> };
sqlite.exec("CREATE TABLE IF NOT EXISTS __drizzle_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, hash TEXT NOT NULL, created_at NUMERIC)");

// Next.js may evaluate route modules in several worker processes at once. Hold
// SQLite's write lock before reading migration history so only one worker can
// decide which migrations to apply; Drizzle's default migrator reads history
// before opening its transaction, which can race during production builds.
sqlite.exec("BEGIN IMMEDIATE");
try {
  const hasExistingRecords = Boolean(sqlite.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'records'").get());
  const hasMigrationHistory = Boolean(sqlite.prepare("SELECT id FROM __drizzle_migrations LIMIT 1").get());
  if (hasExistingRecords && !hasMigrationHistory && journal.entries[0]) {
    const first = journal.entries[0];
    const firstSql = readFileSync(join(migrationFolder, `${first.tag}.sql`), "utf8");
    sqlite.prepare("INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)").run(createHash("sha256").update(firstSql).digest("hex"), first.when);
  }

  const latest = sqlite.prepare("SELECT created_at FROM __drizzle_migrations ORDER BY created_at DESC LIMIT 1").get() as { created_at: number } | undefined;
  for (const entry of journal.entries) {
    if (latest && latest.created_at >= entry.when) continue;
    const migrationSql = readFileSync(join(migrationFolder, `${entry.tag}.sql`), "utf8");
    for (const statement of migrationSql.split("--> statement-breakpoint")) {
      if (statement.trim()) sqlite.exec(statement);
    }
    sqlite.prepare("INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)").run(createHash("sha256").update(migrationSql).digest("hex"), entry.when);
  }
  sqlite.exec("COMMIT");
} catch (error) {
  sqlite.exec("ROLLBACK");
  throw error;
}
sqlite.exec("CREATE INDEX IF NOT EXISTS records_collection_date_idx ON records(collection, record_date); CREATE INDEX IF NOT EXISTS records_collection_status_idx ON records(collection, status);");
export const sqlDb = sqlite;
export const storagePaths = { dataDir, dbPath, audioDir: process.env.LIFE_AUDIO_DIR || join(dataDir, "audio") };
