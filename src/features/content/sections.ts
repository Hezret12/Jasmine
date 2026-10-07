import {
  FactoryIcon,
  HeartHandshakeIcon,
  HomeIcon,
  type LucideIcon,
  MailIcon,
  NewspaperIcon,
  PackageIcon,
  PanelBottomIcon,
  SearchIcon,
} from "lucide-react";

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
 * Editable areas of the public site, grouped the way an editor thinks about
 * the pages rather than the way the dictionary happens to be structured.
 */
export const CONTENT_SECTIONS: ContentSection[] = [
  {
    id: "home",
    title: "Home page",
    description: "Hero, key benefits and the photo band.",
    icon: HomeIcon,
    blocks: [
      { key: "hero", title: "Hero" },
      { key: "features", title: "Why JASMÍN" },
      { key: "refresh", title: "Photo band" },
    ],
  },
  {
    id: "flavours",
    title: "Flavours & gallery",
    description: "Catalog headings and the freshness gallery.",
    icon: PackageIcon,
    blocks: [
      { key: "showcase", title: "Flavour line-up (home)" },
      { key: "catalog", title: "Catalog page" },
      { key: "fresh", title: "Freshness gallery" },
    ],
  },
  {
    id: "about",
    title: "About the producer",
    description: "Story, figures and the production process.",
    icon: FactoryIcon,
    blocks: [
      { key: "about", title: "Producer page" },
      { key: "gallery", title: "Factory gallery" },
    ],
  },
  {
    id: "about-us",
    title: "About us",
    description: "Mission and company values.",
    icon: HeartHandshakeIcon,
    blocks: [{ key: "aboutUs", title: "About us page" }],
  },
  {
    id: "news",
    title: "News section",
    description: "Headings and button labels around the articles.",
    icon: NewspaperIcon,
    blocks: [{ key: "news", title: "News headings" }],
  },
  {
    id: "contacts",
    title: "Contacts",
    description: "Contact details, the form and the factory address.",
    icon: MailIcon,
    blocks: [
      { key: "contacts", title: "Contacts page" },
      { key: "factory", title: "Factory location" },
      { key: "distributors", title: "Distributors heading" },
    ],
  },
  {
    id: "navigation",
    title: "Menu & footer",
    description: "Menu items, header controls and the footer.",
    icon: PanelBottomIcon,
    blocks: [
      { key: "nav", title: "Menu" },
      { key: "controls", title: "Header controls" },
      { key: "footer", title: "Footer" },
      { key: "notFound", title: "404 page" },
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
