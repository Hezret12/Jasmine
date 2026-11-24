/**
 * Creates an administrator account, in any environment (this is how production gets
 * its first admin). The password comes from ADMIN_PASSWORD so it never lands in the
 * shell history as an argument:
 *
 *   ADMIN_PASSWORD=… npm run db:create-admin -- --username mizemez --email admin@mizemez.com --name "Mizemez"
 */
import { parseArgs } from "node:util";

import { createStaffAccount } from "./accounts";
import { connect, run } from "./lib";

run(async () => {
  const { values } = parseArgs({
    options: { username: { type: "string" }, email: { type: "string" }, name: { type: "string" } },
  });
  const { username, email } = values;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !email) throw new Error("Pass --username and --email (and optionally --name).");
  if (!password || password.length < 12) throw new Error("Set ADMIN_PASSWORD to a password of at least 12 characters.");

  const { db, close } = connect();
  try {
    await createStaffAccount(db, { name: values.name ?? username, username, email, password, role: "admin" });
    console.log(`✔ Administrator "${username}" created. Sign in at /login.`);
  } finally {
    await close();
  }
});
