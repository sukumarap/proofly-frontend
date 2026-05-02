/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { dev }) => {
    if (dev) {
      // Avoid stale CSS/JS artifacts in dev after edits.
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
