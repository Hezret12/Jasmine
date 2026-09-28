import Link from "next/link";
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { formatCurrency, formatDate } from "@/lib/format";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { UserIdentity, UserRoleBadge, UserStatusBadge } from "@/features/users/components/UserBadges";
import type { User } from "@/features/users/types";

interface Options {
  onDelete: (user: User) => void;
}

export function getUserColumns({ onDelete }: Options): DataTableColumn<User>[] {
  return [
    {
      id: "firstName",
      header: "User",
      sortable: true,
      mobile: "primary",
      className: "min-w-64",
      cell: (user) => (
        <Link href={`/admin/users/${user.id}`} className="block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
          <UserIdentity user={user} />
        </Link>
      ),
    },
    { id: "role", header: "Role", sortable: true, cell: (user) => <UserRoleBadge role={user.role} /> },
    { id: "status", header: "Status", sortable: true, cell: (user) => <UserStatusBadge status={user.status} /> },
    {
      id: "totalSpent",
      header: "Spent",
      sortable: true,
      className: "hidden text-right xl:table-cell",
      cell: (user) => <span className="tabular-nums">{user.role === "customer" ? formatCurrency(user.totalSpent) : "—"}</span>,
    },
    {
      id: "createdAt",
      header: "Joined",
      sortable: true,
      className: "hidden lg:table-cell",
      cell: (user) => <span className="text-muted-foreground">{formatDate(user.createdAt)}</span>,
    },
    {
      id: "lastActiveAt",
      header: "Last active",
      className: "hidden lg:table-cell",
      cell: (user) => (
        <span className="text-muted-foreground">{user.lastActiveAt ? formatDate(user.lastActiveAt, "dateTime") : "Never"}</span>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (user) => (
        <RowActions
          label={`Actions for ${user.firstName} ${user.lastName}`}
          actions={[
            { label: "View profile", icon: EyeIcon, href: `/admin/users/${user.id}` },
            { label: "Edit", icon: PencilIcon, href: `/admin/users/${user.id}/edit` },
            { label: "Delete", icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(user) },
          ]}
        />
      ),
    },
  ];
}
