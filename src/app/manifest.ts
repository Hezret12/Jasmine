import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { defaultLocale, localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name} — ${siteConfig.brand}`,
    short_name: siteConfig.name,
    description: getDictionary(defaultLocale).meta.description,
    start_url: localizePath(defaultLocale),
    display: "standalone",
    background_color: "#f2f6f8",
    theme_color: "#0d2533",
    lang: defaultLocale,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
