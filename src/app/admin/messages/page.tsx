import { adminPageMetadata } from "@/i18n/admin/server";

import { MessagesListView } from "@/features/messages/components/MessagesListView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.messages.title);

export default async function MessagesPage() {
  await requireStaffPage("/admin/messages");
  return <MessagesListView />;
}
