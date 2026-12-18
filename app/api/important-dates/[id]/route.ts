import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { importantDates } from "@/db/schema";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params; const body = await request.json() as Record<string, unknown>;
  const patch: Partial<typeof importantDates.$inferInsert> = { updatedAt: new Date().toISOString() };
  for (const key of ["title", "kind", "date", "repeatsYearly", "yearKnown", "remindTime", "notes"] as const) if (key in body) patch[key] = body[key] as never;
  if ("remindOffsets" in body) patch.remindOffsets = JSON.stringify(Array.isArray(body.remindOffsets) ? body.remindOffsets.map(Number).filter((value) => [0, 1, 2, 7].includes(value)) : []);
  await db.update(importantDates).set(patch).where(eq(importantDates.id, id));
  const row = await db.select().from(importantDates).where(eq(importantDates.id, id)).get();
  return row ? NextResponse.json({ ...row, remindOffsets: JSON.parse(row.remindOffsets) }) : NextResponse.json({ error: "Date not found" }, { status: 404 });
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  await db.delete(importantDates).where(eq(importantDates.id, id));
  return NextResponse.json({ ok: true });
}
