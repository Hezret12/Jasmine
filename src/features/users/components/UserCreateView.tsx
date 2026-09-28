"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/PageHeader";
import { usersApi } from "@/features/users/api";
import { UserForm } from "@/features/users/components/UserForm";
import type { UserFormValues } from "@/features/users/schemas";

export function UserCreateView() {
  const router = useRouter();

  const handleSubmit = async (values: UserFormValues) => {
    try {
      const user = await usersApi.create(values);
      toast.success("User created", { description: `${user.firstName} ${user.lastName} was added to the workspace.` });
      router.push("/admin/users");
    } catch {
      toast.error("Couldn't create user", { description: "Please review the form and try again." });
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader
        backHref="/admin/users"
        backLabel="Users"
        title="Add user"
        description="Create an account for a team member or customer."
      />
      <UserForm mode="create" onSubmit={handleSubmit} onCancel={() => router.push("/admin/users")} />
    </div>
  );
}
