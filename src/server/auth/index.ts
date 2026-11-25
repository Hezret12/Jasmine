/**
 * The app's auth instance and its Data Access Layer: every admin page and every
 * Server Action that touches protected data calls one of the `require*` helpers
 * itself. Layouts and the proxy only add convenience, never protection.
 */
import "server-only";

import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { defaultLocale, isLocale, LOCALE_COOKIE } from "@/i18n/config";
import { homeForRole } from "@/lib/auth-routes";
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

/**
 * For admin pages: staff only. Signed-out visitors go to the sign-in screen; a
 * signed-in customer goes to their own account page, never into the admin.
 */
export async function requireStaffPage(next = "/admin/dashboard") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!isStaffRole(user.role)) {
    const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
    redirect(homeForRole(user.role, saved && isLocale(saved) ? saved : defaultLocale));
  }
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
