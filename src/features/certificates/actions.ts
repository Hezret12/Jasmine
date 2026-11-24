"use server";

/**
 * Certificates in the admin, straight from the database. Every action checks the
 * session itself, validates its input again on the server and refreshes the public
 * certificate sections after a change.
 */
import { and, asc, desc, eq, gt, gte, isNull, lt, lte, or, sql, type SQL } from "drizzle-orm";
import { updateTag } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import type { ListPage, ListParams } from "@/lib/types";
import { getAdminI18n } from "@/i18n/admin/server";
import { ActionError, audit, countRows, likePattern, pageOf, sliceOf, staffAction } from "@/server/action";
import { db } from "@/server/db";
import { certificate } from "@/server/db/schema";
import { deleteUnusedMedia, resolveMediaUrl, UnknownMediaError } from "@/server/media";
import { EXPIRING_SOON_DAYS } from "@/features/certificates/constants";
import { CERTIFICATES_TAG, loadCertificates, todayInAppZone } from "@/features/certificates/data";
import { createCertificateFormSchema, type CertificateFormValues } from "@/features/certificates/schemas";
import type { Certificate, CertificateFilters } from "@/features/certificates/types";
import { certificateValidity } from "@/features/certificates/utils";

const texts = async () => (await getAdminI18n()).t;

/** `YYYY-MM-DD` plus `days`. */
function addDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** The same rule as `certificateValidity`, as SQL: valid through the expiry date, flagged 60 days before. */
function validityCondition(validity: CertificateFilters["validity"]): SQL | undefined {
  const today = todayInAppZone();
  const soon = addDays(today, EXPIRING_SOON_DAYS);
  if (validity === "expired") return lt(certificate.expiresAt, today);
  if (validity === "expiring") return and(gte(certificate.expiresAt, today), lte(certificate.expiresAt, soon));
  if (validity === "valid") return or(isNull(certificate.expiresAt), gt(certificate.expiresAt, soon));
  return undefined;
}

function filtersOf(params: ListParams<CertificateFilters>): SQL | undefined {
  const conditions: SQL[] = [];
  const { status = "all", validity = "all" } = params.filters ?? {};
  if (status !== "all") conditions.push(eq(certificate.status, status));
  const byValidity = validityCondition(validity);
  if (byValidity) conditions.push(byValidity);
  const search = params.search?.trim();
  if (search) {
    const pattern = likePattern(search);
    conditions.push(
      or(
        sql`${certificate.code} ILIKE ${pattern}`,
        sql`${certificate.number} ILIKE ${pattern}`,
        sql`${certificate.issuer} ILIKE ${pattern}`,
        sql`${certificate.name}->>'ru' ILIKE ${pattern}`,
        sql`${certificate.name}->>'tk' ILIKE ${pattern}`,
        sql`${certificate.name}->>'en' ILIKE ${pattern}`,
      )!,
    );
  }
  return conditions.length ? and(...conditions) : undefined;
}

const SORT = {
  code: [certificate.code, certificate.issuedAt],
  status: [certificate.status],
  // No expiry date sorts last.
  expiresAt: [sql`coalesce(${certificate.expiresAt}, '9999-12-31')`],
} as const;

export async function listCertificates(params: ListParams<CertificateFilters>): Promise<ActionResult<ListPage<Certificate>>> {
  return staffAction("certificates.list", async () => {
    const { offset, limit } = sliceOf(params);
    const where = filtersOf(params);
    const columns = SORT[(params.sort?.id ?? "code") as keyof typeof SORT] ?? SORT.code;
    const direction = params.sort?.direction === "desc" ? desc : asc;
    const [total, items] = await Promise.all([
      countRows(certificate, where),
      loadCertificates({ where, orderBy: columns.map((column) => direction(column)), offset, limit }),
    ]);
    return pageOf(items, total, offset);
  });
}

/** Published certificates that need attention: expiring soon, or expired and so hidden from the site. */
export async function getCertificateAlerts(): Promise<ActionResult<{ expiring: Certificate[]; expired: Certificate[] }>> {
  return staffAction("certificates.alerts", async () => {
    const today = todayInAppZone();
    const soon = addDays(today, EXPIRING_SOON_DAYS);
    const flagged = await loadCertificates({
      where: and(eq(certificate.status, "published"), lte(certificate.expiresAt, soon)),
      orderBy: [asc(certificate.expiresAt)],
    });
    return {
      expiring: flagged.filter((item) => certificateValidity(item, today) === "expiring"),
      expired: flagged.filter((item) => certificateValidity(item, today) === "expired"),
    };
  });
}

export async function getCertificate(id: string): Promise<ActionResult<Certificate>> {
  return staffAction("certificates.get", async () => {
    const t = await texts();
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new ActionError(t.certificates.views.notFoundText, "not_found");
    const [item] = await loadCertificates({ where: eq(certificate.id, id), limit: 1 });
    if (!item) throw new ActionError(t.certificates.views.notFoundText, "not_found");
    return item;
  });
}

async function parse(input: CertificateFormValues) {
  const t = await texts();
  const parsed = createCertificateFormSchema(t.certificates.validation).safeParse(input);
  if (!parsed.success || !parsed.data.file) throw new ActionError(parsed.error?.issues[0]?.message ?? t.certificates.validation.file, "invalid");
  return { values: parsed.data, file: parsed.data.file, t };
}

function columnsOf(values: CertificateFormValues) {
  return {
    status: values.status,
    code: values.code.trim(),
    number: values.number.trim(),
    issuer: values.issuer.trim(),
    issuedAt: values.issuedAt,
    expiresAt: values.noExpiry ? null : values.expiresAt,
    name: { ru: values.nameRu, tk: values.nameTk, en: values.nameEn },
    description: { ru: values.descriptionRu, tk: values.descriptionTk, en: values.descriptionEn },
  };
}

async function fileError(error: unknown): Promise<never> {
  if (error instanceof UnknownMediaError) throw new ActionError((await texts()).certificates.validation.file, "invalid");
  throw error;
}

export async function createCertificate(input: CertificateFormValues): Promise<ActionResult<Certificate>> {
  return staffAction("certificates.create", async (user) => {
    const { values, file } = await parse(input);
    const id = await db
      .transaction(async (tx) => {
        const fileId = await resolveMediaUrl(tx, file.url, user.id);
        const previewId = file.previewUrl ? await resolveMediaUrl(tx, file.previewUrl, user.id) : null;
        const [row] = await tx.insert(certificate).values({ ...columnsOf(values), fileId, previewId }).returning({ id: certificate.id });
        return row.id;
      })
      .catch(fileError);
    await audit(user, "certificate.create", "certificate", id, { code: values.code });
    updateTag(CERTIFICATES_TAG);
    const [item] = await loadCertificates({ where: eq(certificate.id, id), limit: 1 });
    return item;
  });
}

export async function updateCertificate(id: string, input: CertificateFormValues): Promise<ActionResult<Certificate>> {
  return staffAction("certificates.update", async (user) => {
    const { values, file, t } = await parse(input);
    const [current] = await db
      .select({ fileId: certificate.fileId, previewId: certificate.previewId })
      .from(certificate)
      .where(eq(certificate.id, id))
      .catch(() => []);
    if (!current) throw new ActionError(t.certificates.views.notFoundText, "not_found");

    const ids = await db
      .transaction(async (tx) => {
        const fileId = await resolveMediaUrl(tx, file.url, user.id);
        // A new document needs a new preview; the old one belonged to the old file.
        const previewId = file.previewUrl ? await resolveMediaUrl(tx, file.previewUrl, user.id) : fileId === current.fileId ? current.previewId : null;
        await tx.update(certificate).set({ ...columnsOf(values), fileId, previewId }).where(eq(certificate.id, id));
        return { fileId, previewId };
      })
      .catch(fileError);

    await deleteUnusedMedia([current.fileId !== ids.fileId ? current.fileId : null, current.previewId !== ids.previewId ? current.previewId : null]);
    await audit(user, "certificate.update", "certificate", id, { code: values.code });
    updateTag(CERTIFICATES_TAG);
    const [item] = await loadCertificates({ where: eq(certificate.id, id), limit: 1 });
    return item;
  });
}

export async function removeCertificate(id: string): Promise<ActionResult<null>> {
  return staffAction("certificates.remove", async (user) => {
    const t = await texts();
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new ActionError(t.certificates.views.notFoundText, "not_found");
    const [row] = await db.delete(certificate).where(eq(certificate.id, id)).returning({ fileId: certificate.fileId, previewId: certificate.previewId });
    if (!row) throw new ActionError(t.certificates.views.notFoundText, "not_found");
    await deleteUnusedMedia([row.fileId, row.previewId]);
    await audit(user, "certificate.delete", "certificate", id);
    updateTag(CERTIFICATES_TAG);
    return null;
  });
}
