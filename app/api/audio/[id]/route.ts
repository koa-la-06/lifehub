import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { db, storagePaths } from "@/db";
import { records } from "@/db/schema";
import { hasDiaryAccess } from "@/lib/diary-auth";

export const runtime = "nodejs";

async function getDiaryRecord(id: string) {
  const [row] = await db.select().from(records).where(eq(records.id, id)).limit(1);
  if (!row || row.collection !== "diary") return null;
  const payload = JSON.parse(row.payload) as { audioPath?: string; title?: string; recordDate?: string; mood?: string; tags?: string[]; body?: string; rawTranscript?: string; transcriptStatus?: string; durationSec?: number };
  if (!payload.audioPath || payload.audioPath.includes("/") || payload.audioPath.includes("..")) return null;
  return { row, payload };
}

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await hasDiaryAccess(_request))) return NextResponse.json({ error: "Diary is locked" }, { status: 401 });
  const { id } = await context.params;
  const record = await getDiaryRecord(id);
  if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try { const file = await readFile(join(storagePaths.audioDir, record.payload.audioPath!)); return new NextResponse(file, { headers: { "content-type": record.payload.audioPath!.endsWith(".webm") ? "audio/webm" : "audio/mpeg", "content-length": String(file.length), "cache-control": "private, max-age=3600" } }); } catch { return NextResponse.json({ error: "Audio not found" }, { status: 404 }); }
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await hasDiaryAccess(request))) return NextResponse.json({ error: "Diary is locked" }, { status: 401 });
  const { id } = await context.params;
  const record = await getDiaryRecord(id);
  if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const audio = await readFile(join(storagePaths.audioDir, record.payload.audioPath!));
    const response = await fetch(`${process.env.WHISPER_URL || "http://127.0.0.1:8765"}/transcribe`, { method: "POST", headers: { "content-type": record.payload.audioPath!.endsWith(".webm") ? "audio/webm" : "audio/mpeg", "x-filename": record.payload.audioPath! }, body: audio, signal: AbortSignal.timeout(240000) });
    if (!response.ok) throw new Error("Transcription service unavailable");
    const result = await response.json() as { text?: string };
    const text = String(result.text || "").trim();
    const updated = { ...record.payload, body: text, rawTranscript: text, transcriptStatus: "done" };
    await db.update(records).set({ payload: JSON.stringify(updated), status: "done", updatedAt: new Date().toISOString() }).where(eq(records.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    await db.update(records).set({ payload: JSON.stringify({ ...record.payload, transcriptStatus: "failed" }), status: "failed", updatedAt: new Date().toISOString() }).where(eq(records.id, id));
    return NextResponse.json({ error: "Transcription unavailable; audio is still saved." }, { status: 503 });
  }
}
