import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { appSettings } from "@/db/schema";

export const runtime = "nodejs";
export async function GET() {
  const rows = await db.select().from(appSettings);
  return NextResponse.json(Object.fromEntries(rows.map((row) => [row.key, JSON.parse(row.value)])));
}
export async function PUT(request: NextRequest) {
  const settings = await request.json() as Record<string, unknown>;
  const allowed = new Set(["theme", "accentColor", "readingGoal", "quote", "units", "dailyCalories", "dailyProtein", "targetWeight", "startWeight"]);
  for (const [key, value] of Object.entries(settings)) {
    if (!allowed.has(key)) continue;
    await db.insert(appSettings).values({ key, value: JSON.stringify(value), updatedAt: new Date().toISOString() }).onConflictDoUpdate({ target: appSettings.key, set: { value: JSON.stringify(value), updatedAt: new Date().toISOString() } });
  }
  return NextResponse.json({ ok: true });
}
