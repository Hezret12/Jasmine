/**
 * Local development only: drops every table and type, then creates them again from
 * the migrations in ./drizzle. Follow with `npm run db:seed` for demo data.
 */
import { sql } from "drizzle-orm";

import { assertLocalDatabase, connect, databaseUrl, migrateSchema, run } from "./lib";

run(async () => {
  assertLocalDatabase("reset the database");
  const { db, close } = connect();
  try {
    await db.execute(sql`DROP SCHEMA IF EXISTS public CASCADE`);
    await db.execute(sql`DROP SCHEMA IF EXISTS drizzle CASCADE`);
    await db.execute(sql`CREATE SCHEMA public`);
  } finally {
    await close();
  }
  await migrateSchema();
  console.log(`✔ "${databaseUrl().pathname.slice(1)}" was emptied and recreated from the migrations`);
});
