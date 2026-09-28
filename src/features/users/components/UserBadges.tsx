import { ShieldCheckIcon } from "lucide-react";

import { StatusBadge } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { USER_STATUS_CONFIG, getUserRoleLabel } from "@/features/users/constants";
import type { User, UserRole, UserStatus } from "@/features/users/types";

export function UserStatusBadge({ status }: { status: UserStatus }) {
  return <StatusBadge status={status} config={USER_STATUS_CONFIG} />;
}

export function UserRoleBadge({ role }: { role: UserRole }) {
  return (
    <Badge variant={role === "customer" ? "outline" : "brand"}>
      {role === "admin" && <ShieldCheckIcon />}
      {getUserRoleLabel(role)}
    </Badge>
  );
}

export function UserIdentity({ user }: { user: Pick<User, "firstName" | "lastName" | "email"> }) {
  const name = `${user.firstName} ${user.lastName}`;
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar name={name} className="size-9" />
      <div className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{name}</span>
        <span className="truncate text-xs text-muted-foreground">{user.email}</span>
      </div>
    </div>
  );
}
