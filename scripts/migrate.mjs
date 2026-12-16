/** Makes or updates the tables. With --sample it also fills an empty store with sample products. */
import fs from "node:fs";
import dotenv from "dotenv";
import pg from "pg";
import { sample } from "./sample.mjs";

dotenv.config({ path: [".env.local", ".env"], quiet: true });
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  process.exit(1);
}
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await db.connect();
  // An older FitSync database has tables with the same names but other columns.
  const { rows } = await db.query("SELECT to_regclass('public.tenants') IS NOT NULL AS old");
  if (rows[0].old) throw new Error("This database belongs to the old multi-store FitSync. Use a new, empty database.");
  await db.query("BEGIN");
  await db.query(fs.readFileSync(new URL("../lib/schema.sql", import.meta.url), "utf8"));
  const filled = process.argv.includes("--sample") ? await sample(db) : null;
  await db.query("COMMIT");
  console.log("Database migration complete.");
  if (filled !== null) console.log(filled ? `${filled} sample products added.` : "The store already has products, so no samples were added.");
} catch (error) {
  console.error("Database migration failed:", error.message || error.code);
  process.exitCode = 1;
} finally {
  await db.end().catch(() => {});
}
