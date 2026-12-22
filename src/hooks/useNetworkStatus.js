'use client';

import { useEffect, useState } from 'react';

/**
 * Memantau status koneksi jaringan via `@capacitor/network` (Android)
 * dengan fallback otomatis ke `navigator.onLine` (PWA / browser).
 */
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    let active = true;
    let capacitorListener = null;

    const handleOnline = () => active && setIsOnline(true);
    const handleOffline = () => active && setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    (async () => {
      try {
        const { Network } = await import('@capacitor/network');
        const status = await Network.getStatus();
        if (active) setIsOnline(Boolean(status.connected));
        capacitorListener = await Network.addListener('networkStatusChange', (nextStatus) => {
          if (active) setIsOnline(Boolean(nextStatus.connected));
        });
      } catch {
        // Berjalan di browser web standar, fallback event online/offline sudah aktif
      }
    })();

    return () => {
      active = false;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (capacitorListener?.remove) {
        capacitorListener.remove();
      }
    };
  }, []);

  return { isOnline };
}
