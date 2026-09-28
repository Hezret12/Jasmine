import type { Metadata } from "next";

import { UserDetailsView } from "@/features/users/components/UserDetailsView";

export const metadata: Metadata = { title: "User details" };

export default async function UserDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <UserDetailsView id={id} />;
}
