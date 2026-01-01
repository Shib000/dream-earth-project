/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Performance optimizations for development
  ...(process.env.NODE_ENV === 'development' && {
    // Reduce memory usage in development
    webpack: (config, { dev }) => {
      if (dev) {
        config.watchOptions = {
          poll: 1000,
          aggregateTimeout: 300,
        };
      }
      return config;
    },
  }),
  // Optimize images
  images: {
    domains: ['dummyjson.com'],
    formats: ['image/avif', 'image/webp'],
  },
}

module.exports = nextConfig

