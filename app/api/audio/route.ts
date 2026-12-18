import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { eq } from "drizzle-orm";
import { db, storagePaths } from "@/db";
import { records } from "@/db/schema";
import { hasDiaryAccess } from "@/lib/diary-auth";

export const runtime = "nodejs";
export const maxDuration = 300;
export async function POST(request: NextRequest) {
  if (!(await hasDiaryAccess(request))) return NextResponse.json({ error: "Diary is locked" }, { status: 401 });
  const form = await request.formData();
  const audio = form.get("audio");
  if (!(audio instanceof File)) return NextResponse.json({ error: "Audio file is required." }, { status: 400 });
  if (audio.size > 25 * 1024 * 1024) return NextResponse.json({ error: "Voice notes must be under 25 MB." }, { status: 413 });
  const date = String(form.get("date") || new Date().toISOString().slice(0, 10));
  const duration = Number(form.get("duration") || 0);
  const id = randomUUID();
  const safeExt = extname(audio.name).toLowerCase().replace(/[^.a-z0-9]/g, "") || ".webm";
  const filename = `${id}${safeExt}`;
  await mkdir(storagePaths.audioDir, { recursive: true });
  const audioBytes = Buffer.from(await audio.arrayBuffer());
  await writeFile(join(/* turbopackIgnore: true */ storagePaths.audioDir, filename), audioBytes);
  const now = new Date().toISOString();
  const payload = { title: `Voice note · ${date}`, recordDate: date, mood: "", tags: [], body: "", audioPath: filename, transcriptStatus: "pending", durationSec: duration };
  await db.insert(records).values({ id, collection: "diary", title: payload.title, payload: JSON.stringify(payload), recordDate: date, status: "pending", createdAt: now, updatedAt: now });
  try {
    const endpoint = process.env.WHISPER_URL || "http://127.0.0.1:8765";
    const transcription = await fetch(`${endpoint}/transcribe`, { method: "POST", headers: { "content-type": audio.type || "audio/webm", "x-filename": filename }, body: audioBytes, signal: AbortSignal.timeout(240000) });
    if (!transcription.ok) throw new Error("Whisper service unavailable");
    const result = await transcription.json() as { text?: string };
    const text = String(result.text || "").trim();
    const completed = { ...payload, body: text, rawTranscript: text, transcriptStatus: "done" };
    await db.update(records).set({ payload: JSON.stringify(completed), updatedAt: new Date().toISOString() }).where(eq(records.id, id));
  } catch {
    const failed = { ...payload, transcriptStatus: "failed" };
    await db.update(records).set({ payload: JSON.stringify(failed), status: "failed", updatedAt: new Date().toISOString() }).where(eq(records.id, id));
  }
  return NextResponse.json({ id, status: "saved" }, { status: 201 });
}
