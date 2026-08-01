import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Project photos are served directly from Cloudflare's static asset layer.
  // This avoids a paid image-optimization binding and keeps deployment portable.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
