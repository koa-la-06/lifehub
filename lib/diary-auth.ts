import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { db } from "@/db";
import { diaryPins } from "@/db/schema";

export const DIARY_COOKIE = "lifehub_diary_auth";

export async function diaryIsLocked(): Promise<boolean> {
  const [pin] = await db.select({ id: diaryPins.id }).from(diaryPins).limit(1);
  return Boolean(pin);
}

export async function hasDiaryAccess(request: NextRequest): Promise<boolean> {
  const [row] = await db.select().from(diaryPins).limit(1);
  if (!row) return true;
  const cookie = request.cookies.get(DIARY_COOKIE)?.value;
  if (!cookie) return false;
  const expected = createHmac("sha256", process.env.LIFE_PIN_SALT || "life-hub-local").update(row.pinHash).digest("hex");
  const provided = Buffer.from(cookie);
  const expectedBytes = Buffer.from(expected);
  return provided.length === expectedBytes.length && timingSafeEqual(provided, expectedBytes);
}

export function diaryAccessToken(pinHash: string): string {
  return createHmac("sha256", process.env.LIFE_PIN_SALT || "life-hub-local").update(pinHash).digest("hex");
}
