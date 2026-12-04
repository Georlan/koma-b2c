import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  transpilePackages: ['@koma-b2c/domain', '@koma-b2c/design-tokens', '@koma-b2c/api-client'],
};

export default nextConfig;
