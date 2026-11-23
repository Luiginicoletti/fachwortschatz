import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  __fachwortschatzPgPool?: Pool;
  __fachwortschatzDb?: NodePgDatabase<typeof schema>;
};

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Configure it in .env before accessing the database.",
    );
  }

  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
}

export const pool: Pool =
  globalForDb.__fachwortschatzPgPool ?? createPool();

export const db: NodePgDatabase<typeof schema> =
  globalForDb.__fachwortschatzDb ?? drizzle(pool, { schema });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__fachwortschatzPgPool = pool;
  globalForDb.__fachwortschatzDb = db;
}

export * from "./schema";
