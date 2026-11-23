import type { Option } from "@/lib/types";
import type { StatusConfig } from "@/components/shared/StatusBadge";
import type { UserRole, UserStatus } from "@/features/users/types";

export const USER_ROLE_OPTIONS: Option<UserRole>[] = [
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
];

export const USER_ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  admin: "Full access, including users, applications and settings",
  editor: "Create and edit products, news and site content",
};

export const USER_STATUS_OPTIONS: Option<UserStatus>[] = [
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

export const USER_STATUS_CONFIG: Record<UserStatus, StatusConfig> = {
  active: { label: "Active", variant: "success" },
  suspended: { label: "Suspended", variant: "destructive" },
};

export function getUserRoleLabel(role: UserRole) {
  return USER_ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role;
}
