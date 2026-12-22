'use server';

import { actionWrapper, AppActionError } from '@/core/actionWrapper';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { requireSuperadmin } from '@/security/rbac';
import { auditFilterSchema } from '@/modules/setting/schema/settingSchema';

/**
 * Mengambil Global Audit Log lintas modul (khusus Superadmin).
 */
export async function listGlobalAuditLogsAction(rawInput = {}) {
  return actionWrapper(async () => {
    await requireSuperadmin();
    const input = auditFilterSchema.parse(rawInput);

    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      return { items: [], total: 0, page: input.page, pageSize: input.pageSize };
    }

    const from = (input.page - 1) * input.pageSize;
    const to = from + input.pageSize - 1;

    let query = supabase
      .from('core_audit_logs')
      .select(
        'id, module_id, actor_id, actor_email, actor_role, action, target_table, target_id, ip_hash, created_at',
        { count: 'exact' }
      )
      .order('created_at', { ascending: false })
      .range(from, to);

    if (input.moduleId !== 'all') {
      query = query.eq('module_id', input.moduleId);
    }

    if (input.search) {
      const term = input.search.replace(/[%_,]/g, '');
      query = query.or(
        `actor_email.ilike.%${term}%,action.ilike.%${term}%,target_table.ilike.%${term}%,target_id.ilike.%${term}%`
      );
    }

    const { data, count, error } = await query;
    if (error) {
      throw new AppActionError('Gagal memuat Global Audit Log.', 'DB_ERROR');
    }

    return {
      items: data || [],
      total: count || 0,
      page: input.page,
      pageSize: input.pageSize,
    };
  });
}
