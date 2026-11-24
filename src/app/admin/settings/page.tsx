import { adminPageMetadata } from "@/i18n/admin/server";

import { SettingsView } from "@/features/settings/components/SettingsView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.settings.title);

export default async function SettingsPage() {
  await requireStaffPage("/admin/settings");
  return <SettingsView />;
}
