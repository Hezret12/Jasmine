import { HeartHandshakeIcon, HomeIcon, type LucideIcon, SearchIcon } from "lucide-react";

import type { Dictionary } from "@/i18n";

export type ContentBlockKey = keyof Dictionary;

export interface ContentSection {
  /** Unique id used in the URL (`?section=`). */
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Dictionary blocks edited together on this screen. */
  blocks: { key: ContentBlockKey; title: string }[];
}

/**
 * The editable marketing copy, grouped the way an editor thinks about the pages
 * rather than the way the dictionary happens to be structured. Interface labels
 * and error messages are deliberately left out: they change with the code.
 */
export const CONTENT_SECTIONS: ContentSection[] = [
  {
    id: "home",
    title: "Home page",
    description: "Hero, producer intro and business offer.",
    icon: HomeIcon,
    blocks: [
      { key: "hero", title: "Hero" },
      { key: "producer", title: "Producer intro" },
      { key: "offer", title: "Business offer" },
    ],
  },
  {
    id: "about-us",
    title: "About us",
    description: "Mission, production story, process, factory gallery and values.",
    icon: HeartHandshakeIcon,
    blocks: [
      { key: "aboutUs", title: "Mission & values" },
      { key: "about", title: "Production story & process" },
      { key: "gallery", title: "Factory gallery" },
    ],
  },
  {
    id: "seo",
    title: "SEO",
    description: "Page titles and descriptions for search engines.",
    icon: SearchIcon,
    blocks: [{ key: "meta", title: "Search & social metadata" }],
  },
];

export function getContentSection(id: string | undefined) {
  return CONTENT_SECTIONS.find((section) => section.id === id) ?? CONTENT_SECTIONS[0];
}
