/** Where people land around signing in. Shared by server pages and client forms. */

/** Staff go to the admin, customers to their account page. */
export function homeForRole(role: string | null | undefined, locale: string) {
  return role === "admin" || role === "editor" ? "/admin/dashboard" : `/${locale}/account`;
}

/** Accepts only same-site paths, so `?next=` can never send someone to another site. */
export function safeNextPath(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : null;
}
