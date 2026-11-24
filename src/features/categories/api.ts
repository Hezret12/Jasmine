/** Categories API for the admin's client components: thin wrappers over the Server Actions. */
import { unwrap } from "@/lib/action-result";
import type { ListParams } from "@/lib/types";
import {
  createCategory,
  getCategory,
  isCategorySlugFree,
  listCategories,
  listCategoryOptions,
  nextCategoryOrder,
  removeCategory,
  updateCategory,
} from "@/features/categories/actions";
import type { CategoryFormValues } from "@/features/categories/schemas";

export const categoriesApi = {
  list: (params: ListParams<Record<string, never>>) => unwrap(listCategories(params)),
  options: () => unwrap(listCategoryOptions()),
  get: (id: string) => unwrap(getCategory(id)),
  isSlugFree: (slug: string, exceptId?: string) => unwrap(isCategorySlugFree(slug, exceptId)),
  nextOrder: () => unwrap(nextCategoryOrder()),
  create: (values: CategoryFormValues) => unwrap(createCategory(values)),
  update: (id: string, values: CategoryFormValues) => unwrap(updateCategory(id, values)),
  remove: (id: string) => unwrap(removeCategory(id)),
};
