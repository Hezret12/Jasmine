import {
  BriefcaseIcon,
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
    description: "Hero, producer intro and business offer.",
    icon: HomeIcon,
    blocks: [
      { key: "hero", title: "Hero" },
      { key: "producer", title: "Producer intro" },
      { key: "offer", title: "Business offer" },
    ],
  },
  {
    id: "flavours",
    title: "Flavours",
    description: "Catalog page headings and labels.",
    icon: PackageIcon,
    blocks: [
      { key: "catalog", title: "Catalog page" },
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
    id: "news",
    title: "News section",
    description: "Headings and button labels around the articles.",
    icon: NewspaperIcon,
    blocks: [{ key: "news", title: "News headings" }],
  },
  {
    id: "careers",
    title: "Careers",
    description: "Careers page headings, the vacancy page labels and the application form.",
    icon: BriefcaseIcon,
    blocks: [{ key: "careers", title: "Careers & application form" }],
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
    description: "Menu items, header controls, the footer and the sign-in pages.",
    icon: PanelBottomIcon,
    blocks: [
      { key: "nav", title: "Menu" },
      { key: "controls", title: "Header controls" },
      { key: "footer", title: "Footer" },
      { key: "auth", title: "Sign-in pages" },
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
