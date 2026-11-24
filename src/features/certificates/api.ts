/**
 * Certificates API for the admin's client components: thin wrappers over the Server
 * Actions in `actions.ts`. The public site reads certificates from `data.ts` instead.
 */
import { unwrap } from "@/lib/action-result";
import type { ListParams } from "@/lib/types";
import { uploadAdminFile } from "@/lib/upload";
import {
  createCertificate,
  getCertificate,
  listCertificates,
  removeCertificate,
  updateCertificate,
} from "@/features/certificates/actions";
import type { CertificateFormValues } from "@/features/certificates/schemas";
import type { CertificateFile, CertificateFilters } from "@/features/certificates/types";

export const certificatesApi = {
  list: (params: ListParams<CertificateFilters>) => unwrap(listCertificates(params)),
  get: (id: string) => unwrap(getCertificate(id)),
  create: (values: CertificateFormValues) => unwrap(createCertificate(values)),
  update: (id: string, values: CertificateFormValues) => unwrap(updateCertificate(id, values)),
  remove: (id: string) => unwrap(removeCertificate(id)),
  /** Stores the certificate document. PDFs are previewed in the browser, so no preview image is made. */
  async uploadFile(file: File): Promise<CertificateFile> {
    const stored = await uploadAdminFile(file, "document");
    return { url: stored.url, name: stored.name, kind: stored.mimeType === "application/pdf" ? "pdf" : "image", size: stored.size };
  },
};
