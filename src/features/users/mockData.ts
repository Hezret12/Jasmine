import type { User } from "@/features/users/types";

/** Placeholder team until accounts come from the database. No passwords here: this file ships to the browser. */
export const mockUsers: User[] = [
  { id: "usr_001", firstName: "Example", lastName: "Admin", email: "admin@example.com", role: "admin", status: "active", createdAt: "2026-09-01T09:00:00Z" },
  { id: "usr_002", firstName: "Example", lastName: "Editor", email: "editor@example.com", role: "editor", status: "active", createdAt: "2026-09-02T09:00:00Z" },
];
