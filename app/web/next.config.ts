import type { NextConfig } from "next";

// Where product images are served from: the API's MEDIA_PUBLIC_BASE_URL.
const mediaBase = new URL(process.env.MEDIA_BASE_URL ?? "http://localhost:3000");
const mediaIsLocal = ["localhost", "127.0.0.1", "[::1]"].includes(mediaBase.hostname);

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Product photos go through a Server Action; the API accepts up to 5 MiB (docs/Catalog.md, Media).
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    remotePatterns: [new URL("/media/assets/**", mediaBase)],
    // Local development serves media from the API on localhost, which the optimizer refuses by default.
    dangerouslyAllowLocalIP: mediaIsLocal,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
