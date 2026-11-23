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
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Small counter shown next to the label (e.g. pending items). */
  badge?: string;
  /** Permission key to check once auth/authorization is implemented. */
  permission?: string;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export const adminNavigation: NavGroup[] = [
  {
    items: [{ title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboardIcon, permission: "dashboard.view" }],
  },
  {
    label: "Website",
    items: [
      { title: "Products", href: "/admin/products", icon: PackageIcon, permission: "products.read" },
      { title: "News", href: "/admin/news", icon: NewspaperIcon, permission: "news.read" },
      { title: "Certificates", href: "/admin/certificates", icon: AwardIcon, permission: "certificates.read" },
      { title: "Site content", href: "/admin/content", icon: FilePenLineIcon, permission: "content.edit" },
    ],
  },
  {
    label: "Careers",
    items: [
      { title: "Vacancies", href: "/admin/vacancies", icon: BriefcaseIcon, permission: "vacancies.read" },
      { title: "Applications", href: "/admin/applications", icon: InboxIcon, permission: "applications.read" },
    ],
  },
  {
    label: "Administration",
    items: [
      { title: "Users", href: "/admin/users", icon: UsersIcon, permission: "users.read" },
      { title: "Settings", href: "/admin/settings", icon: SettingsIcon, permission: "settings.manage" },
    ],
  },
];

/** Removes items the current user may not access. Until auth exists every item is allowed. */
export function filterNavigation(groups: NavGroup[], can: (permission?: string) => boolean = () => true) {
  return groups
    .map((group) => ({ ...group, items: group.items.filter((item) => can(item.permission)) }))
    .filter((group) => group.items.length > 0);
}

export function isNavItemActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Labels used by breadcrumbs for known path segments. */
export const segmentLabels: Record<string, string> = {
  admin: "Admin",
  dashboard: "Dashboard",
  products: "Products",
  news: "News",
  certificates: "Certificates",
  content: "Site content",
  vacancies: "Vacancies",
  applications: "Applications",
  users: "Users",
  settings: "Settings",
  create: "Create",
  edit: "Edit",
};
