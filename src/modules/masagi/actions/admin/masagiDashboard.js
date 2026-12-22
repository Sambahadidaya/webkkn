'use server';

import { actionWrapper } from '@/core/actionWrapper';
import { readDashboardMaterializedView } from '@/db/materializedViews';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { requireModuleRole } from '@/security/rbac';

const EMPTY_MASAGI_MV = {
  total_rw: 0,
  piloting_rw_count: 0,
  total_households: 0,
  sorting_households: 0,
  sorting_percentage: 0,
  total_organic_kg: 0,
  total_inorganic_kg: 0,
  total_residue_kg: 0,
  total_jelantah_liter: 0,
  total_sarpras: 0,
  layak_sarpras: 0,
  active_mitra_jelantah: 0,
  refreshed_at: null,
};

export async function getMasagiDashboardSummary() {
  return actionWrapper(async () => {
    await requireModuleRole('masagi');
    const mv = await readDashboardMaterializedView('masagi');
    return mv || EMPTY_MASAGI_MV;
  });
}

export async function getMasagiAuditLogs() {
  return actionWrapper(async () => {
    await requireModuleRole('masagi');
    const db = getSupabaseAdminClient();
    if (!db) return [];

    const { data } = await db
      .from('core_audit_logs')
      .select('id, actor_email, actor_role, action, target_table, target_id, created_at')
      .eq('module_id', 'masagi')
      .order('created_at', { ascending: false })
      .limit(50);

    return data || [];
  });
}
