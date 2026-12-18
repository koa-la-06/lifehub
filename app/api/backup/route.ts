import { NextResponse } from "next/server";
import { cp, mkdir, copyFile } from "node:fs/promises";
import { join } from "node:path";
import { sqlDb, storagePaths } from "@/db";

export const runtime = "nodejs";
export async function POST() {
  try {
    sqlDb.pragma("wal_checkpoint(FULL)");
    const target = join(storagePaths.dataDir, "backups", new Date().toISOString().replaceAll(":", "-").replaceAll(".", "-").slice(0, 19));
    await mkdir(target, { recursive: true });
    await copyFile(storagePaths.dbPath, join(target, "life.db"));
    await cp(storagePaths.audioDir, join(target, "audio"), { recursive: true, force: true });
    return NextResponse.json({ ok: true, path: target });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create backup." }, { status: 500 });
  }
}
