import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { records } from "@/db/schema";
import { collections } from "@/lib/collections";
import { hasDiaryAccess } from "@/lib/diary-auth";

export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const collection = request.nextUrl.searchParams.get("collection");
  if (collection && !collections[collection]) return NextResponse.json({ error: "Unknown collection" }, { status: 400 });
  if ((!collection || collection === "diary") && !(await hasDiaryAccess(request))) return NextResponse.json({ error: "Diary is locked" }, { status: 401 });
  const rows = await db.select().from(records).where(and(isNull(records.deletedAt), ...(collection ? [eq(records.collection, collection)] : [])));
  const data: Array<Record<string, unknown>> = rows.map(({ payload, ...row }) => ({ ...row, ...JSON.parse(payload) as Record<string, unknown> }));
  const csvEscape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const keys = Array.from(new Set(data.flatMap((row) => Object.keys(row))));
  const csv = [keys.map(csvEscape).join(","), ...data.map((row) => keys.map((key) => csvEscape(row[key])).join(","))].join("\n");
  const name = collection || "life-hub";
  return new NextResponse(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${name}-export.csv"` } });
}
