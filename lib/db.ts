import "server-only";
import { Pool, type PoolClient } from "pg";

const shared = globalThis as unknown as { storePool?: Pool };
export const pool = (shared.storePool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  // A hosted database that went to sleep needs a few seconds to wake up, and new connections to it are slow, so they are kept for a while.
  connectionTimeoutMillis: 20_000,
  idleTimeoutMillis: 60_000,
  keepAlive: true,
}));
if (!pool.listenerCount("error")) pool.on("error", (error) => console.error("[db]", error.message));

export async function query<T>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await pool.query(text, params)).rows as T[];
}
export const one = async <T>(text: string, params: unknown[] = []) => (await query<T>(text, params))[0] ?? null;

export async function transaction<T>(run: (db: PoolClient) => Promise<T>): Promise<T> {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    const result = await run(db);
    await db.query("COMMIT");
    return result;
  } catch (error) {
    await db.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    db.release();
  }
}
