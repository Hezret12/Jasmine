/**
 * Certificates API — MOCK implementation with the contract of the future REST client.
 *
 *  - Public site (server components): `getPublicCertificates` → GET /certificates?public=true
 *  - Admin (client components): `certificatesApi.list/alerts/get/create/update/remove`
 *      → GET /certificates, GET /certificates/:id, POST /certificates, PATCH /certificates/:id, DELETE /certificates/:id
 *  - File upload: `certificatesApi.uploadFile` → POST /media (multipart) → { url, previewUrl? }
 */
import { mockResponse, paginate, simulateLatency } from "@/lib/mock";
import type { ListParams, Paginated } from "@/lib/types";
import { mockCertificates } from "@/features/certificates/mockData";
import type { CertificateFormValues } from "@/features/certificates/schemas";
import type { Certificate, CertificateFile, CertificateFilters } from "@/features/certificates/types";
import { certificateValidity, isCertificatePublic } from "@/features/certificates/utils";

/** Standard first, then the newest certificate of each standard. */
const byCodeThenNewest = (a: Certificate, b: Certificate) => a.code.localeCompare(b.code) || b.issuedAt.localeCompare(a.issuedAt);

/* ----------------------------------------------------------------------------
   Public site
   ---------------------------------------------------------------------------- */

export async function getPublicCertificates(): Promise<Certificate[]> {
  return mockCertificates.filter((certificate) => isCertificatePublic(certificate)).sort(byCodeThenNewest);
}

/* ----------------------------------------------------------------------------
   Admin
   ---------------------------------------------------------------------------- */

// In-memory copy so changes are visible while navigating the admin. Resets on reload.
let certificates: Certificate[] = [...mockCertificates];

export class CertificateNotFoundError extends Error {}

function toCertificate(id: string, values: CertificateFormValues): Certificate {
  if (!values.file) throw new Error("A certificate needs a file");
  return {
    id,
    status: values.status,
    code: values.code,
    number: values.number,
    issuer: values.issuer,
    issuedAt: values.issuedAt,
    expiresAt: values.noExpiry ? null : values.expiresAt,
    name: { ru: values.nameRu, tk: values.nameTk, en: values.nameEn },
    description: { ru: values.descriptionRu, tk: values.descriptionTk, en: values.descriptionEn },
    file: values.file,
  };
}

const SORTERS: Record<string, (certificate: Certificate) => string> = {
  code: (certificate) => `${certificate.code} ${certificate.issuedAt}`.toLowerCase(),
  status: (certificate) => certificate.status,
  // No expiry date sorts last.
  expiresAt: (certificate) => certificate.expiresAt ?? "9999-12-31",
};

export const certificatesApi = {
  async list(params: ListParams<CertificateFilters>): Promise<Paginated<Certificate>> {
    const search = params.search?.trim().toLowerCase();
    const status = params.filters?.status ?? "all";
    const validity = params.filters?.validity ?? "all";

    let result = certificates.filter(
      (certificate) =>
        (status === "all" || certificate.status === status) &&
        (validity === "all" || certificateValidity(certificate) === validity),
    );
    if (search) {
      result = result.filter((certificate) =>
        [certificate.code, certificate.number, certificate.issuer, certificate.name.ru, certificate.name.tk, certificate.name.en].some(
          (value) => value.toLowerCase().includes(search),
        ),
      );
    }

    const sortBy = SORTERS[params.sort?.id ?? "code"] ?? SORTERS.code;
    const factor = params.sort?.direction === "desc" ? -1 : 1;
    result = [...result].sort((a, b) => sortBy(a).localeCompare(sortBy(b)) * factor);

    return mockResponse(paginate(result, params.page, params.pageSize));
  },

  /** Published certificates that need attention: expiring soon, or expired and so hidden from the site. */
  async alerts(): Promise<{ expiring: Certificate[]; expired: Certificate[] }> {
    const published = certificates.filter((certificate) => certificate.status === "published");
    return mockResponse({
      expiring: published.filter((certificate) => certificateValidity(certificate) === "expiring"),
      expired: published.filter((certificate) => certificateValidity(certificate) === "expired"),
    });
  },

  async get(id: string): Promise<Certificate> {
    const certificate = certificates.find((item) => item.id === id);
    await simulateLatency();
    if (!certificate) throw new CertificateNotFoundError(`Certificate ${id} was not found`);
    return structuredClone(certificate);
  },

  async create(values: CertificateFormValues): Promise<Certificate> {
    const certificate = toCertificate(`crt-${Date.now().toString(36)}`, values);
    certificates = [certificate, ...certificates];
    return mockResponse(certificate, 900);
  },

  async update(id: string, values: CertificateFormValues): Promise<Certificate> {
    if (!certificates.some((item) => item.id === id)) throw new CertificateNotFoundError(`Certificate ${id} was not found`);
    const updated = toCertificate(id, values);
    certificates = certificates.map((item) => (item.id === id ? updated : item));
    return mockResponse(updated, 900);
  },

  async remove(id: string): Promise<void> {
    await simulateLatency();
    certificates = certificates.filter((item) => item.id !== id);
  },

  /**
   * Stores the certificate document and returns its file record. Mock: a `blob:` URL that
   * lives until the page reloads, like the rest of the in-memory admin data. The backend will
   * also render the first page of a PDF as `previewUrl`.
   */
  async uploadFile(file: File): Promise<CertificateFile> {
    const kind = file.type === "application/pdf" ? "pdf" : "image";
    return mockResponse({ url: URL.createObjectURL(file), name: file.name, kind, size: file.size }, 900);
  },
};
