/**
 * Better Auth configuration. A factory so the app (src/server/auth) and the
 * database scripts (scripts/db) build the same auth on their own connection.
 *
 * Accounts: visitors sign up with email + password and get the `customer` role;
 * staff (`editor`, `admin`) are only created by an admin and also sign in with a
 * username. Roles live in `permissions.ts`.
 */
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin, username } from "better-auth/plugins";

import * as schema from "../db/schema";
import { ac, roles } from "./permissions";

// Any Drizzle client built on our schema (the app's and the scripts' differ only in their pool).
type Database = Parameters<typeof drizzleAdapter>[0];

export function createAuth(db: Database) {
  return betterAuth({
    appName: "Mizemez Lezzet",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      autoSignIn: true,
      // There is no mail server yet, so addresses are not verified and there is no
      // self-service password reset: an admin sets a new password instead.
      requireEmailVerification: false,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    rateLimit: {
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-in/username": { window: 60, max: 5 },
        "/sign-up/email": { window: 60 * 10, max: 5 },
      },
    },
    disabledPaths: ["/is-username-available"],
    // Usernames belong to staff and are only set by an admin (admin API or scripts).
    // Nobody can claim one by signing up or editing their own profile, e.g. "admin".
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-up/email" && ctx.path !== "/update-user") return;
        const body = (ctx.body ?? {}) as Record<string, unknown>;
        if ("username" in body || "displayUsername" in body) {
          throw new APIError("BAD_REQUEST", { message: "Usernames are assigned by an administrator." });
        }
      }),
    },
    plugins: [
      username({ minUsernameLength: 3, maxUsernameLength: 30 }),
      admin({ ac, roles, defaultRole: "customer", adminRoles: ["admin"] }),
      // Must stay last: lets Server Actions set the session cookie.
      nextCookies(),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;
