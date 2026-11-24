"use client";

import { ShieldCheckIcon } from "lucide-react";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { statusConfig } from "@/features/users/constants";
import type { User, UserRole, UserStatus } from "@/features/users/types";

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const { t } = useAdminI18n();
  return <StatusBadge status={status} config={statusConfig(t.users)} />;
}

export function UserRoleBadge({ role }: { role: UserRole }) {
  const { t } = useAdminI18n();
  return (
    <Badge variant={role === "admin" ? "brand" : role === "editor" ? "outline" : "neutral"}>
      {role === "admin" && <ShieldCheckIcon />}
      {t.users.roles[role]}
    </Badge>
  );
}

export function UserIdentity({ user }: { user: Pick<User, "name" | "username" | "email"> }) {
  const { name } = user;
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar name={name} className="size-9" />
      <div className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{name}</span>
        <span className="truncate text-xs text-muted-foreground">
          {user.username ? `@${user.username} · ` : ""}
          {user.email}
        </span>
      </div>
    </div>
  );
}
