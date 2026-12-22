import { createSupabaseServerClient } from '@/db/supabaseServer';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';

const MV_NAME_BY_MODULE = {
  beranda: 'mv_beranda_dashboard',
  berita: 'mv_berita_dashboard',
  masagi: 'mv_masagi_dashboard',
  setting: 'mv_setting_dashboard',
};

/**
 * Membaca ringkasan Materialized View untuk halaman Dashboard Admin.
 * @param {'beranda'|'berita'|'masagi'|'setting'} moduleId
 */
export async function readDashboardMaterializedView(moduleId) {
  const mvName = MV_NAME_BY_MODULE[moduleId];
  if (!mvName) {
    throw new Error(`Materialized view tidak dikenal untuk modul: ${moduleId}`);
  }

  const supabase = getSupabaseAdminClient() || (await createSupabaseServerClient());
  if (!supabase) return null;

  const { data, error } = await supabase.from(mvName).select('*').limit(1).maybeSingle();
  if (error) {
    console.error(`[MV Read Error: ${mvName}]`, error.message);
    return null;
  }
  return data;
}

/**
 * Memicu RPC `refresh_dashboard_views` secara concurrent setelah mutasi admin.
 * @param {'all'|'beranda'|'berita'|'masagi'|'setting'} targetModule
 */
export async function refreshDashboardMaterializedView(targetModule = 'all') {
  const supabase = getSupabaseAdminClient() || (await createSupabaseServerClient());
  if (!supabase) return { ok: false, skipped: true };

  const { data, error } = await supabase.rpc('refresh_dashboard_views', {
    target_module: targetModule,
  });

  if (error) {
    console.error(`[MV Refresh Error: ${targetModule}]`, error.message);
    return { ok: false, error: error.message };
  }

  return { ok: true, data };
}
