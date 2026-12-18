import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { records } from "@/db/schema";
import { collections } from "@/lib/collections";

export type HubRecord = typeof records.$inferSelect & Record<string, unknown>;

export async function listRecords(collection: string, search = "") {
  if (!collections[collection]) throw new Error("Unknown collection");
  const rows = await db.select().from(records).where(and(eq(records.collection, collection), isNull(records.deletedAt))).orderBy(desc(records.recordDate), desc(records.updatedAt));
  return rows.map((row) => ({ ...row, ...JSON.parse(row.payload) as Record<string, unknown> }))
    .filter((row) => !search || JSON.stringify(row).toLowerCase().includes(search.toLowerCase()));
}
