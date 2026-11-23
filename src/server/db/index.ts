import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "@/server/db/schema";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set (see .env.example).");

// One pool per process. `next dev` re-evaluates modules on every edit, so keep it on globalThis there.
const globalForDb = globalThis as unknown as { jasminePool?: Pool };
const pool = globalForDb.jasminePool ?? new Pool({ connectionString, max: 10 });
if (process.env.NODE_ENV !== "production") globalForDb.jasminePool = pool;

/** The app's database client. Server-only: importing it from a Client Component fails the build. */
export const db = drizzle(pool, { schema, casing: "snake_case" });

export type Database = typeof db;
