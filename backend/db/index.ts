import { drizzle } from 'drizzle-orm/postgres-js';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import postgres from 'postgres';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import { PGlite } from '@electric-sql/pglite';

config();

function stripPgcrypto(sql: string): string {
  return sql.replace(/CREATE EXTENSION IF NOT EXISTS "pgcrypto";\s*/gi, '');
}

async function runPgliteMigrations(pglite: PGlite): Promise<void> {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = ['0_init_add_user_model.sql', '1_add_canteen_stall_review_tables.sql'];
  for (const file of files) {
    const fullPath = path.join(migrationsDir, file);
    const sql = stripPgcrypto(fs.readFileSync(fullPath, 'utf8'));
    await pglite.exec(sql);
  }
}

/** Set by connectDatabase() before any route/repository modules load. */
export let db: ReturnType<typeof drizzle> | ReturnType<typeof drizzlePglite>;

export async function connectDatabase(): Promise<void> {
  if (process.env.DATABASE_URL) {
    const client = postgres(process.env.DATABASE_URL, {
      ssl: { rejectUnauthorized: false },
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
    });
    db = drizzle(client);
    return;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'DATABASE_URL is required in production. Set it to your PostgreSQL connection string.'
    );
  }

  console.warn(
    '[dev] No DATABASE_URL — using embedded PGlite (in-memory). Data is lost when the server stops.'
  );
  const pglite = new PGlite();
  await pglite.waitReady;
  await runPgliteMigrations(pglite);
  db = drizzlePglite(pglite);
}
