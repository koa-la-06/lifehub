import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { records } from "@/db/schema";
import { collections } from "@/lib/collections";
import { hasDiaryAccess } from "@/lib/diary-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const collection = request.nextUrl.searchParams.get("collection") || "";
  const search = (request.nextUrl.searchParams.get("q") || "").toLowerCase();
  if (!collections[collection]) return NextResponse.json({ error: "Unknown collection" }, { status: 400 });
  if (collection === "diary" && !(await hasDiaryAccess(request))) return NextResponse.json({ error: "Diary is locked" }, { status: 401 });
  const rows = await db.select().from(records).where(and(eq(records.collection, collection), isNull(records.deletedAt))).orderBy(desc(records.recordDate), desc(records.updatedAt));
  const data = rows.map((row) => ({ id: row.id, collection: row.collection, title: row.title, ...JSON.parse(row.payload) as Record<string, unknown>, createdAt: row.createdAt, updatedAt: row.updatedAt }));
  return NextResponse.json(data.filter((row) => !search || JSON.stringify(row).toLowerCase().includes(search)));
}

export async function POST(request: NextRequest) {
  const body = await request.json() as { collection?: string; title?: string; [key: string]: unknown };
  const collection = body.collection || "";
  if (!collections[collection]) return NextResponse.json({ error: "Unknown collection" }, { status: 400 });
  if (collection === "diary" && !(await hasDiaryAccess(request))) return NextResponse.json({ error: "Diary is locked" }, { status: 401 });
  const now = new Date().toISOString();
  const id = randomUUID();
  const { collection: _collection, ...payload } = body;
  const title = String(body.title || "Untitled").slice(0, 300);
  await db.insert(records).values({ id, collection, title, payload: JSON.stringify(payload), recordDate: typeof body.recordDate === "string" ? body.recordDate : null, status: typeof body.status === "string" ? body.status : null, createdAt: now, updatedAt: now });
  return NextResponse.json({ id, collection, title, ...payload, createdAt: now, updatedAt: now }, { status: 201 });
}
