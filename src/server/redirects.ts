/**
 * Old URLs. Addresses of articles and vacancies are now made automatically and never
 * change (see `server/slugs.ts`), but addresses renamed earlier keep answering with a
 * 301 to their new page, so old links and search rankings survive.
 */
import "server-only";

import { and, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { db } from "@/server/db";
import { slugRedirect } from "@/server/db/schema";

type Entity = (typeof slugRedirect.$inferInsert)["entity"];

export const REDIRECTS_TAG = "slug-redirects";

/** Where an old slug moved to, or `null`. */
export const findSlugRedirect = unstable_cache(
  async (entity: Entity, slug: string) => {
    const [row] = await db
      .select({ to: slugRedirect.toSlug })
      .from(slugRedirect)
      .where(and(eq(slugRedirect.entity, entity), eq(slugRedirect.fromSlug, slug)));
    return row?.to ?? null;
  },
  ["slug-redirect"],
  { tags: [REDIRECTS_TAG] },
);
