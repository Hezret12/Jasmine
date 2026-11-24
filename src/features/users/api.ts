/**
 * Users API used by the admin screens. Thin wrappers over the Server Actions in
 * `actions.ts` that turn their result objects into resolved values or errors.
 */
import type { ListPage, ListParams } from "@/lib/types";
import { createUser, getUser, listUsers, removeUser, updateUser, type ActionResult } from "@/features/users/actions";
import type { UserFormValues } from "@/features/users/schemas";
import type { User, UserFilters } from "@/features/users/types";

export class NotFoundError extends Error {}

async function unwrap<T>(result: Promise<ActionResult<T>>): Promise<T> {
  const value = await result;
  if (value.ok) return value.data;
  throw value.notFound ? new NotFoundError(value.error) : new Error(value.error);
}

export const usersApi = {
  list: (params: ListParams<UserFilters>): Promise<ListPage<User>> => unwrap(listUsers(params)),
  get: (id: string): Promise<User> => unwrap(getUser(id)),
  create: (values: UserFormValues): Promise<User> => unwrap(createUser(values)),
  update: (id: string, values: UserFormValues): Promise<User> => unwrap(updateUser(id, values)),
  remove: (id: string): Promise<void> => unwrap(removeUser(id)).then(() => undefined),
};
