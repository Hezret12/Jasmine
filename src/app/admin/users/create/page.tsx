import { adminPageMetadata } from "@/i18n/admin/server";

import { UserCreateView } from "@/features/users/components/UserEditView";
import { requireAdminPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.users.titles.create);

export default async function UserCreatePage() {
  await requireAdminPage("/admin/users/create");
  return <UserCreateView />;
}
