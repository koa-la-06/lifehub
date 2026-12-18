import { NextRequest, NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { importantDates } from "@/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function occurrenceDate(date: string, repeatsYearly: boolean, now = new Date()) {
  if (!repeatsYearly) return date;
  const [, month, day] = date.split("-").map(Number);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let year = today.getFullYear(); year <= today.getFullYear() + 1; year += 1) {
    const occurrenceDay = month === 2 && day === 29 && new Date(year, 1, 29).getMonth() !== 1 ? 28 : day;
    const candidate = new Date(year, month - 1, occurrenceDay);
    if (candidate >= today) return `${year}-${String(month).padStart(2, "0")}-${String(occurrenceDay).padStart(2, "0")}`;
  }
  return date;
}

export async function GET(request: NextRequest) {
  const rows = await db.select().from(importantDates).orderBy(asc(importantDates.date));
  const from = request.nextUrl.searchParams.get("from"); const to = request.nextUrl.searchParams.get("to");
  const data = rows.flatMap((row) => {
    const occurrences = from && to && row.repeatsYearly
      ? Array.from({ length: Number(to.slice(0, 4)) - Number(from.slice(0, 4)) + 1 }, (_, index) => {
          const year = Number(from.slice(0, 4)) + index;
          const [, month, day] = row.date.split("-").map(Number);
          const occurrenceDay = month === 2 && day === 29 && new Date(year, 1, 29).getMonth() !== 1 ? 28 : day;
          return `${year}-${String(month).padStart(2, "0")}-${String(occurrenceDay).padStart(2, "0")}`;
        }).filter((value) => value >= from && value <= to)
      : [occurrenceDate(row.date, row.repeatsYearly)];
    return occurrences.map((occurrence) => ({ ...row, remindOffsets: JSON.parse(row.remindOffsets) as number[], occurrenceDate: occurrence, yearKnown: row.yearKnown, turns: row.yearKnown ? Number(occurrence.slice(0, 4)) - row.yearKnown : null }));
  }).filter((row) => !from || !to || (row.occurrenceDate >= from && row.occurrenceDate <= to));
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json() as Record<string, unknown>;
  const title = String(body.title || "").trim(); const date = String(body.date || ""); const kind = String(body.kind || "Other");
  if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "A title and valid date are required." }, { status: 400 });
  const repeatsYearly = Boolean(body.repeatsYearly ?? ["Birthday", "Anniversary"].includes(kind));
  const now = new Date().toISOString();
  const row = { id: randomUUID(), title: title.slice(0, 300), kind, date, repeatsYearly, yearKnown: body.yearKnown ? Number(body.yearKnown) : null, remindOffsets: JSON.stringify(Array.isArray(body.remindOffsets) ? body.remindOffsets.map(Number).filter((value) => [0, 1, 2, 7].includes(value)) : [1, 0]), remindTime: String(body.remindTime || "09:00"), notes: String(body.notes || ""), createdAt: now, updatedAt: now };
  await db.insert(importantDates).values(row);
  return NextResponse.json({ ...row, remindOffsets: JSON.parse(row.remindOffsets), occurrenceDate: occurrenceDate(date, repeatsYearly) }, { status: 201 });
}
