/** Distributors shown on the contacts page, from the database (cached). */
import "server-only";

import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { withTurkmenFallback } from "@/lib/localized";

import { db } from "@/server/db";
import { distributor } from "@/server/db/schema";
import type { Distributor } from "@/features/distributors/types";

export const DISTRIBUTORS_TAG = "distributors";

export const getDistributors = unstable_cache(
  async (): Promise<Distributor[]> =>
    withTurkmenFallback(await db
      .select({ id: distributor.id, name: distributor.name, region: distributor.region, city: distributor.city, address: distributor.address, phone: distributor.phone })
      .from(distributor)
      .where(eq(distributor.status, "published"))
      .orderBy(asc(distributor.sortOrder), asc(distributor.name))),
  ["distributors:published:v2"],
  { tags: [DISTRIBUTORS_TAG] },
);
