/**
 * Roles and what they may do through Better Auth's admin API. Shared by the server
 * and the browser client, so it holds no secrets.
 *
 * - `admin`: staff with full access, including creating and managing accounts.
 * - `editor`: staff who edit the site content; cannot manage accounts.
 * - `customer`: a visitor who signed up; never reaches the admin.
 */
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements } from "better-auth/plugins/admin/access";

export const ac = createAccessControl(defaultStatements);

export const roles = {
  // Deliberately without impersonation: nobody needs to act as another user here.
  admin: ac.newRole({
    user: ["create", "list", "set-role", "ban", "delete", "set-password", "set-email", "get", "update"],
    session: ["list", "revoke", "delete"],
  }),
  editor: ac.newRole({ user: [], session: [] }),
  customer: ac.newRole({ user: [], session: [] }),
};

export type Role = keyof typeof roles;

export const STAFF_ROLES = ["admin", "editor"] as const satisfies readonly Role[];
export type StaffRole = (typeof STAFF_ROLES)[number];

export function isStaffRole(role: string | null | undefined): role is StaffRole {
  return (STAFF_ROLES as readonly string[]).includes(role ?? "");
}
