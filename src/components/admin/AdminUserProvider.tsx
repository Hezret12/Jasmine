"use client";

import { createContext, useContext } from "react";

import type { Role } from "@/server/auth/permissions";

export interface AdminUser {
  name: string;
  email: string;
  username: string | null;
  role: Role;
}

const AdminUserContext = createContext<AdminUser | null>(null);

/**
 * The signed-in staff member, for display only (menu, hiding links an editor can't
 * use). Access itself is checked on the server by every page and action.
 */
export function AdminUserProvider({ user, children }: { user: AdminUser | null; children: React.ReactNode }) {
  return <AdminUserContext.Provider value={user}>{children}</AdminUserContext.Provider>;
}

export function useAdminUser() {
  return useContext(AdminUserContext);
}
