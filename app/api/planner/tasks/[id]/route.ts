import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await request.json() as Record<string, unknown>;
  const patch: Record<string, unknown> = { updatedAt: new Date().toISOString() };
  for (const key of ["title", "notes", "date", "startAt", "endAt", "allDay", "status", "priority", "category", "estimate", "recurrence", "goal", "sortOrder"] as const) {
    if (key in body) patch[key] = body[key];
  }
  if (typeof patch.title === "string") patch.title = patch.title.trim().slice(0, 300);
  await db.update(tasks).set(patch).where(eq(tasks.id, id));
  const task = await db.select().from(tasks).where(eq(tasks.id, id)).get();
  return task ? NextResponse.json(task) : NextResponse.json({ error: "Task not found" }, { status: 404 });
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  await db.delete(tasks).where(eq(tasks.id, id));
  return NextResponse.json({ ok: true });
}
