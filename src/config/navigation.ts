/**
 * Admin navigation. The Sidebar, mobile drawer and breadcrumbs all render from
 * this config, so adding a page or gating it behind a permission happens here.
 */
import {
  AwardIcon,
  BriefcaseIcon,
  FilePenLineIcon,
  InboxIcon,
  LayoutDashboardIcon,
  NewspaperIcon,
  PackageIcon,
  SettingsIcon,
  TagsIcon,
  UsersIcon,
  MapPinIcon,
  MessageSquareIcon,
  type LucideIcon,
} from "lucide-react";

/** Keys of `t.shell.nav`: menu labels and breadcrumb segments. */
export type NavKey = "dashboard" | "products" | "categories" | "distributors" | "messages" | "news" | "certificates" | "content" | "vacancies" | "applications" | "users" | "settings";

export interface NavItem {
  key: NavKey;
  href: string;
  icon: LucideIcon;
  /** Small counter shown next to the label (e.g. pending items). */
  badge?: string;
  /** Permission key; `users.manage` items are shown to administrators only. */
  permission?: string;
}

export interface NavGroup {
  label?: "website" | "careers" | "administration";
  items: NavItem[];
}

export const adminNavigation: NavGroup[] = [
  {
    items: [{ key: "dashboard", href: "/admin/dashboard", icon: LayoutDashboardIcon, permission: "dashboard.view" }],
  },
  {
    label: "website",
    items: [
      { key: "products", href: "/admin/products", icon: PackageIcon, permission: "products.read" },
      { key: "categories", href: "/admin/categories", icon: TagsIcon, permission: "products.read" },
      { key: "news", href: "/admin/news", icon: NewspaperIcon, permission: "news.read" },
      { key: "certificates", href: "/admin/certificates", icon: AwardIcon, permission: "certificates.read" },
      { key: "distributors", href: "/admin/distributors", icon: MapPinIcon, permission: "content.edit" },
      { key: "content", href: "/admin/content", icon: FilePenLineIcon, permission: "content.edit" },
      { key: "messages", href: "/admin/messages", icon: MessageSquareIcon, permission: "content.edit" },
    ],
  },
  {
    label: "careers",
    items: [
      { key: "vacancies", href: "/admin/vacancies", icon: BriefcaseIcon, permission: "vacancies.read" },
      { key: "applications", href: "/admin/applications", icon: InboxIcon, permission: "applications.read" },
    ],
  },
  {
    label: "administration",
    items: [
      { key: "users", href: "/admin/users", icon: UsersIcon, permission: "users.manage" },
      { key: "settings", href: "/admin/settings", icon: SettingsIcon, permission: "settings.manage" },
    ],
  },
];

/** Removes items the current user may not access. */
export function filterNavigation(groups: NavGroup[], can: (permission?: string) => boolean = () => true) {
  return groups
    .map((group) => ({ ...group, items: group.items.filter((item) => can(item.permission)) }))
    .filter((group) => group.items.length > 0);
}

export function isNavItemActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Path segments that have a page of their own, with their breadcrumb label in `t.shell.nav`. */
export const NAV_SEGMENTS = ["admin", "dashboard", "products", "categories", "distributors", "messages", "news", "certificates", "content", "vacancies", "applications", "users", "settings", "create", "edit"] as const;
export type NavSegment = (typeof NAV_SEGMENTS)[number];
