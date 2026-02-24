import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const applicationDirectory = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(applicationDirectory, "../.."),
  },
};

export default nextConfig;
