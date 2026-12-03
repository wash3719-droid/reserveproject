import type { NextConfig } from "next";

// Static export so the site can be served from any static host (GitHub Pages today).
// NEXT_PUBLIC_BASE_PATH is set when the site lives under a sub-path, e.g. /reserveproject.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
