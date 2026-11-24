import { HeartHandshakeIcon, HomeIcon, ImagesIcon, type LucideIcon, SearchIcon } from "lucide-react";

import type { Dictionary } from "@/i18n";

export type ContentBlockKey = keyof Dictionary;
export type ContentSectionId = "home" | "about-us" | "seo" | "images";
/** Blocks with an admin title (see `blocks` in the content messages). */
export type EditableBlockKey = "hero" | "producer" | "offer" | "aboutUs" | "about" | "gallery" | "meta";

export interface ContentSection {
  /** Unique id used in the URL (`?section=`). */
  id: ContentSectionId;
  icon: LucideIcon;
  /** Dictionary blocks edited together on this screen; titles live in the admin messages. */
  blocks: { key: EditableBlockKey }[];
}

/**
 * The editable marketing copy, grouped the way an editor thinks about the pages
 * rather than the way the dictionary happens to be structured. Interface labels
 * and error messages are deliberately left out: they change with the code.
 */
export const CONTENT_SECTIONS: ContentSection[] = [
  {
    id: "home",
    icon: HomeIcon,
    blocks: [
      { key: "hero" },
      { key: "producer" },
      { key: "offer" },
    ],
  },
  {
    id: "about-us",
    icon: HeartHandshakeIcon,
    blocks: [
      { key: "aboutUs" },
      { key: "about" },
      { key: "gallery" },
    ],
  },
  {
    id: "seo",
    icon: SearchIcon,
    blocks: [{ key: "meta" }],
  },
  {
    // Photos, not texts: edited by SiteImagesEditor.
    id: "images",
    icon: ImagesIcon,
    blocks: [],
  },
];

export function getContentSection(id: string | undefined) {
  return CONTENT_SECTIONS.find((section) => section.id === id) ?? CONTENT_SECTIONS[0];
}
