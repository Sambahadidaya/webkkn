import { defaultCache } from '@serwist/next/worker';
import { Serwist, NetworkFirst, CacheFirst } from 'serwist';

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      matcher: ({ url }) => url.pathname.startsWith('/admin'),
      handler: new NetworkFirst({
        cacheName: 'admin-app-shell',
        networkTimeoutSeconds: 5,
      }),
    },
    {
      matcher: ({ request }) => request.destination === 'image',
      handler: new CacheFirst({
        cacheName: 'sukaluyu-images',
      }),
    },
    ...defaultCache,
  ],
});

serwist.addEventListeners();
