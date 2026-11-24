/** Site content API for the admin editor: thin wrappers over the Server Actions in `actions.ts`. */
import { unwrap } from "@/lib/action-result";
import { getSiteContent, saveSiteContent } from "@/features/content/actions";
import type { ContentChange } from "@/features/content/types";

export type { ContentChange, SiteContent } from "@/features/content/types";

export const contentApi = {
  get: () => unwrap(getSiteContent()),
  save: (changes: ContentChange[]) => unwrap(saveSiteContent(changes)),
};
