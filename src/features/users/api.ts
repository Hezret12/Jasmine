/**
 * Users API — MOCK implementation.
 *
 * Every function has the signature the real REST client will have. To connect
 * the backend, replace each body with an `apiClient` call, e.g.
 *
 *   list: (params) => apiClient<Paginated<User>>("/users", { params: toQuery(params) }),
 *   get:  (id) => apiClient<User>(`/users/${id}`),
 *
 * Hooks and pages keep working unchanged.
 */
import { mockResponse, queryCollection, simulateLatency } from "@/lib/mock";
import type { ListParams, Paginated } from "@/lib/types";
import { mockUsers } from "@/features/users/mockData";
import type { UserFormValues } from "@/features/users/schemas";
import type { User, UserFilters } from "@/features/users/types";

// In-memory copy so create/edit/delete are reflected while navigating. Resets on reload.
let users: User[] = [...mockUsers];

export class NotFoundError extends Error {}

function toUser(values: UserFormValues, base?: User): User {
  return {
    id: base?.id ?? `usr_${Date.now()}`,
    firstName: values.firstName,
    lastName: values.lastName,
    email: values.email,
    phone: values.phone,
    role: values.role,
    status: values.status,
    location: base?.location ?? "—",
    ordersCount: base?.ordersCount ?? 0,
    totalSpent: base?.totalSpent ?? 0,
    createdAt: base?.createdAt ?? new Date().toISOString(),
    lastActiveAt: base?.lastActiveAt ?? null,
  };
}

export const usersApi = {
  async list(params: ListParams<UserFilters>): Promise<Paginated<User>> {
    const withName = users.map((user) => ({ ...user, name: `${user.firstName} ${user.lastName}` }));
    const result = queryCollection(withName, params, { searchFields: ["name", "email", "phone"] });
    return mockResponse(result);
  },

  async get(id: string): Promise<User> {
    const user = users.find((item) => item.id === id);
    await simulateLatency();
    if (!user) throw new NotFoundError(`User ${id} was not found`);
    return structuredClone(user);
  },

  async create(values: UserFormValues): Promise<User> {
    const user = toUser(values);
    users = [user, ...users];
    return mockResponse(user, 900);
  },

  async update(id: string, values: UserFormValues): Promise<User> {
    const existing = users.find((item) => item.id === id);
    if (!existing) throw new NotFoundError(`User ${id} was not found`);
    const updated = toUser(values, existing);
    users = users.map((item) => (item.id === id ? updated : item));
    return mockResponse(updated, 900);
  },

  async remove(id: string): Promise<void> {
    await simulateLatency();
    users = users.filter((item) => item.id !== id);
  },
};
