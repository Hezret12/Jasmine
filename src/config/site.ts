/**
 * Brand + marketing-site configuration. Rename the product, change links or
 * contact details here — components read from this file.
 */
export const siteConfig = {
  name: "Jasmine",
  tagline: "Commerce operations, calmly managed.",
  description:
    "Jasmine is the operations workspace for modern commerce teams — manage customers, catalog, orders and revenue from one place.",
  url: "https://jasmine.example.com",
  contact: {
    email: "hello@jasmine.example.com",
    salesEmail: "sales@jasmine.example.com",
    phone: "+1 (415) 555-0132",
    address: "548 Market St, Suite 300, San Francisco, CA 94104",
  },
  social: {
    x: "https://x.com",
    linkedin: "https://www.linkedin.com",
    youtube: "https://www.youtube.com",
  },
} as const;

export interface LinkItem {
  label: string;
  href: string;
}

export const landingNavigation: LinkItem[] = [
  { label: "Features", href: "/#features" },
  { label: "Platform", href: "/#platform" },
  { label: "Benefits", href: "/#benefits" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const footerNavigation: { title: string; links: LinkItem[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "Platform", href: "/#platform" },
      { label: "Benefits", href: "/#benefits" },
      { label: "Admin demo", href: "/admin/dashboard" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Careers", href: "/about#careers" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#" },
      { label: "Changelog", href: "#" },
      { label: "Status", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "Security", href: "#" },
    ],
  },
];
