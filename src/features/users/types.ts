/** Every account role. Staff roles can be given in the admin; `customer` comes from signing up. */
export const USER_ROLES = ["admin", "editor", "customer"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const STAFF_ROLES = ["admin", "editor"] as const satisfies readonly UserRole[];

export const USER_STATUSES = ["active", "suspended"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

/** An account as the admin shows it. */
export interface User {
  id: string;
  name: string;
  /** Staff sign-in name; `null` for customers. */
  username: string | null;
  email: string;
  role: UserRole;
  /** `suspended` accounts cannot sign in. */
  status: UserStatus;
  createdAt: string;
}

export type UserFilters = {
  role: UserRole | "all";
  status: UserStatus | "all";
};
