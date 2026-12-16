import "server-only";
import { headers } from "next/headers";
import { one, query } from "./db";

/** Counts one use and says whether it is still within the limit. One statement, so parallel requests can't slip past. */
export async function allow(key: string, max: number, minutes: number) {
  const row = await one<{ count: number }>(
    `INSERT INTO rate_limits (key, count, resets_at) VALUES ($1, 1, now() + $2 * interval '1 minute')
     ON CONFLICT (key) DO UPDATE SET count = CASE WHEN rate_limits.resets_at < now() THEN 1 ELSE rate_limits.count + 1 END,
       resets_at = CASE WHEN rate_limits.resets_at < now() THEN excluded.resets_at ELSE rate_limits.resets_at END
     RETURNING count`, [key, minutes]);
  if (Math.random() < 0.02) await query("DELETE FROM rate_limits WHERE resets_at < now()");
  return row!.count <= max;
}
export const clearLimit = (key: string) => query("DELETE FROM rate_limits WHERE key = $1", [key]);

/** The visitor's address as the proxy in front of the app reports it. */
export async function visitor() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",").pop() ?? h.get("x-real-ip") ?? "local").trim().slice(0, 60);
}
