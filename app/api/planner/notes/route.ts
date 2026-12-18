import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { dayNotes, monthNotes } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  if (date) {
    const note = await db.select().from(dayNotes).where(eq(dayNotes.date, date)).get();
    return NextResponse.json(note ? { ...note, priorities: JSON.parse(note.priorities) } : { date, notes: "", forTomorrow: "", priorities: [] });
  }
  const year = Number(request.nextUrl.searchParams.get("year"));
  const month = Number(request.nextUrl.searchParams.get("month"));
  if (!year || month < 1 || month > 12) return NextResponse.json({ error: "Provide a date or year and month." }, { status: 400 });
  const note = await db.select().from(monthNotes).where(and(eq(monthNotes.year, year), eq(monthNotes.month, month))).get();
  return NextResponse.json(note || { year, month, notes: "" });
}

export async function PUT(request: NextRequest) {
  const body = await request.json() as Record<string, unknown>;
  const now = new Date().toISOString();
  if (typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
    const row = { date: body.date, notes: String(body.notes || ""), forTomorrow: String(body.forTomorrow || ""), priorities: JSON.stringify(Array.isArray(body.priorities) ? body.priorities : []), updatedAt: now };
    await db.insert(dayNotes).values(row).onConflictDoUpdate({ target: dayNotes.date, set: { notes: row.notes, forTomorrow: row.forTomorrow, priorities: row.priorities, updatedAt: now } });
    return NextResponse.json({ ok: true });
  }
  const year = Number(body.year); const month = Number(body.month);
  if (!year || month < 1 || month > 12) return NextResponse.json({ error: "A valid year and month are required." }, { status: 400 });
  await db.insert(monthNotes).values({ year, month, notes: String(body.notes || ""), updatedAt: now }).onConflictDoUpdate({ target: [monthNotes.year, monthNotes.month], set: { notes: String(body.notes || ""), updatedAt: now } });
  return NextResponse.json({ ok: true });
}
