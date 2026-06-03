/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  // Mapbox GL requires transpiling
  transpilePackages: ['mapbox-gl'],
};

export default nextConfig;
