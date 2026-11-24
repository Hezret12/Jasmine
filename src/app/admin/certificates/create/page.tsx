import { adminPageMetadata } from "@/i18n/admin/server";

import { CertificateCreateView } from "@/features/certificates/components/CertificateFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.certificates.titles.create);

export default async function CertificateCreatePage() {
  await requireStaffPage("/admin/certificates/create");
  return <CertificateCreateView />;
}
