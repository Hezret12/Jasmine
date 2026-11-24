"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UserXIcon } from "lucide-react";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { NotFoundError, usersApi } from "@/features/users/api";
import { UserForm } from "@/features/users/components/UserForm";
import { useUser } from "@/features/users/hooks";
import type { UserFormValues } from "@/features/users/schemas";

function UserFormSkeleton() {
  return (
    <div className="grid gap-6">
      {[0, 1].map((key) => (
        <div key={key} className="grid gap-5 rounded-xl border bg-card p-6">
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

interface EditorProps {
  onDone: () => void;
  onSaved: () => void;
}

function UserCreate({ onDone, onSaved }: EditorProps) {
  const { t, fmt } = useAdminI18n();
  const c = t.users.create;

  const handleSubmit = async (values: UserFormValues) => {
    try {
      const user = await usersApi.create(values);
      toast.success(c.created, { description: fmt(c.createdText, { name: user.name, username: user.username ?? "" }) });
      onSaved();
      onDone();
    } catch (error) {
      toast.error(c.failed, { description: error instanceof Error ? error.message : c.failedText });
    }
  };

  return <UserForm mode="create" onSubmit={handleSubmit} onCancel={onDone} />;
}

function UserEdit({ id, onDone, onSaved }: EditorProps & { id: string }) {
  const { data: user, isLoading, error, refetch } = useUser(id);
  const { t, fmt } = useAdminI18n();
  const e = t.users.edit;

  const handleSubmit = async (values: UserFormValues) => {
    try {
      await usersApi.update(id, values);
      toast.success(e.saved, { description: fmt(e.savedText, { name: values.name }) });
      onSaved();
      onDone();
    } catch (error) {
      toast.error(e.saveFailed, { description: error instanceof Error ? error.message : t.shell.toasts.tryAgain });
    }
  };

  if (isLoading) return <UserFormSkeleton />;
  if (error instanceof NotFoundError) return <EmptyState icon={UserXIcon} title={e.notFoundTitle} description={e.notFoundText} />;
  if (error || !user) return <ErrorState onRetry={refetch} />;

  return (
    <UserForm
      mode="edit"
      defaultValues={{ name: user.name, username: user.username ?? "", email: user.email, role: user.role, status: user.status }}
      onSubmit={handleSubmit}
      onCancel={onDone}
    />
  );
}

const LIST_HREF = "/admin/users";

export function UserCreateView() {
  const router = useRouter();
  const { t } = useAdminI18n();
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.users.titles.list} title={t.users.titles.create} description={t.users.create.description} />
      <UserCreate onDone={() => router.push(LIST_HREF)} onSaved={() => router.refresh()} />
    </div>
  );
}

export function UserEditView({ id }: { id: string }) {
  const router = useRouter();
  const { t } = useAdminI18n();
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.users.titles.list} title={t.users.titles.edit} />
      <UserEdit id={id} onDone={() => router.push(LIST_HREF)} onSaved={() => router.refresh()} />
    </div>
  );
}
