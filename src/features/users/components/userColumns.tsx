import Link from "next/link";
import { PencilIcon, Trash2Icon } from "lucide-react";

import type { AdminI18n } from "@/components/admin/AdminI18nProvider";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { UserIdentity, UserRoleBadge, UserStatusBadge } from "@/features/users/components/UserBadges";
import type { User } from "@/features/users/types";

interface Options {
  onDelete: (user: User) => void;
  i18n: AdminI18n;
}

export function getUserColumns({ onDelete, i18n }: Options): DataTableColumn<User>[] {
  const { t, fmt, formatDate } = i18n;
  const c = t.users.columns;
  return [
    {
      id: "name",
      header: c.user,
      sortable: true,
      mobile: "primary",
      className: "min-w-64",
      cell: (user) => (
        <Link href={`/admin/users/${user.id}/edit`} className="block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
          <UserIdentity user={user} />
        </Link>
      ),
    },
    { id: "role", header: c.role, sortable: true, cell: (user) => <UserRoleBadge role={user.role} /> },
    { id: "status", header: c.status, sortable: true, cell: (user) => <UserStatusBadge status={user.status} /> },
    {
      id: "createdAt",
      header: c.joined,
      sortable: true,
      className: "hidden lg:table-cell",
      cell: (user) => <span className="text-muted-foreground">{formatDate(user.createdAt)}</span>,
    },
    {
      id: "actions",
      header: <span className="sr-only">{c.actions}</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (user) => (
        <RowActions
          label={fmt(t.shell.actions.actionsFor, { name: user.name })}
          actions={[
            { label: t.shell.actions.edit, icon: PencilIcon, href: `/admin/users/${user.id}/edit` },
            { label: t.shell.actions.delete, icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(user) },
          ]}
        />
      ),
    },
  ];
}
