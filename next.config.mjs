/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  experimental: {
    cpus: 2,
    workerThreads: true,
  },
};

export default nextConfig;
