-- ==============================================================================
-- 0008_rpc_refresh_and_sync.sql
-- Fungsi RPC concurrent refresh Materialized Views & helper sinkronisasi
-- WatermelonDB (window 90 hari) untuk area Admin.
-- ==============================================================================

-- 1. Concurrent Refresh Materialized Views (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.refresh_dashboard_views(target_module TEXT DEFAULT 'all')
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  refreshed TEXT[] := ARRAY[]::TEXT[];
BEGIN
  IF target_module IN ('all', 'beranda') THEN
    REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_beranda_dashboard;
    refreshed := array_append(refreshed, 'mv_beranda_dashboard');
  END IF;

  IF target_module IN ('all', 'berita') THEN
    REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_berita_dashboard;
    refreshed := array_append(refreshed, 'mv_berita_dashboard');
  END IF;

  IF target_module IN ('all', 'masagi') THEN
    REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_masagi_dashboard;
    refreshed := array_append(refreshed, 'mv_masagi_dashboard');
  END IF;

  IF target_module IN ('all', 'setting') THEN
    REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_setting_dashboard;
    refreshed := array_append(refreshed, 'mv_setting_dashboard');
  END IF;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'refreshed', refreshed,
    'timestamp', NOW()
  );
END;
$$;

REVOKE ALL ON FUNCTION public.refresh_dashboard_views(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.refresh_dashboard_views(TEXT) TO authenticated, service_role;

-- 2. Helper Pull Sync WatermelonDB (Data Window 90 Hari Aktif)
CREATE OR REPLACE FUNCTION public.pull_masagi_sync(since_ts TIMESTAMPTZ DEFAULT NULL)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  cutoff_ts TIMESTAMPTZ := COALESCE(since_ts, NOW() - INTERVAL '90 days');
  households_changed JSONB;
  households_deleted JSONB;
  metrics_changed JSONB;
  metrics_deleted JSONB;
BEGIN
  -- Pastikan pemanggil adalah superadmin atau admin_masagi aktif (atau service_role)
  IF auth.role() <> 'service_role'
     AND COALESCE(public.current_admin_role(), '') NOT IN ('superadmin', 'admin_masagi') THEN
    RAISE EXCEPTION 'Forbidden: role tidak memiliki akses sinkronisasi MASAGI.';
  END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(h)), '[]'::jsonb)
  INTO households_changed
  FROM (
    SELECT id, rw_id, rt_code, house_code, head_name, kk_count, member_count,
           officer_name, sorting_status, last_monitored_at, notes, updated_at
    FROM public.masagi_households
    WHERE deleted_at IS NULL AND updated_at > cutoff_ts
    ORDER BY updated_at ASC
    LIMIT 2000
  ) h;

  SELECT COALESCE(jsonb_agg(id), '[]'::jsonb)
  INTO households_deleted
  FROM public.masagi_households
  WHERE deleted_at IS NOT NULL AND deleted_at > cutoff_ts;

  SELECT COALESCE(jsonb_agg(row_to_json(m)), '[]'::jsonb)
  INTO metrics_changed
  FROM (
    SELECT id, rw_id, period_month, sorting_households, total_households,
           organic_kg, inorganic_kg, residue_kg, jelantah_liter, notes, updated_at
    FROM public.masagi_monthly_metrics
    WHERE deleted_at IS NULL AND updated_at > cutoff_ts
    ORDER BY updated_at ASC
    LIMIT 500
  ) m;

  SELECT COALESCE(jsonb_agg(id), '[]'::jsonb)
  INTO metrics_deleted
  FROM public.masagi_monthly_metrics
  WHERE deleted_at IS NOT NULL AND deleted_at > cutoff_ts;

  RETURN jsonb_build_object(
    'timestamp', EXTRACT(EPOCH FROM NOW())::BIGINT * 1000,
    'changes', jsonb_build_object(
      'households', jsonb_build_object(
        'created', '[]'::jsonb,
        'updated', households_changed,
        'deleted', households_deleted
      ),
      'waste_metrics', jsonb_build_object(
        'created', '[]'::jsonb,
        'updated', metrics_changed,
        'deleted', metrics_deleted
      )
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.pull_masagi_sync(TIMESTAMPTZ) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pull_masagi_sync(TIMESTAMPTZ) TO authenticated, service_role;

-- ==============================================================================
-- OPSIONAL (aktifkan jika ekstensi pg_cron sudah dihidupkan di Supabase Cloud):
-- SELECT cron.schedule(
--   'refresh-masagi-mv-15m',
--   '*/15 * * * *',
--   $$REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_masagi_dashboard;$$
-- );
-- ==============================================================================
