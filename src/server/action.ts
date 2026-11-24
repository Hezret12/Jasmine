/**
 * Shared plumbing for the admin's Server Actions: every action runs through
 * `staffAction` (or `adminAction`), which checks the session itself, turns
 * known failures into messages in the admin's language and never leaks an
 * internal error to the browser.
 */
import "server-only";

import { count, type SQL } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";

import type { ActionErrorCode, ActionResult } from "@/lib/action-result";
import type { ListPage } from "@/lib/types";
import { getAdminI18n } from "@/i18n/admin/server";
import { requireAdmin, requireStaff, UnauthorizedError, type SessionUser } from "@/server/auth";
import { db } from "@/server/db";
import { auditLog } from "@/server/db/schema";

/** A failure the user should see, with a message already in their language. */
export class ActionError extends Error {
  constructor(
    message: string,
    readonly code?: ActionErrorCode,
  ) {
    super(message);
  }
}

/** Postgres error codes we turn into messages. */
const UNIQUE_VIOLATION = "23505";
const FOREIGN_KEY_VIOLATION = "23503";

function pgCode(error: unknown): string | undefined {
  // drizzle wraps the driver error in `cause`.
  const candidates = [error, (error as { cause?: unknown })?.cause];
  for (const candidate of candidates) {
    const code = (candidate as { code?: unknown })?.code;
    if (typeof code === "string") return code;
  }
  return undefined;
}

async function failure(error: unknown, scope: string): Promise<{ ok: false; error: string; code?: ActionErrorCode }> {
  if (error instanceof ActionError) return { ok: false, error: error.message, code: error.code };
  const { t } = await getAdminI18n();
  if (error instanceof UnauthorizedError) return { ok: false, error: t.shell.errors.forbidden, code: "forbidden" };
  if (pgCode(error) === FOREIGN_KEY_VIOLATION) return { ok: false, error: t.shell.errors.inUse, code: "in_use" };
  console.error(`[${scope}]`, error);
  return { ok: false, error: t.shell.errors.generic };
}

type Guard = () => Promise<SessionUser>;

async function run<T>(guard: Guard, scope: string, body: (user: SessionUser) => Promise<T>): Promise<ActionResult<T>> {
  try {
    const user = await guard();
    return { ok: true, data: await body(user) };
  } catch (error) {
    return failure(error, scope);
  }
}

/** Runs `body` for a signed-in editor or administrator. */
export const staffAction = <T>(scope: string, body: (user: SessionUser) => Promise<T>) => run(requireStaff, scope, body);

/** Runs `body` for an administrator only. */
export const adminAction = <T>(scope: string, body: (user: SessionUser) => Promise<T>) => run(requireAdmin, scope, body);

export const isUniqueViolation = (error: unknown) => pgCode(error) === UNIQUE_VIOLATION;
export const isForeignKeyViolation = (error: unknown) => pgCode(error) === FOREIGN_KEY_VIOLATION;

/** `%` and `_` are wildcards in LIKE; a search for "50%" should find "50%". */
export const likePattern = (value: string) => `%${value.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;

const MAX_LIMIT = 100;

/** Validated `offset`/`limit` from the client. */
export function sliceOf(params: { offset: number; limit: number }) {
  const limit = Math.min(Math.max(Math.trunc(params.limit) || 1, 1), MAX_LIMIT);
  const offset = Math.max(Math.trunc(params.offset) || 0, 0);
  return { offset, limit };
}

/** Rows matching `where` in `table`. */
export async function countRows(table: PgTable, where?: SQL) {
  const [{ total }] = await db.select({ total: count() }).from(table).where(where);
  return total;
}

export function pageOf<T>(items: T[], total: number, offset: number): ListPage<T> {
  const next = offset + items.length;
  return { items, total, nextOffset: next < total && items.length > 0 ? next : null };
}

/** Records who changed what. Never fails the action it belongs to. */
export async function audit(user: SessionUser, action: string, entity: string, entityId: string | null, details?: Record<string, unknown>) {
  try {
    await db.insert(auditLog).values({ userId: user.id, action, entity, entityId, details });
  } catch (error) {
    console.error("[audit]", error);
  }
}
