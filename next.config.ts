import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Builds plain static files into /out, which Cloudflare serves directly.
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
