'use client';

import { Database } from '@nozbe/watermelondb';
import LokiJSAdapter from '@nozbe/watermelondb/adapters/lokijs';
import { adminDbSchema } from '@/watermelon/schema';
import { adminDbMigrations } from '@/watermelon/migrations';
import { HouseholdModel } from '@/watermelon/models/HouseholdModel';
import { WasteMetricModel } from '@/watermelon/models/WasteMetricModel';
import { SyncQueueModel } from '@/watermelon/models/SyncQueueModel';

let dbInstance = null;

/**
 * Mengembalikan singleton instance WatermelonDB khusus browser Admin.
 * Mengembalikan `null` bila dipanggil saat SSR.
 */
export function getAdminDatabase() {
  if (typeof window === 'undefined') {
    return null;
  }

  if (dbInstance) return dbInstance;

  const adapter = new LokiJSAdapter({
    dbName: 'sukaluyu_admin_offline_db',
    schema: adminDbSchema,
    migrations: adminDbMigrations,
    useWebWorker: false,
    useIncrementalIndexedDB: true,
    onSetUpError: (error) => {
      console.error('[WatermelonDB Setup Error]', error);
    },
  });

  dbInstance = new Database({
    adapter,
    modelClasses: [HouseholdModel, WasteMetricModel, SyncQueueModel],
  });

  return dbInstance;
}
