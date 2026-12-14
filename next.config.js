const longCache = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]
module.exports = {
  poweredByHeader: false,
  compress: true,
  experimental: { serverComponentsExternalPackages: ['geoip-country'] },
  async headers() {
    return [
      { source: '/images/:path*', headers: longCache },
      { source: '/flags/:path*', headers: longCache },
      { source: '/logo/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }] },
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      ] },
    ]
  },
}
