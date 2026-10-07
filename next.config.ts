import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    // Each area (site, auth, admin) is its own root layout, so the 404 page is global.
    globalNotFound: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      // Public pages are locale-prefixed; the bare domain opens the default language.
      { source: "/", destination: "/ru", permanent: false },
    ];
  },
};

export default nextConfig;
