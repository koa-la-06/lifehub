import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./db/migrations",
  dialect: "sqlite",
  dbCredentials: { url: process.env.LIFE_DB_PATH ?? `${process.env.HOME}/life-hub/data/life.db` },
});
