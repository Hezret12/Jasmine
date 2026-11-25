import { adminPageMetadata } from "@/i18n/admin/server";

import { DistributorCreateView } from "@/features/distributors/components/DistributorFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.distributors.titles.create);

export default async function CreateDistributorPage() {
  await requireStaffPage("/admin/distributors/create");
  return <DistributorCreateView />;
}
