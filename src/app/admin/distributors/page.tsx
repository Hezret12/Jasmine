import { adminPageMetadata } from "@/i18n/admin/server";

import { DistributorsListView } from "@/features/distributors/components/DistributorsListView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.distributors.titles.list);

export default async function DistributorsPage() {
  await requireStaffPage("/admin/distributors");
  return <DistributorsListView />;
}
