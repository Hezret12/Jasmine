/**
 * Reading certificates from the database: the shape the admin and the site share
 * (`Certificate`), and the cached query of the public certificate sections.
 */
import "server-only";

import { asc, desc, eq, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { unstable_cache } from "next/cache";

import { withTurkmenFallback } from "@/lib/localized";

import { APP_TIMEZONE } from "@/lib/constants";
import { db } from "@/server/db";
import { certificate, media } from "@/server/db/schema";
import { mediaUrl } from "@/server/media";
import type { Certificate } from "@/features/certificates/types";

/** Cache tag of everything the site shows from the certificates. */
export const CERTIFICATES_TAG = "certificates";

/** Today in the company's time zone (`YYYY-MM-DD`), so validity flips at local midnight. */
export function todayInAppZone() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

const file = alias(media, "file");
const preview = alias(media, "preview");

export async function loadCertificates({
  where,
  orderBy = [asc(certificate.code), asc(certificate.issuedAt)],
  offset = 0,
  limit,
}: { where?: SQL; orderBy?: SQL[]; offset?: number; limit?: number } = {}): Promise<Certificate[]> {
  let query = db
    .select({ row: certificate, file, preview })
    .from(certificate)
    .innerJoin(file, eq(file.id, certificate.fileId))
    .leftJoin(preview, eq(preview.id, certificate.previewId))
    .where(where)
    .orderBy(...orderBy, asc(certificate.id))
    .offset(offset)
    .$dynamic();
  if (limit !== undefined) query = query.limit(limit);
  const rows = await query;
  return rows.map(({ row, file, preview }) => ({
    id: row.id,
    status: row.status,
    code: row.code,
    number: row.number,
    issuer: row.issuer,
    issuedAt: row.issuedAt,
    expiresAt: row.expiresAt,
    name: row.name,
    description: row.description,
    file: {
      url: mediaUrl(file),
      name: file.originalName,
      kind: file.mimeType === "application/pdf" ? "pdf" : "image",
      size: file.sizeBytes,
      ...(preview ? { previewUrl: mediaUrl(preview) } : {}),
    },
  }));
}

/** Published certificates by standard, newest of each first. Cached until they change in the admin. */
export const getPublicCertificates = unstable_cache(
  async () =>
    withTurkmenFallback(await loadCertificates({ where: eq(certificate.status, "published"), orderBy: [asc(certificate.code), desc(certificate.issuedAt)] })),
  ["certificates:published:v2"],
  { tags: [CERTIFICATES_TAG] },
);

