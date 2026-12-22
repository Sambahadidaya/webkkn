import withSerwistInit from '@serwist/next';

function parseAllowedDevOrigins() {
  const raw = process.env.ALLOWED_DEV_ORIGINS || '';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const withSerwist = withSerwistInit({
  swSrc: 'src/app/sw.js',
  swDest: 'public/sw.js',
  cacheOnNavigation: true,
  reloadOnOnline: false,
  disable: process.env.NODE_ENV === 'development',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: parseAllowedDevOrigins(),
  turbopack: {},
  images: {
    unoptimized: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  serverExternalPackages: [
    'sharp',
    'puppeteer-core',
    '@sparticuz/chromium-min',
    'exceljs',
  ],
};

export default withSerwist(nextConfig);
