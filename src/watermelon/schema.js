import { appSchema, tableSchema } from '@nozbe/watermelondb';

/**
 * Skema database lokal WatermelonDB KHUSUS halaman Admin (PWA & Capacitor Android).
 * DILARANG keras diimpor di halaman Public.
 */
export const adminDbSchema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'households',
      columns: [
        { name: 'rw_id', type: 'string', isIndexed: true },
        { name: 'rt_code', type: 'string', isIndexed: true },
        { name: 'house_code', type: 'string', isIndexed: true },
        { name: 'head_name', type: 'string' },
        { name: 'kk_count', type: 'number' },
        { name: 'member_count', type: 'number' },
        { name: 'officer_name', type: 'string' },
        { name: 'sorting_status', type: 'string', isIndexed: true },
        { name: 'notes', type: 'string' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'waste_metrics',
      columns: [
        { name: 'rw_id', type: 'string', isIndexed: true },
        { name: 'period_month', type: 'string', isIndexed: true },
        { name: 'sorting_households', type: 'number' },
        { name: 'total_households', type: 'number' },
        { name: 'organic_kg', type: 'number' },
        { name: 'inorganic_kg', type: 'number' },
        { name: 'residue_kg', type: 'number' },
        { name: 'jelantah_liter', type: 'number' },
        { name: 'notes', type: 'string' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'sync_queue',
      columns: [
        { name: 'entity_table', type: 'string', isIndexed: true },
        { name: 'entity_id', type: 'string', isIndexed: true },
        { name: 'operation', type: 'string' },
        { name: 'payload_json', type: 'string' },
        { name: 'created_at', type: 'number' },
      ],
    }),
  ],
});
