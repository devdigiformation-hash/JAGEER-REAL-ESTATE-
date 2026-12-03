import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
};

function getConnectionString(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    undefined
  );
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getConnectionString());
}

export function getPool(): Pool {
  const conn = getConnectionString();
  if (!conn) {
    throw new Error(
      "Database connection is not configured. Set DATABASE_URL in environment variables.",
    );
  }
  if (!globalForDb.pgPool) {
    globalForDb.pgPool = new Pool({
      connectionString: conn,
      max: 5,
      ssl: conn.includes("localhost") || conn.includes("127.0.0.1") ? false : { rejectUnauthorized: false },
    });
  }
  return globalForDb.pgPool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}

export type DbClient = ReturnType<typeof getDb>;
