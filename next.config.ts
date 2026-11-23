import { readdirSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from "next/constants";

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

const PAGE_EXTENSIONS = ["tsx", "ts", "jsx", "js"];

/**
 * TEMPORARY, until the admin has authentication: its pages are named
 * `page.dev.tsx`, an extension only `next dev` recognises. Production builds
 * contain no admin routes at all, so there is nothing to bypass.
 *
 * To re-open: protect the admin first, then drop the `.dev` suffixes, this
 * option and `assertAdminClosed`.
 */
const pageExtensions = (phase: string) =>
  phase === PHASE_DEVELOPMENT_SERVER ? ["dev.tsx", ...PAGE_EXTENSIONS] : PAGE_EXTENSIONS;

/** A plain page or route file under app/admin would be public, so it stops the build. */
function assertAdminClosed() {
  const exposed = readdirSync(path.join(process.cwd(), "src/app/admin"), { recursive: true })
    .map(String)
    .filter((file) => /^(page|route)\.[jt]sx?$/.test(path.basename(file)));

  if (exposed.length > 0) {
    throw new Error(
      `The admin has no authentication yet and must stay out of production. Rename to page.dev.tsx: ${exposed.join(", ")}`,
    );
  }
}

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

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) assertAdminClosed();
  return { ...nextConfig, pageExtensions: pageExtensions(phase) };
}
