import { adminPageMetadata } from "@/i18n/admin/server";

import { DistributorEditView } from "@/features/distributors/components/DistributorFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.distributors.titles.edit);

export default async function EditDistributorPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaffPage("/admin/distributors");
  const { id } = await params;
  return <DistributorEditView id={id} />;
}
