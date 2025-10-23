/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['@testing-library/react', '@testing-library/user-event']
  }
};

export default nextConfig;
