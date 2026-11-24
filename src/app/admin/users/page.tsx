import { adminPageMetadata } from "@/i18n/admin/server";

import { UsersListView } from "@/features/users/components/UsersListView";
import { requireAdminPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.users.titles.list);

export default async function UsersPage() {
  await requireAdminPage("/admin/users");
  return <UsersListView />;
}
