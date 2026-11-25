/**
 * Applies the SQL migrations in ./drizzle that the database has not run yet. Safe to run
 * on every deploy: already applied migrations are skipped. This is how production gets
 * (and keeps) its tables:
 *
 *   npm run db:migrate
 */
import { databaseUrl, migrateSchema, run } from "./lib";

run(async () => {
  await migrateSchema();
  console.log(`✔ "${databaseUrl().pathname.slice(1)}" is up to date with the migrations`);
});
