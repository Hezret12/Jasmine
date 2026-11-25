/** Request header the proxy sets on admin requests: the requested path and query. */
export const ADMIN_PATH_HEADER = "x-admin-path";

/** Where to return after sign-in: only admin paths, never another site. */
export function safeAdminPath(value: string | null | undefined): string | undefined {
  if (!value || !(value === "/admin" || value.startsWith("/admin/") || value.startsWith("/admin?"))) return undefined;
  if (value.startsWith("//") || value.includes("\\")) return undefined;
  return value;
}
