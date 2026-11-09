/** Signed-in user shown in the admin header until real authentication exists. */
export const currentUser = {
  id: "usr_001",
  name: "Mizemez Admin",
  email: "admin@mizemez.com",
  role: "admin",
  roleLabel: "Administrator",
} as const;

export type AccountRole = "admin" | "user";

/**
 * Accounts accepted by the mock login (any other combination shows the error state).
 * Admins land in the admin panel; regular users go back to the website.
 */
export const DEMO_ACCOUNTS = [
  { role: "admin", email: "admin@mizemez.com", password: "Password123" },
  { role: "user", email: "user@mizemez.com", password: "Password123" },
] as const satisfies readonly { role: AccountRole; email: string; password: string }[];
