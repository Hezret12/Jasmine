/**
 * Products API for the admin's client components: thin wrappers over the Server
 * Actions in `actions.ts` that turn their results into values or `ActionFailure`s.
 * The public site reads products with `getFlavors` from `data.ts` instead.
 */
import { unwrap } from "@/lib/action-result";
import type { ListParams } from "@/lib/types";
import { createProduct, getProduct, isProductSlugFree, listProducts, removeProduct, updateProduct } from "@/features/catalog/actions";
import type { FlavorFormValues } from "@/features/catalog/schemas";
import type { FlavorFilters } from "@/features/catalog/types";

export const catalogApi = {
  list: (params: ListParams<FlavorFilters>) => unwrap(listProducts(params)),
  get: (slug: string) => unwrap(getProduct(slug)),
  isSlugFree: (slug: string, currentSlug?: string) => unwrap(isProductSlugFree(slug, currentSlug)),
  create: (values: FlavorFormValues) => unwrap(createProduct(values)),
  update: (slug: string, values: FlavorFormValues) => unwrap(updateProduct(slug, values)),
  remove: (slug: string) => unwrap(removeProduct(slug)),
};
