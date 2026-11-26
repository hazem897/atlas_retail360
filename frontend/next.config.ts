import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  basePath: process.env.BASEPATH ?? '',
  reactStrictMode: true,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx'],
  devIndicators: false,
  redirects: async () => {
    return [
      {
        source: '/',
        destination: '/login',
        permanent: false,
      },
      {
        source: '/apps/users',
        destination: '/apps/users/list',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
