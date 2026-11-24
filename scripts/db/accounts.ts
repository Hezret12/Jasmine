/** Creates staff accounts from the command line (seed and `npm run db:create-admin`). */
import { eq, or } from "drizzle-orm";

import { createAuth } from "../../src/server/auth/config";
import type { StaffRole } from "../../src/server/auth/permissions";
import { connect, schema } from "./lib";

type Db = ReturnType<typeof connect>["db"];

interface StaffAccount {
  name: string;
  username: string;
  email: string;
  password: string;
  role: StaffRole;
}

/**
 * Signs the account up through Better Auth (so the password is hashed the way sign-in
 * expects), then gives it its staff role and username, which sign-up can never set.
 */
export async function createStaffAccount(db: Db, account: StaffAccount) {
  const existing = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(or(eq(schema.user.email, account.email.toLowerCase()), eq(schema.user.username, account.username.toLowerCase())));
  if (existing.length > 0) throw new Error(`An account with the email ${account.email} or username ${account.username} already exists.`);

  const auth = createAuth(db);
  const { user } = await auth.api.signUpEmail({
    body: { name: account.name, email: account.email, password: account.password },
  });
  await db
    .update(schema.user)
    .set({
      role: account.role,
      emailVerified: true,
      username: account.username.toLowerCase(),
      displayUsername: account.username,
    })
    .where(eq(schema.user.id, user.id));
  // Sign-up opens a session; a script has no use for it.
  await db.delete(schema.session).where(eq(schema.session.userId, user.id));
  return user.id;
}
