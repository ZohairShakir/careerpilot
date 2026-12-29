import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: { formats: ["image/avif", "image/webp"], minimumCacheTTL: 86400 },
  async redirects() {
    return [
      { source: "/bundle", destination: "/bundles/job-search", permanent: true },
      { source: "/beyond-the-prompt", destination: "/books/beyond-the-prompt", permanent: true },
      { source: "/bundle/gen-ai", destination: "/books/beyond-the-prompt", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas"],
  outputFileTracingIncludes: {
    "/api/download": ["./products/**/*"],
  },
};

export default nextConfig;
