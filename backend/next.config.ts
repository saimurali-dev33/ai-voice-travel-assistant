import type { NextConfig } from 'next';
// API-only backend: caching is handled explicitly in lib/cache.ts, so Cache Components is off.
const nextConfig: NextConfig = { cacheComponents: false };
export default nextConfig;
