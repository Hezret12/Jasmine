import type { Metadata } from "next";

import { CertificateCreateView } from "@/features/certificates/components/CertificateFormViews";

export const metadata: Metadata = { title: "New certificate" };

export default function CreateCertificatePage() {
  return <CertificateCreateView />;
}
