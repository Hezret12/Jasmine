/**
 * The app's auth instance and its Data Access Layer: every admin page and every
 * Server Action that touches protected data calls one of the `require*` helpers
 * itself. Layouts and the proxy only add convenience, never protection.
 */
import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/server/db";
import { createAuth } from "@/server/auth/config";
import { isStaffRole, type Role } from "@/server/auth/permissions";

export const auth = createAuth(db);

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  username: string | null;
  role: Role;
}

/** The signed-in user, or `null`. Read once per request. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email, username, role } = session.user;
  return { id, name, email, username: username ?? null, role: (role ?? "customer") as Role };
});

export class UnauthorizedError extends Error {}

/** For admin pages: staff only. Everyone else goes to the sign-in screen. */
export async function requireStaffPage(next = "/admin/dashboard") {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** For admin pages that manage accounts. Editors get the dashboard instead. */
export async function requireAdminPage(next: string) {
  const user = await requireStaffPage(next);
  if (user.role !== "admin") redirect("/admin/dashboard");
  return user;
}

/** For Server Actions: throws instead of redirecting, so the caller can show an error. */
export async function requireStaff() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) throw new UnauthorizedError("Sign in with a staff account.");
  return user;
}

export async function requireAdmin() {
  const user = await requireStaff();
  if (user.role !== "admin") throw new UnauthorizedError("Only an administrator can do this.");
  return user;
}
