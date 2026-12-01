/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  agentRules: false,
  distDir: process.env.NODE_ENV === 'development' ? '.next-clean' : '.next',
};
export default nextConfig;
