'use client';

import { createContext, useContext, useEffect } from 'react';
import { useOfflineSync } from '@/hooks/useOfflineSync';

const AdminOfflineContext = createContext({
  isOnline: true,
  isSyncing: false,
  lastSyncedAt: null,
  syncError: null,
  triggerSync: async () => ({ ok: false }),
  resetCacheAndPull: async () => ({ ok: false }),
});

/**
 * Provider khusus area `/admin/*` untuk mengelola status jaringan & sinkronisasi WatermelonDB.
 * DILARANG keras dipasang di layout atau halaman Public.
 */
export function AdminOfflineProvider({ children, enableMasagiSync = false }) {
  const syncState = useOfflineSync({ enabled: enableMasagiSync });

  useEffect(() => {
    if (enableMasagiSync && syncState.isOnline) {
      syncState.triggerSync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enableMasagiSync, syncState.isOnline]);

  return (
    <AdminOfflineContext.Provider value={syncState}>
      {children}
    </AdminOfflineContext.Provider>
  );
}

export function useAdminOfflineContext() {
  return useContext(AdminOfflineContext);
}
