/**
 * Shared helpers for the database scripts (`npm run db:*`). They run with tsx,
 * outside Next.js, so they open their own connection instead of importing
 * `src/server/db` (which is server-only).
 */
import { spawnSync } from "node:child_process";
import path from "node:path";

import { loadEnvConfig } from "@next/env";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "../../src/server/db/schema";

loadEnvConfig(process.cwd());

export function databaseUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. For a local database run `npm run db:create-local` first.");
  return new URL(url);
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

/** Seeding and resetting replace data, so they only ever run against a database on this machine. */
export function assertLocalDatabase(action: string) {
  const url = databaseUrl();
  if (process.env.NODE_ENV === "production" || !LOCAL_HOSTS.has(url.hostname)) {
    throw new Error(`Refusing to ${action}: only allowed for a local database (DATABASE_URL host is "${url.hostname}").`);
  }
}

export function connect() {
  const pool = new Pool({ connectionString: databaseUrl().toString(), max: 1 });
  return { db: drizzle(pool, { schema, casing: "snake_case" }), close: () => pool.end() };
}

export { schema };

/** Creates or updates every table from src/server/db/schema.ts (drizzle-kit push). */
export function pushSchema() {
  const bin = path.join(process.cwd(), "node_modules", ".bin", process.platform === "win32" ? "drizzle-kit.cmd" : "drizzle-kit");
  const result = spawnSync(bin, ["push"], { stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) throw new Error("drizzle-kit push failed.");
}

/** Runs a script body, prints a one-line error instead of a stack for expected failures, and sets the exit code. */
export async function run(main: () => Promise<void>) {
  try {
    await main();
  } catch (error) {
    console.error(`✖ ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
