"use server";

/**
 * Account management for the admin. Every action checks that the caller is an
 * administrator, validates its input again on the server and returns a result
 * object (errors thrown from Server Actions lose their message in production).
 *
 * Reads go straight to the database; writes go through Better Auth's admin API,
 * which hashes passwords and revokes sessions of suspended accounts.
 */
import { and, asc, count, desc, eq, ilike, ne, or, type SQL } from "drizzle-orm";
import { headers } from "next/headers";

import type { ListPage, ListParams } from "@/lib/types";
import { likePattern, pageOf, sliceOf } from "@/server/action";
import { getAdminI18n } from "@/i18n/admin/server";
import { auth, requireAdmin, UnauthorizedError } from "@/server/auth";
import { db } from "@/server/db";
import { user as userTable } from "@/server/db/schema";
import { createUserFormSchema, type UserFormValues } from "@/features/users/schemas";
import { STAFF_ROLES, type User, type UserFilters } from "@/features/users/types";

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string; notFound?: boolean };

type Row = typeof userTable.$inferSelect;

function toUser(row: Row): User {
  return {
    id: row.id,
    name: row.name,
    username: row.displayUsername ?? row.username,
    email: row.email,
    role: row.role,
    status: row.banned ? "suspended" : "active",
    createdAt: row.createdAt.toISOString(),
  };
}

/** The admin's texts for this module, so every message comes back in their language. */
const texts = async () => (await getAdminI18n()).t.users;

async function failure(error: unknown): Promise<{ ok: false; error: string }> {
  const { errors } = await texts();
  if (error instanceof UnauthorizedError) return { ok: false, error: errors.forbidden };
  const message = error instanceof Error ? error.message : "";
  // Unique violations from the database, or Better Auth's "already exists".
  if (/user_email_unique|already exists/i.test(message)) return { ok: false, error: errors.emailTaken };
  if (/user_username_unique|username is already taken/i.test(message)) return { ok: false, error: errors.usernameTaken };
  console.error("[users]", error);
  return { ok: false, error: errors.generic };
}

const SORT_COLUMNS = {
  name: userTable.name,
  role: userTable.role,
  status: userTable.banned,
  createdAt: userTable.createdAt,
} as const;

export async function listUsers(params: ListParams<UserFilters>): Promise<ActionResult<ListPage<User>>> {
  try {
    await requireAdmin();
    const conditions: SQL[] = [];
    const search = params.search?.trim();
    if (search) {
      const pattern = likePattern(search);
      conditions.push(or(ilike(userTable.name, pattern), ilike(userTable.email, pattern), ilike(userTable.username, pattern))!);
    }
    const { role = "all", status = "all" } = params.filters ?? {};
    if (role !== "all") conditions.push(eq(userTable.role, role));
    if (status !== "all") conditions.push(eq(userTable.banned, status === "suspended"));
    const where = conditions.length ? and(...conditions) : undefined;

    const { offset, limit } = sliceOf(params);
    const [{ total }] = await db.select({ total: count() }).from(userTable).where(where);

    const column = SORT_COLUMNS[(params.sort?.id ?? "createdAt") as keyof typeof SORT_COLUMNS] ?? userTable.createdAt;
    const order = params.sort?.direction === "asc" ? asc(column) : desc(column);
    const rows = await db
      .select()
      .from(userTable)
      .where(where)
      .orderBy(order, asc(userTable.id))
      .limit(limit)
      .offset(offset);

    return { ok: true, data: pageOf(rows.map(toUser), total, offset) };
  } catch (error) {
    return await failure(error);
  }
}

export async function getUser(id: string): Promise<ActionResult<User>> {
  try {
    await requireAdmin();
    const [row] = await db.select().from(userTable).where(eq(userTable.id, id));
    return row ? { ok: true, data: toUser(row) } : { ok: false, error: (await texts()).errors.notFound, notFound: true };
  } catch (error) {
    return await failure(error);
  }
}

async function usernameTaken(username: string, exceptId?: string) {
  const conditions = [eq(userTable.username, username.toLowerCase())];
  if (exceptId) conditions.push(ne(userTable.id, exceptId));
  const [{ n }] = await db.select({ n: count() }).from(userTable).where(and(...conditions));
  return n > 0;
}

/** Active administrators other than `exceptId`, so the last one can never lock everyone out. */
async function otherActiveAdmins(exceptId: string) {
  const [{ n }] = await db
    .select({ n: count() })
    .from(userTable)
    .where(and(eq(userTable.role, "admin"), eq(userTable.banned, false), ne(userTable.id, exceptId)));
  return n;
}

export async function createUser(input: UserFormValues): Promise<ActionResult<User>> {
  try {
    await requireAdmin();
    const t = await texts();
    const parsed = createUserFormSchema("create", t.validation).safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? t.validation.checkForm };
    const values = parsed.data;
    if (await usernameTaken(values.username)) return { ok: false, error: t.errors.usernameTaken };

    const role = values.role as (typeof STAFF_ROLES)[number];
    const created = await auth.api.createUser({
      headers: await headers(),
      body: {
        name: values.name,
        email: values.email,
        password: values.password,
        role,
        data: { username: values.username.toLowerCase(), displayUsername: values.username, emailVerified: true },
      },
    });
    if (values.status === "suspended") {
      await auth.api.banUser({ headers: await headers(), body: { userId: created.user.id } });
    }
    const [row] = await db.select().from(userTable).where(eq(userTable.id, created.user.id));
    return { ok: true, data: toUser(row) };
  } catch (error) {
    return await failure(error);
  }
}

export async function updateUser(id: string, input: UserFormValues): Promise<ActionResult<User>> {
  try {
    const me = await requireAdmin();
    const t = await texts();
    const parsed = createUserFormSchema("edit", t.validation).safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? t.validation.checkForm };
    const values = parsed.data;

    const [current] = await db.select().from(userTable).where(eq(userTable.id, id));
    if (!current) return { ok: false, error: t.errors.notFound, notFound: true };

    const losingAdmin = current.role === "admin" && (values.role !== "admin" || values.status === "suspended");
    if (id === me.id && (values.role !== current.role || values.status === "suspended")) {
      return { ok: false, error: t.errors.selfChange };
    }
    if (losingAdmin && (await otherActiveAdmins(id)) === 0) {
      return { ok: false, error: t.errors.lastAdmin };
    }
    if (values.username && (await usernameTaken(values.username, id))) return { ok: false, error: t.errors.usernameTaken };

    const requestHeaders = await headers();
    await auth.api.adminUpdateUser({
      headers: requestHeaders,
      body: {
        userId: id,
        data: {
          name: values.name,
          email: values.email,
          username: values.username ? values.username.toLowerCase() : null,
          displayUsername: values.username || null,
        },
      },
    });
    if (values.role !== current.role) {
      await auth.api.setRole({ headers: requestHeaders, body: { userId: id, role: values.role } });
    }
    const suspended = values.status === "suspended";
    if (suspended !== current.banned) {
      if (suspended) await auth.api.banUser({ headers: requestHeaders, body: { userId: id } });
      else await auth.api.unbanUser({ headers: requestHeaders, body: { userId: id } });
    }
    if (values.password) {
      await auth.api.setUserPassword({ headers: requestHeaders, body: { userId: id, newPassword: values.password } });
      // A new password signs the account out everywhere.
      await auth.api.revokeUserSessions({ headers: requestHeaders, body: { userId: id } });
    }

    const [row] = await db.select().from(userTable).where(eq(userTable.id, id));
    return { ok: true, data: toUser(row) };
  } catch (error) {
    return await failure(error);
  }
}

export async function removeUser(id: string): Promise<ActionResult<null>> {
  try {
    const me = await requireAdmin();
    const t = await texts();
    if (id === me.id) return { ok: false, error: t.errors.selfDelete };
    const [current] = await db.select({ role: userTable.role }).from(userTable).where(eq(userTable.id, id));
    if (!current) return { ok: false, error: t.errors.notFound, notFound: true };
    if (current.role === "admin" && (await otherActiveAdmins(id)) === 0) {
      return { ok: false, error: t.errors.lastAdmin };
    }
    await auth.api.removeUser({ headers: await headers(), body: { userId: id } });
    return { ok: true, data: null };
  } catch (error) {
    return await failure(error);
  }
}
