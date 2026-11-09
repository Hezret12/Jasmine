import type { NextConfig } from "next";

/**
 * Public origin of the site, used for canonicals, hreflang, the sitemap and
 * structured data. Resolved once at build time:
 * 1. NEXT_PUBLIC_SITE_URL, when set explicitly;
 * 2. otherwise the project's Vercel production domain — the custom domain once
 *    one is connected, `<project>.vercel.app` until then;
 * 3. otherwise (local builds) the company domain.
 */
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "https://mizemez.com"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Inlined into server and client code alike, so both always agree on the origin.
  env: { SITE_URL: siteUrl },
  experimental: {
    // Each area (site, auth, admin) is its own root layout, so the 404 page is global.
    globalNotFound: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      // "About the producer" was merged into the "About us" page.
      { source: "/:locale(ru|tk|en)/about", destination: "/:locale/about-us", permanent: true },
    ];
  },
};

export default nextConfig;
