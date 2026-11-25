import "server-only";

import { desc, eq, sql } from "drizzle-orm";

import type { Locale } from "@/i18n/config";
import { db } from "@/server/db";
import { application, vacancy } from "@/server/db/schema";

export interface MyApplication {
  id: string;
  /** Vacancy title in the visitor's language; `null` for a general application. */
  vacancyTitle: string | null;
  status: (typeof application.$inferSelect)["status"];
  createdAt: Date;
}

/**
 * Applications the signed-in visitor sent, newest first. Always filtered by the
 * caller's own user id: a visitor only ever sees their own applications.
 */
export async function getMyApplications(userId: string, locale: Locale): Promise<MyApplication[]> {
  return db
    .select({
      id: application.id,
      // The vacancy's current title in this language; the saved (Russian) title if the vacancy is gone.
      vacancyTitle: sql<string | null>`coalesce(nullif(${vacancy.title}->>${locale}, ''), ${vacancy.title}->>'tk', ${application.vacancyTitle})`,
      status: application.status,
      createdAt: application.createdAt,
    })
    .from(application)
    .leftJoin(vacancy, eq(vacancy.id, application.vacancyId))
    .where(eq(application.userId, userId))
    .orderBy(desc(application.createdAt))
    .limit(50);
}
