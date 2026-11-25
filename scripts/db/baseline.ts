/**
 * For a database whose tables were created before migrations existed (with the old
 * `drizzle-kit push`): records the migrations in ./drizzle as already applied, without
 * running them, so `npm run db:migrate` only runs newer ones from then on.
 *
 * Only for a database that already matches the schema. Never on an empty database
 * (use `npm run db:migrate` there) and never on production.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

import { sql } from "drizzle-orm";

import { assertLocalDatabase, connect, databaseUrl, MIGRATIONS_FOLDER, run } from "./lib";

interface Journal {
  entries: { tag: string; when: number }[];
}

run(async () => {
  assertLocalDatabase("mark migrations as applied");
  const journal = JSON.parse(readFileSync(path.join(MIGRATIONS_FOLDER, "meta", "_journal.json"), "utf8")) as Journal;
  const { db, close } = connect();
  try {
    const [{ exists }] = (await db.execute<{ exists: boolean }>(sql`SELECT to_regclass('public.product') IS NOT NULL AS exists`)).rows;
    if (!exists) throw new Error("This database has no tables yet. Run `npm run db:migrate` instead.");

    await db.execute(sql`CREATE SCHEMA IF NOT EXISTS drizzle`);
    await db.execute(sql`CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)`);
    const applied = new Set((await db.execute<{ created_at: string }>(sql`SELECT created_at FROM drizzle.__drizzle_migrations`)).rows.map((row) => Number(row.created_at)));

    let added = 0;
    for (const entry of journal.entries) {
      if (applied.has(entry.when)) continue;
      // Same hash the drizzle migrator stores: sha256 of the migration file.
      const hash = createHash("sha256").update(readFileSync(path.join(MIGRATIONS_FOLDER, `${entry.tag}.sql`)).toString()).digest("hex");
      await db.execute(sql`INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES (${hash}, ${entry.when})`);
      added++;
    }
    console.log(`✔ "${databaseUrl().pathname.slice(1)}": ${added} migration(s) marked as applied`);
  } finally {
    await close();
  }
});
