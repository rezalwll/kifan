import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const applicationDirectory = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    const origin = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
    return [{ source: "/api/:path*", destination: `${origin.replace(/(\/api)?\/?$/, "")}/api/:path*` }];
  },
  turbopack: {
    root: path.resolve(applicationDirectory, "../.."),
  },
};

export default nextConfig;
