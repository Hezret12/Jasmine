import type { Option } from "@/lib/types";
import type { StatusConfig } from "@/components/shared/StatusBadge";
import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import { STAFF_ROLES, USER_ROLES, USER_STATUSES, type UserStatus } from "@/features/users/types";

type UsersText = AdminDictionary["users"];

export const roleOptions = (t: UsersText) => USER_ROLES.map((value) => ({ value, label: t.roles[value] }));

/** Roles an admin can give when creating an account: staff only, customers sign up themselves. */
export const staffRoleOptions = (t: UsersText) => STAFF_ROLES.map((value) => ({ value, label: t.roles[value] }));

export const statusOptions = (t: UsersText): Option<UserStatus>[] => USER_STATUSES.map((value) => ({ value, label: t.statuses[value] }));

export const statusConfig = (t: UsersText): Record<UserStatus, StatusConfig> => ({
  active: { label: t.statuses.active, variant: "success" },
  suspended: { label: t.statuses.suspended, variant: "destructive" },
});
