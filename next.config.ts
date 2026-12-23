/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: { appIsrStatus: false, buildActivityPosition: "top-right" },
  images: {
    domains: ['image.tmdb.org', 'img.youtube.com']
  },
  eslint: {
    ignoreDuringBuilds: true, 
  },
};

module.exports = nextConfig;
