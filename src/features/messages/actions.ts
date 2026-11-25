"use server";

/** Contact form messages in the admin: read, mark and delete. */
import { and, asc, desc, eq, or, sql, type SQL } from "drizzle-orm";

import type { ActionResult } from "@/lib/action-result";
import type { ListPage, ListParams } from "@/lib/types";
import { getAdminI18n } from "@/i18n/admin/server";
import { ActionError, audit, countRows, likePattern, pageOf, sliceOf, staffAction } from "@/server/action";
import { db } from "@/server/db";
import { contactMessage } from "@/server/db/schema";
import { MESSAGE_STATUSES, type ContactMessage, type MessageFilters, type MessageStatus } from "@/features/messages/types";

const isUuid = (value: string) => /^[0-9a-f-]{36}$/i.test(value);
const SORT = { name: contactMessage.name, status: contactMessage.status, createdAt: contactMessage.createdAt } as const;

type Row = typeof contactMessage.$inferSelect;
const toMessage = (row: Row): ContactMessage => ({
  id: row.id,
  name: row.name,
  email: row.email,
  phone: row.phone,
  message: row.message,
  locale: row.locale,
  status: row.status,
  createdAt: row.createdAt.toISOString(),
});

function filters(params: ListParams<MessageFilters>): SQL | undefined {
  const conditions: SQL[] = [];
  const status = params.filters?.status ?? "all";
  if (status !== "all" && (MESSAGE_STATUSES as readonly string[]).includes(status)) conditions.push(eq(contactMessage.status, status));
  const search = params.search?.trim();
  if (search) {
    const pattern = likePattern(search);
    conditions.push(
      or(
        sql`${contactMessage.name} ILIKE ${pattern}`,
        sql`${contactMessage.email} ILIKE ${pattern}`,
        sql`${contactMessage.phone} ILIKE ${pattern}`,
        sql`${contactMessage.message} ILIKE ${pattern}`,
      )!,
    );
  }
  return conditions.length ? and(...conditions) : undefined;
}

export async function listMessages(params: ListParams<MessageFilters>): Promise<ActionResult<ListPage<ContactMessage>>> {
  return staffAction("messages.list", async () => {
    const { offset, limit } = sliceOf(params);
    const where = filters(params);
    const column = SORT[(params.sort?.id ?? "createdAt") as keyof typeof SORT] ?? contactMessage.createdAt;
    const direction = params.sort ? params.sort.direction : "desc";
    const [total, rows] = await Promise.all([
      countRows(contactMessage, where),
      db
        .select()
        .from(contactMessage)
        .where(where)
        .orderBy(direction === "asc" ? asc(column) : desc(column), desc(contactMessage.id))
        .offset(offset)
        .limit(limit),
    ]);
    return pageOf(rows.map(toMessage), total, offset);
  });
}

export async function setMessageStatus(id: string, status: MessageStatus): Promise<ActionResult<ContactMessage>> {
  return staffAction("messages.status", async (user) => {
    const { t } = await getAdminI18n();
    if (!isUuid(id) || !MESSAGE_STATUSES.includes(status)) throw new ActionError(t.shell.errors.invalid, "invalid");
    const [row] = await db.update(contactMessage).set({ status }).where(eq(contactMessage.id, id)).returning();
    if (!row) throw new ActionError(t.shell.errors.notFound, "not_found");
    await audit(user, "message.status", "contact_message", id, { status });
    return toMessage(row);
  });
}

export async function removeMessage(id: string): Promise<ActionResult<null>> {
  return staffAction("messages.remove", async (user) => {
    const { t } = await getAdminI18n();
    if (!isUuid(id)) throw new ActionError(t.shell.errors.notFound, "not_found");
    const [row] = await db.delete(contactMessage).where(eq(contactMessage.id, id)).returning({ id: contactMessage.id });
    if (!row) throw new ActionError(t.shell.errors.notFound, "not_found");
    await audit(user, "message.delete", "contact_message", id);
    return null;
  });
}
