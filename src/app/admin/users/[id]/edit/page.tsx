import type { Metadata } from "next";

import { UserEditView } from "@/features/users/components/UserEditView";

export const metadata: Metadata = { title: "Edit user" };

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <UserEditView id={id} />;
}
