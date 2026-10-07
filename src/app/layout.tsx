import type { Metadata, Viewport } from "next";

import { siteConfig } from "@/config/site";

import "./globals.css";

/**
 * App-wide metadata defaults. The `<html>` shell is rendered by each area's own
 * layout (see `components/shared/RootDocument`) so the document language can
 * follow the route: `/ru/*` → `lang="ru"`, `/tk/*` → `lang="tk"`, admin → `en`.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.brand} — ${siteConfig.name}`,
    template: `%s · ${siteConfig.name}`,
  },
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f5f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1510" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
