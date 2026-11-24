import { adminPageMetadata } from "@/i18n/admin/server";

import { CertificatesListView } from "@/features/certificates/components/CertificatesListView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.certificates.titles.list);

export default async function CertificatesAdminPage() {
  await requireStaffPage("/admin/certificates");
  return <CertificatesListView />;
}
