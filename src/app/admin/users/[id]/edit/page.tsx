import { adminPageMetadata } from "@/i18n/admin/server";

import { UserEditView } from "@/features/users/components/UserEditView";
import { requireAdminPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.users.titles.edit);

export default async function UserEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage("/admin/users");
  const { id } = await params;
  return <UserEditView id={id} />;
}
