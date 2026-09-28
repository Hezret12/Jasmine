export const USER_ROLES = ["admin", "manager", "staff", "customer"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["active", "invited", "suspended", "inactive"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  location: string;
  ordersCount: number;
  totalSpent: number;
  createdAt: string;
  lastActiveAt: string | null;
}

export type UserFilters = {
  role: UserRole | "all";
  status: UserStatus | "all";
};
