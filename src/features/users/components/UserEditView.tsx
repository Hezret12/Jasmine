"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UserXIcon } from "lucide-react";

import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NotFoundError, usersApi } from "@/features/users/api";
import { UserForm } from "@/features/users/components/UserForm";
import { useUser } from "@/features/users/hooks";
import type { UserFormValues } from "@/features/users/schemas";

export function UserFormSkeleton() {
  return (
    <div className="grid gap-6">
      {[0, 1].map((key) => (
        <div key={key} className="grid gap-5 rounded-xl border p-6">
          <Skeleton className="h-5 w-40" />
          <div className="grid gap-5 sm:grid-cols-2">
            {[0, 1, 2, 3].map((field) => (
              <div key={field} className="grid gap-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function UserNotFound() {
  return (
    <EmptyState
      icon={UserXIcon}
      title="User not found"
      description="This user may have been deleted or the link is incorrect."
      action={
        <Button asChild variant="outline">
          <Link href="/admin/users">Back to users</Link>
        </Button>
      }
    />
  );
}

export function UserEditView({ id }: { id: string }) {
  const router = useRouter();
  const { data: user, isLoading, error, refetch } = useUser(id);

  const handleSubmit = async (values: UserFormValues) => {
    try {
      await usersApi.update(id, values);
      toast.success("Changes saved", { description: `${values.firstName} ${values.lastName}'s profile was updated.` });
      router.push(`/admin/users/${id}`);
    } catch {
      toast.error("Couldn't save changes", { description: "Please try again." });
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader
        backHref={`/admin/users/${id}`}
        backLabel="User profile"
        title="Edit user"
        description={user ? `Update ${user.firstName} ${user.lastName}'s details and access.` : "Update details and access."}
      />
      {isLoading ? (
        <UserFormSkeleton />
      ) : error instanceof NotFoundError ? (
        <UserNotFound />
      ) : error || !user ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <UserForm
          mode="edit"
          defaultValues={{
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            role: user.role,
            status: user.status,
            requirePasswordChange: false,
          }}
          onSubmit={handleSubmit}
          onCancel={() => router.push(`/admin/users/${id}`)}
        />
      )}
    </div>
  );
}
