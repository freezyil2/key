import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow external images
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // better-sqlite3 is a native module — keep it on server side only
  serverExternalPackages: ['better-sqlite3'],
};

export default nextConfig;
