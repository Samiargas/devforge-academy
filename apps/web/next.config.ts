import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@devforge/shared'],
  reactStrictMode: true,
};

export default nextConfig;
