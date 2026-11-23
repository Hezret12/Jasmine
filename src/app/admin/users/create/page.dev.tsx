import type { Metadata } from "next";

import { UserCreateView } from "@/features/users/components/UserCreateView";

export const metadata: Metadata = { title: "Add user" };

export default function CreateUserPage() {
  return <UserCreateView />;
}
