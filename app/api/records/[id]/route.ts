import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { records } from "@/db/schema";
import { collections } from "@/lib/collections";
import { hasDiaryAccess } from "@/lib/diary-auth";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await request.json() as Record<string, unknown>;
  const [existing] = await db.select().from(records).where(eq(records.id, id)).limit(1);
  if (!existing || !collections[existing.collection]) return NextResponse.json({ error: "Record not found" }, { status: 404 });
  if (existing.collection === "diary" && !(await hasDiaryAccess(request))) return NextResponse.json({ error: "Diary is locked" }, { status: 401 });
  if (body._restore === true) {
    await db.update(records).set({ deletedAt: null, updatedAt: new Date().toISOString() }).where(eq(records.id, id));
    return NextResponse.json({ ok: true });
  }
  const merged = { ...JSON.parse(existing.payload) as Record<string, unknown>, ...body };
  const title = String(merged.title || "Untitled").slice(0, 300);
  await db.update(records).set({ title, payload: JSON.stringify(merged), recordDate: typeof merged.recordDate === "string" ? merged.recordDate : existing.recordDate, status: typeof merged.status === "string" ? merged.status : existing.status, updatedAt: new Date().toISOString() }).where(eq(records.id, id));
  return NextResponse.json({ id, collection: existing.collection, ...merged });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const [existing] = await db.select().from(records).where(eq(records.id, id)).limit(1);
  if (existing?.collection === "diary" && !(await hasDiaryAccess(request))) return NextResponse.json({ error: "Diary is locked" }, { status: 401 });
  await db.update(records).set({ deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }).where(eq(records.id, id));
  return NextResponse.json({ ok: true });
}
