'use server';

import { z } from 'zod';
import { actionWrapper, AppActionError } from '@/core/actionWrapper';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { refreshDashboardMaterializedView } from '@/db/materializedViews';
import { requireModuleRole } from '@/security/rbac';
import { writeAuditLog } from '@/security/auditLogger';
import { sanitizePlainText } from '@/security/sanitize';

const pullSchema = z.object({
  lastPulledAt: z.number().nullable().optional(),
});

const householdSyncRecordSchema = z.object({
  id: z.string().min(1).max(120),
  rw_id: z.string().min(1).max(60),
  rt_code: z.string().min(1).max(20),
  house_code: z.string().min(1).max(60),
  head_name: z.string().max(160).optional().default(''),
  kk_count: z.coerce.number().int().min(0).default(1),
  member_count: z.coerce.number().int().min(0).default(1),
  officer_name: z.string().max(120).optional().default(''),
  sorting_status: z.enum(['memilah', 'belum_memilah', 'konsisten']).default('belum_memilah'),
  notes: z.string().max(500).optional().default(''),
  updated_at: z.union([z.number(), z.string()]).optional(),
});

const pushSchema = z.object({
  lastPulledAt: z.number().nullable().optional(),
  changes: z.object({
    households: z
      .object({
        created: z.array(householdSyncRecordSchema).default([]),
        updated: z.array(householdSyncRecordSchema).default([]),
        deleted: z.array(z.string()).default([]),
      })
      .optional(),
  }),
});

/**
 * Pull perubahan terbaru dari Supabase (window 90 hari) untuk WatermelonDB Admin.
 */
export async function pullSyncChanges(rawInput = {}) {
  return actionWrapper(async () => {
    await requireModuleRole('masagi');
    const input = pullSchema.parse(rawInput);

    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      return {
        timestamp: Date.now(),
        changes: {
          households: { created: [], updated: [], deleted: [] },
          waste_metrics: { created: [], updated: [], deleted: [] },
        },
      };
    }

    const sinceTs = input.lastPulledAt ? new Date(input.lastPulledAt).toISOString() : null;
    const { data, error } = await supabase.rpc('pull_masagi_sync', { since_ts: sinceTs });

    if (error) {
      throw new AppActionError('Gagal menarik data sinkronisasi MASAGI.', 'SYNC_PULL_ERROR');
    }

    return data;
  });
}

/**
 * Push perubahan offline WatermelonDB ke Supabase dengan strategi Server Last-Write-Wins,
 * mencatat audit log `SYNC`, dan menyegarkan `mv_masagi_dashboard`.
 */
export async function pushSyncChanges(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('masagi');
    const input = pushSchema.parse(rawInput);

    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      throw new AppActionError('Konfigurasi database server belum aktif.', 'CONFIG_ERROR');
    }

    const householdChanges = input.changes.households;
    let upsertedCount = 0;
    let deletedCount = 0;

    if (householdChanges) {
      const toUpsert = [...householdChanges.created, ...householdChanges.updated].map((item) => ({
        id: item.id,
        rw_id: item.rw_id,
        rt_code: sanitizePlainText(item.rt_code),
        house_code: sanitizePlainText(item.house_code),
        head_name: sanitizePlainText(item.head_name),
        kk_count: item.kk_count,
        member_count: item.member_count,
        officer_name: sanitizePlainText(item.officer_name || ctx.profile.full_name),
        sorting_status: item.sorting_status,
        notes: sanitizePlainText(item.notes),
        last_monitored_at: new Date().toISOString(),
        deleted_at: null,
      }));

      if (toUpsert.length > 0) {
        const { error: upsertErr } = await supabase
          .from('masagi_households')
          .upsert(toUpsert, { onConflict: 'id' });
        if (upsertErr) {
          throw new AppActionError('Gagal menyimpan perubahan data warga offline.', 'SYNC_PUSH_ERROR');
        }
        upsertedCount = toUpsert.length;
      }

      if (householdChanges.deleted.length > 0) {
        const { error: delErr } = await supabase
          .from('masagi_households')
          .update({ deleted_at: new Date().toISOString() })
          .in('id', householdChanges.deleted);
        if (delErr) {
          throw new AppActionError('Gagal memproses penghapusan data warga offline.', 'SYNC_PUSH_ERROR');
        }
        deletedCount = householdChanges.deleted.length;
      }
    }

    await writeAuditLog({
      moduleId: 'masagi',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'SYNC',
      targetTable: 'masagi_households',
      afterJson: { upsertedCount, deletedCount },
    });

    await refreshDashboardMaterializedView('masagi');

    return {
      synced: true,
      upsertedCount,
      deletedCount,
      timestamp: Date.now(),
    };
  });
}
