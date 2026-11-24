import { adminPageMetadata } from "@/i18n/admin/server";

import { DashboardView } from "@/features/dashboard/components/DashboardView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.dashboard.title);

export default async function DashboardPage() {
  await requireStaffPage("/admin/dashboard");
  return <DashboardView />;
}
