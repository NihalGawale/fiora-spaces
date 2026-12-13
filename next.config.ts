import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Local, pre-optimised sources only. Add remotePatterns here if you ever host images elsewhere.
    deviceSizes: [420, 640, 828, 1080, 1280, 1600, 1920, 2400, 3200, 3840],
    imageSizes: [96, 160, 256, 384],
    // 75 is the default; 90 is for full-bleed photographs where fine grain would otherwise be smoothed away
    qualities: [75, 90],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  poweredByHeader: false,
};

export default nextConfig;
