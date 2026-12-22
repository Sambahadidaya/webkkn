'use server';

import { revalidatePath } from 'next/cache';
import { nanoid } from 'nanoid';
import { actionWrapper, AppActionError } from '@/core/actionWrapper';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { refreshDashboardMaterializedView } from '@/db/materializedViews';
import { requireModuleRole } from '@/security/rbac';
import { writeAuditLog } from '@/security/auditLogger';
import { sanitizePlainText } from '@/security/sanitize';
import { householdSchema } from '@/modules/masagi/schema/masagiSchema';

export async function listHouseholdsAdminAction() {
  return actionWrapper(async () => {
    await requireModuleRole('masagi');
    const db = getSupabaseAdminClient();
    if (!db) return { rwList: [], households: [] };

    const [rwRes, hhRes] = await Promise.all([
      db.from('masagi_rw').select('id, rw_code, rw_name').order('rw_code', { ascending: true }),
      db
        .from('masagi_households')
        .select('id, rw_id, rt_code, house_code, head_name, kk_count, member_count, officer_name, sorting_status, updated_at')
        .is('deleted_at', null)
        .order('updated_at', { ascending: false })
        .limit(100),
    ]);

    return {
      rwList: rwRes.data || [],
      households: hhRes.data || [],
    };
  });
}

export async function saveHouseholdAdminAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('masagi');
    const input = householdSchema.parse(rawInput);

    const db = getSupabaseAdminClient();
    if (!db) throw new AppActionError('Konfigurasi database server belum aktif.', 'CONFIG_ERROR');

    const id = input.id || `hh_${nanoid(12)}`;
    const { data, error } = await db
      .from('masagi_households')
      .upsert(
        {
          id,
          rw_id: input.rwId,
          rt_code: sanitizePlainText(input.rtCode),
          house_code: sanitizePlainText(input.houseCode),
          head_name: sanitizePlainText(input.headName),
          kk_count: input.kkCount,
          member_count: input.memberCount,
          officer_name: sanitizePlainText(input.officerName || ctx.profile.full_name),
          sorting_status: input.sortingStatus,
          notes: sanitizePlainText(input.notes),
          last_monitored_at: new Date().toISOString(),
          deleted_at: null,
        },
        { onConflict: 'id' }
      )
      .select('id, rw_id, rt_code, house_code, sorting_status')
      .single();

    if (error) throw new AppActionError('Gagal menyimpan data rumah warga.', 'DB_ERROR');

    await writeAuditLog({
      moduleId: 'masagi',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: input.id ? 'UPDATE' : 'CREATE',
      targetTable: 'masagi_households',
      targetId: data.id,
      afterJson: { rw_id: data.rw_id, rt_code: data.rt_code, sorting_status: data.sorting_status },
    });

    await refreshDashboardMaterializedView('masagi');
    revalidatePath('/masagi');
    revalidatePath('/admin/masagi');
    return data;
  });
}
