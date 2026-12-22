const securityHeaders = [
  { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://stats.g.doubleclick.net https://api.meettomanage.cloud; frame-src https://meettomanage.cloud https://www.googletagmanager.com https://www.instagram.com; frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://wa.me; upgrade-insecure-requests" },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
]

module.exports = {
  poweredByHeader: false,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  serverExternalPackages: ['nodemailer'],
  async redirects() {
    return [
      { source: '/online-phonics-classes', destination: '/where-we-teach', permanent: true },
      { source: '/phonics-classes-for', destination: '/classes', permanent: true },
    ]
  },
  async headers() {
    const cache = value => [{ key: 'Cache-Control', value }]
    return [
      { source: '/(.*)', headers: securityHeaders },
      // Images keep their file name when edited only if replaced in place, so cache for 30 days and refresh quietly after that.
      { source: '/(images|logo|flags)/:path*', headers: cache('public, max-age=2592000, stale-while-revalidate=604800') },
    ]
  },
}
