import type { Option } from "@/lib/types";
import type { StatusConfig } from "@/components/shared/StatusBadge";
import type { UserRole, UserStatus } from "@/features/users/types";

export const USER_ROLE_OPTIONS: Option<UserRole>[] = [
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

export const USER_ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  admin: "Full access, including team members and settings",
  editor: "Create and edit products, news and site content",
  viewer: "Read-only access to the admin",
};

export const USER_STATUS_OPTIONS: Option<UserStatus>[] = [
  { value: "active", label: "Active" },
  { value: "invited", label: "Invited" },
  { value: "suspended", label: "Suspended" },
  { value: "inactive", label: "Inactive" },
];

export const USER_STATUS_CONFIG: Record<UserStatus, StatusConfig> = {
  active: { label: "Active", variant: "success" },
  invited: { label: "Invited", variant: "info" },
  suspended: { label: "Suspended", variant: "destructive" },
  inactive: { label: "Inactive", variant: "neutral" },
};

export function getUserRoleLabel(role: UserRole) {
  return USER_ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role;
}
