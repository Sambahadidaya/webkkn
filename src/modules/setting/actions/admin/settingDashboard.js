'use server';

import { actionWrapper } from '@/core/actionWrapper';
import { readDashboardMaterializedView } from '@/db/materializedViews';
import { requireSuperadmin } from '@/security/rbac';

const EMPTY_SETTING_SUMMARY = {
  total_admins: 0,
  active_admins: 0,
  inactive_admins: 0,
  mfa_enabled_admins: 0,
  superadmin_count: 0,
  admin_beranda_count: 0,
  admin_berita_count: 0,
  admin_masagi_count: 0,
  audit_logs_24h: 0,
  total_audit_logs: 0,
  refreshed_at: null,
};

/**
 * Membaca ringkasan Dashboard Setting dari Materialized View `mv_setting_dashboard`.
 */
export async function getSettingDashboardSummary() {
  return actionWrapper(async () => {
    await requireSuperadmin();
    const mv = await readDashboardMaterializedView('setting');
    return mv || EMPTY_SETTING_SUMMARY;
  });
}
