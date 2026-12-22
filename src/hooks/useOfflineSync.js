'use client';

import { useCallback, useState } from 'react';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

/**
 * Hook sinkronisasi WatermelonDB khusus area Admin.
 * Menggunakan dynamic import agar tidak pernah ikut terbundel di halaman Public.
 */
export function useOfflineSync({ enabled = true } = {}) {
  const { isOnline } = useNetworkStatus();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(() => {
    if (typeof window === 'undefined') return null;
    const saved = window.localStorage.getItem('sukaluyu_last_sync_at');
    return saved ? Number(saved) : null;
  });
  const [syncError, setSyncError] = useState(null);

  const triggerSync = useCallback(async () => {
    if (!enabled || !isOnline || isSyncing) return { ok: false };
    setIsSyncing(true);
    setSyncError(null);
    try {
      const { syncAdminDatabase } = await import('@/watermelon/sync');
      const res = await syncAdminDatabase();
      if (res.ok) {
        setLastSyncedAt(res.timestamp || Date.now());
      } else {
        setSyncError(res.error || 'Sinkronisasi tertunda.');
      }
      return res;
    } catch (err) {
      setSyncError(err?.message || 'Gagal menyinkronkan data.');
      return { ok: false };
    } finally {
      setIsSyncing(false);
    }
  }, [enabled, isOnline, isSyncing]);

  const resetCacheAndPull = useCallback(async () => {
    if (!enabled) return { ok: false };
    setIsSyncing(true);
    setSyncError(null);
    try {
      const { resetLocalDb } = await import('@/watermelon/resetLocalDb');
      await resetLocalDb();
      setLastSyncedAt(null);
      if (isOnline) {
        const { syncAdminDatabase } = await import('@/watermelon/sync');
        const res = await syncAdminDatabase();
        if (res.ok) setLastSyncedAt(res.timestamp || Date.now());
        return res;
      }
      return { ok: true };
    } catch (err) {
      setSyncError(err?.message || 'Gagal mereset cache lokal.');
      return { ok: false };
    } finally {
      setIsSyncing(false);
    }
  }, [enabled, isOnline]);

  return {
    isOnline,
    isSyncing,
    lastSyncedAt,
    syncError,
    triggerSync,
    resetCacheAndPull,
  };
}
