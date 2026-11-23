import type { Metadata } from "next";

import { CertificateEditView } from "@/features/certificates/components/CertificateFormViews";

export const metadata: Metadata = { title: "Edit certificate" };

export default async function EditCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CertificateEditView id={id} />;
}
