/**
 * One-time local setup: creates the app's own PostgreSQL role and database.
 *
 * - Without DATABASE_URL, writes one to .env.local with a freshly generated password
 *   for a local `jasmine` role (that file is git-ignored).
 * - Then runs psql as the `postgres` superuser. psql asks for that password itself,
 *   in this terminal (or takes it from PGPASSWORD); it is never stored by this script.
 *
 * Safe to run again: an existing role gets the password from DATABASE_URL, an
 * existing database is left as it is.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { loadEnvConfig } from "@next/env";

import { run } from "./lib";

const ENV_FILE = path.join(process.cwd(), ".env.local");
const IDENTIFIER = /^[a-z_][a-z0-9_]*$/;

function ensureDatabaseUrl() {
  if (process.env.DATABASE_URL) return new URL(process.env.DATABASE_URL);

  const url = new URL("postgres://127.0.0.1:5432/jasmine");
  url.username = "jasmine";
  url.password = randomBytes(18).toString("base64url");
  const line = `\n# Local database (created by npm run db:create-local)\nDATABASE_URL=${url}\n`;
  if (existsSync(ENV_FILE)) appendFileSync(ENV_FILE, line);
  else writeFileSync(ENV_FILE, line.trimStart());
  console.log("✔ Wrote DATABASE_URL to .env.local");
  loadEnvConfig(process.cwd(), undefined, undefined, true);
  return url;
}

/** psql from PATH, or from the default Windows install of PostgreSQL. */
function findPsql() {
  if (process.env.PSQL) return process.env.PSQL;
  if (process.platform === "win32") {
    for (const version of ["18", "17", "16"]) {
      const candidate = `C:\\Program Files\\PostgreSQL\\${version}\\bin\\psql.exe`;
      if (existsSync(candidate)) return candidate;
    }
  }
  return "psql";
}

run(async () => {
  const url = ensureDatabaseUrl();
  const role = decodeURIComponent(url.username);
  const database = url.pathname.slice(1);
  if (!IDENTIFIER.test(role) || !IDENTIFIER.test(database)) {
    throw new Error("Use lowercase letters, digits and _ for the role and database names in DATABASE_URL.");
  }

  // psql variables are quoted by psql itself (:'pw' as a literal, :"name" as an identifier).
  const sqlScript = `
SELECT format('CREATE ROLE %I LOGIN', :'role') WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'role') \\gexec
ALTER ROLE :"role" WITH LOGIN PASSWORD :'pw';
SELECT format('CREATE DATABASE %I OWNER %I', :'db', :'role') WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = :'db') \\gexec
`;
  const dir = mkdtempSync(path.join(tmpdir(), "jasmine-db-"));
  const file = path.join(dir, "create.sql");
  writeFileSync(file, sqlScript);

  try {
    console.log(`Creating role "${role}" and database "${database}" on ${url.host} — psql will ask for the postgres password.`);
    const result = spawnSync(
      findPsql(),
      [
        "-h", url.hostname, "-p", url.port || "5432", "-U", process.env.PGSUPERUSER ?? "postgres", "-d", "postgres",
        "-v", "ON_ERROR_STOP=1", "-v", `role=${role}`, "-v", `db=${database}`, "-v", `pw=${decodeURIComponent(url.password)}`,
        "-q", "-f", file,
      ],
      { stdio: "inherit" },
    );
    if (result.error) throw new Error(`Could not start psql (${result.error.message}). Set PSQL to its full path.`);
    if (result.status !== 0) throw new Error("psql failed, nothing was changed.");
    console.log("✔ Done. Next: npm run db:setup");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
