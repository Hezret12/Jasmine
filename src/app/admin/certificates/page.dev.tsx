import type { Metadata } from "next";

import { CertificatesListView } from "@/features/certificates/components/CertificatesListView";

export const metadata: Metadata = { title: "Certificates" };

export default function CertificatesAdminPage() {
  return <CertificatesListView />;
}
