import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Product pictures are sent through Server Actions, above the 1 MB default.
  experimental: { serverActions: { bodySizeLimit: "40mb" } },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }];
  },
};

export default nextConfig;
