import { adminPageMetadata } from "@/i18n/admin/server";

import { CertificateEditView } from "@/features/certificates/components/CertificateFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.certificates.titles.edit);

export default async function CertificateEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaffPage("/admin/certificates");
  const { id } = await params;
  return <CertificateEditView id={id} />;
}
