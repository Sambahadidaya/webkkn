'use client';

import { synchronize } from '@nozbe/watermelondb/sync';
import { getAdminDatabase } from '@/watermelon';
import { pullSyncChanges, pushSyncChanges } from '@/actions/syncActions';

/**
 * Menjalankan sinkronisasi dua arah WatermelonDB <-> Supabase melalui Next.js Server Actions
 * (Zero REST API).
 */
export async function syncAdminDatabase() {
  const db = getAdminDatabase();
  if (!db) {
    return { ok: false, error: 'Database lokal hanya tersedia di browser.' };
  }

  try {
    await synchronize({
      database: db,
      pullChanges: async ({ lastPulledAt }) => {
        const res = await pullSyncChanges({ lastPulledAt: lastPulledAt ?? null });
        if (!res.ok || !res.data) {
          throw new Error(res.error || 'Gagal pull perubahan dari server.');
        }

        const normalizeRows = (rows = []) =>
          rows.map((row) => ({
            ...row,
            updated_at: row.updated_at ? new Date(row.updated_at).getTime() : Date.now(),
          }));

        return {
          changes: {
            households: {
              created: normalizeRows(res.data.changes?.households?.created),
              updated: normalizeRows(res.data.changes?.households?.updated),
              deleted: res.data.changes?.households?.deleted || [],
            },
            waste_metrics: {
              created: normalizeRows(res.data.changes?.waste_metrics?.created),
              updated: normalizeRows(res.data.changes?.waste_metrics?.updated),
              deleted: res.data.changes?.waste_metrics?.deleted || [],
            },
            sync_queue: { created: [], updated: [], deleted: [] },
          },
          timestamp: res.data.timestamp || Date.now(),
        };
      },
      pushChanges: async ({ changes, lastPulledAt }) => {
        const res = await pushSyncChanges({
          lastPulledAt: lastPulledAt ?? null,
          changes: {
            households: changes.households || { created: [], updated: [], deleted: [] },
          },
        });
        if (!res.ok) {
          throw new Error(res.error || 'Gagal push perubahan ke server.');
        }
      },
      migrationsEnabledAtVersion: 1,
    });

    if (typeof window !== 'undefined') {
      window.localStorage.setItem('sukaluyu_last_sync_at', String(Date.now()));
    }

    return { ok: true, timestamp: Date.now() };
  } catch (err) {
    console.error('[WatermelonDB Sync Error]', err);
    return { ok: false, error: err?.message || 'Sinkronisasi gagal.' };
  }
}
