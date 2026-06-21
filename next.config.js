/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async rewrites() {
    return [
      {
        source: '/cover-studio',
        destination: '/cover-studio/index.html',
      },
    ];
  },
}

module.exports = nextConfig
