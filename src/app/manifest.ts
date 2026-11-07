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
    background_color: "#f5f8fa",
    theme_color: "#00747f",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
