'use client';

import { getAdminDatabase } from '@/watermelon';

/**
 * Wajib dipanggil saat admin logout atau sesi kedaluwarsa agar
 * tidak ada sisa data warga/admin yang tertinggal di perangkat petugas.
 */
export async function resetLocalDb() {
  if (typeof window === 'undefined') return { ok: true };

  try {
    const db = getAdminDatabase();
    if (db) {
      await db.write(async () => {
        await db.unsafeResetDatabase();
      });
    }
    window.localStorage.removeItem('sukaluyu_last_sync_at');
    return { ok: true };
  } catch (err) {
    console.error('[WatermelonDB Reset Error]', err);
    return { ok: false, error: err?.message || 'Gagal mereset database lokal.' };
  }
}
