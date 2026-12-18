import { NextRequest, NextResponse } from "next/server";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { diaryPins } from "@/db/schema";
import { DIARY_COOKIE, diaryAccessToken } from "@/lib/diary-auth";

export const runtime = "nodejs";
const hashPin = (pin: string) => {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pin, salt, 32, { N: 16384, r: 8, p: 1 }).toString("hex");
  return `${salt}:${hash}`;
};
const verifyPin = (pin: string, storedHash: string) => {
  const [salt, expectedHash] = storedHash.split(":");
  if (!salt || !expectedHash) return false;
  const actual = scryptSync(pin, salt, 32, { N: 16384, r: 8, p: 1 });
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};
export async function GET() {
  const [row] = await db.select().from(diaryPins).limit(1);
  return NextResponse.json({ configured: Boolean(row) });
}
export async function POST(request: NextRequest) {
  const body = await request.json() as { action?: string; pin?: string; newPin?: string };
  const [row] = await db.select().from(diaryPins).limit(1);
  if (body.action === "verify") {
    if (!row || typeof body.pin !== "string") return NextResponse.json({ ok: false }, { status: 401 });
    const valid = verifyPin(body.pin, row.pinHash);
    const response = NextResponse.json({ ok: valid }, { status: valid ? 200 : 401 });
    if (valid) response.cookies.set(DIARY_COOKIE, diaryAccessToken(row.pinHash), { httpOnly: true, sameSite: "strict", secure: false, path: "/api", maxAge: 60 * 60 * 24 });
    return response;
  }
  if (body.action === "set") {
    if (typeof body.newPin !== "string" || !/^\d{4,12}$/.test(body.newPin)) return NextResponse.json({ error: "Use 4–12 digits." }, { status: 400 });
    if (row) {
      const valid = verifyPin(String(body.pin || ""), row.pinHash);
      if (!valid) return NextResponse.json({ error: "Current PIN is incorrect." }, { status: 401 });
    }
    if (row) await db.update(diaryPins).set({ pinHash: hashPin(body.newPin), createdAt: new Date().toISOString() }).where(eq(diaryPins.id, row.id));
    else await db.insert(diaryPins).values({ pinHash: hashPin(body.newPin), createdAt: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  }
  if (body.action === "remove") {
    if (row && !verifyPin(String(body.pin || ""), row.pinHash)) return NextResponse.json({ error: "PIN is incorrect." }, { status: 401 });
    await db.delete(diaryPins);
    const response = NextResponse.json({ ok: true });
    response.cookies.delete(DIARY_COOKIE);
    return response;
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
