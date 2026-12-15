import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Browser gọi cùng origin; Next chuyển request sang Nest.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${process.env.API_URL ?? 'http://127.0.0.1:20482'}/:path*` }];
  },
  /* config options here */
  agentRules: false,
  experimental: { agentUpgrade: false },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
