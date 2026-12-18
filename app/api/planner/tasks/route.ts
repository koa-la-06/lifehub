import { NextRequest, NextResponse } from "next/server";
import { and, asc, gte, isNull, lte } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { tasks } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const from = request.nextUrl.searchParams.get("from");
  const to = request.nextUrl.searchParams.get("to");
  const where = request.nextUrl.searchParams.get("unscheduled") === "1" ? isNull(tasks.date) : from && to ? and(gte(tasks.date, from), lte(tasks.date, to)) : undefined;
  return NextResponse.json(await db.select().from(tasks).where(where).orderBy(asc(tasks.date), asc(tasks.sortOrder), asc(tasks.startAt)));
}

export async function POST(request: NextRequest) {
  const body = await request.json() as Record<string, unknown>;
  const title = String(body.title || "").trim();
  const date = typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : null;
  if (!title) return NextResponse.json({ error: "A title is required." }, { status: 400 });
  const now = new Date().toISOString();
  const task = {
    id: randomUUID(), title: title.slice(0, 300), notes: String(body.notes || ""), date,
    startAt: typeof body.startAt === "string" && body.startAt ? body.startAt : null,
    endAt: typeof body.endAt === "string" && body.endAt ? body.endAt : null,
    allDay: Boolean(body.allDay), status: String(body.status || "To do"), priority: String(body.priority || "Normal"),
    category: String(body.category || "Personal"), estimate: Number.isFinite(Number(body.estimate)) ? Number(body.estimate) || null : null,
    recurrence: String(body.recurrence || "Never"), goal: typeof body.goal === "string" ? body.goal : null,
    sortOrder: Number(body.sortOrder || 0), createdAt: now, updatedAt: now,
  };
  await db.insert(tasks).values(task);
  return NextResponse.json(task, { status: 201 });
}
