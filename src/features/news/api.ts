/**
 * News API for the admin's client components: thin wrappers over the Server Actions
 * in `actions.ts`. The public site reads news from `data.ts` instead.
 */
import { unwrap } from "@/lib/action-result";
import type { ListParams } from "@/lib/types";
import { uploadAdminFile } from "@/lib/upload";
import { createNews, getNews, listNews, removeNews, updateNews } from "@/features/news/actions";
import type { NewsFormValues } from "@/features/news/schemas";
import type { NewsFilters } from "@/features/news/types";

export const newsApi = {
  list: (params: ListParams<NewsFilters>) => unwrap(listNews(params)),
  get: (slug: string) => unwrap(getNews(slug)),
  create: (values: NewsFormValues) => unwrap(createNews(values)),
  update: (slug: string, values: NewsFormValues) => unwrap(updateNews(slug, values)),
  remove: (slug: string) => unwrap(removeNews(slug)),
  /** Stores one photo and returns its URL. */
  uploadImage: async (file: File) => (await uploadAdminFile(file, "image")).url,
};
