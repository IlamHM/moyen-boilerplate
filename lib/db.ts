import { Pool } from "pg";

/**
 * PostgreSQL connection pool singleton — ADR-0012 Phase 1.
 *
 * The pool is stored on `globalThis` so Next.js dev hot reload reuses the same
 * pool instead of leaking a new one per reload. The pool is lazy: no connection
 * is opened until the first query (safe to import at build time, but a missing
 * DATABASE_URL fails loudly per RULES R3.6 — better at boot than mid-request).
 *
 * Server-only by convention: never import this module from client components.
 */
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not set. Add it to .env (see .env.example), e.g. " +
      "postgresql://<user>:<password>@localhost:5432/<dbname> (ADR-0012)."
  );
}

function createPool(): Pool {
  return new Pool({
    connectionString,
    // NOTE: max kept modest — local dev rarely needs more; tune per project.
    max: 10,
  });
}

const globalForDb = globalThis as unknown as { __pgPool?: Pool };

export const db: Pool = globalForDb.__pgPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDb.__pgPool = db;
}
