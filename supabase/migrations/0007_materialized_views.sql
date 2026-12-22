-- ==============================================================================
-- 0007_materialized_views.sql
-- 4 Materialized Views khusus Dashboard Admin + UNIQUE INDEX untuk
-- REFRESH MATERIALIZED VIEW CONCURRENTLY.
-- ==============================================================================

-- 1. Dashboard Beranda
DROP MATERIALIZED VIEW IF EXISTS public.mv_beranda_dashboard;
CREATE MATERIALIZED VIEW public.mv_beranda_dashboard AS
SELECT
  1 AS singleton_id,
  (SELECT COUNT(*) FROM public.beranda_hero_slides)::INTEGER AS total_slides,
  (SELECT COUNT(*) FROM public.beranda_hero_slides WHERE is_active = TRUE)::INTEGER AS active_slides,
  (SELECT COUNT(*) FROM public.beranda_sections WHERE is_active = TRUE)::INTEGER AS active_sections,
  (SELECT COUNT(*) FROM public.beranda_social_links WHERE is_active = TRUE)::INTEGER AS active_social_links,
  (SELECT COUNT(*) FROM public.core_site_assets WHERE module_id = 'beranda')::INTEGER AS total_media_assets,
  (SELECT MAX(updated_at) FROM public.beranda_hero_slides) AS last_slide_updated_at,
  NOW() AS refreshed_at;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_beranda_dashboard_singleton
  ON public.mv_beranda_dashboard (singleton_id);

-- 2. Dashboard Berita
DROP MATERIALIZED VIEW IF EXISTS public.mv_berita_dashboard;
CREATE MATERIALIZED VIEW public.mv_berita_dashboard AS
SELECT
  1 AS singleton_id,
  (SELECT COUNT(*) FROM public.berita_articles)::INTEGER AS total_articles,
  (SELECT COUNT(*) FROM public.berita_articles WHERE status = 'published')::INTEGER AS published_articles,
  (SELECT COUNT(*) FROM public.berita_articles WHERE status = 'draft')::INTEGER AS draft_articles,
  (SELECT COUNT(*) FROM public.berita_articles WHERE status = 'archived')::INTEGER AS archived_articles,
  (SELECT COUNT(*) FROM public.berita_categories WHERE is_active = TRUE)::INTEGER AS active_categories,
  COALESCE((SELECT SUM(view_count) FROM public.berita_articles WHERE status = 'published'), 0)::BIGINT AS total_views,
  COALESCE(
    (
      SELECT jsonb_agg(jsonb_build_object('category', c.name, 'count', COALESCE(a.cnt, 0)) ORDER BY c.sort_order)
      FROM public.berita_categories c
      LEFT JOIN (
        SELECT category_id, COUNT(*) AS cnt
        FROM public.berita_articles
        WHERE status = 'published'
        GROUP BY category_id
      ) a ON a.category_id = c.id
      WHERE c.is_active = TRUE
    ),
    '[]'::jsonb
  ) AS category_distribution,
  NOW() AS refreshed_at;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_berita_dashboard_singleton
  ON public.mv_berita_dashboard (singleton_id);

-- 3. Dashboard MASAGI
DROP MATERIALIZED VIEW IF EXISTS public.mv_masagi_dashboard;
CREATE MATERIALIZED VIEW public.mv_masagi_dashboard AS
SELECT
  1 AS singleton_id,
  (SELECT COUNT(*) FROM public.masagi_rw)::INTEGER AS total_rw,
  (SELECT COUNT(*) FROM public.masagi_rw WHERE is_piloting = TRUE)::INTEGER AS piloting_rw_count,
  (SELECT COUNT(*) FROM public.masagi_households WHERE deleted_at IS NULL)::INTEGER AS total_households,
  (SELECT COUNT(*) FROM public.masagi_households WHERE deleted_at IS NULL AND sorting_status IN ('memilah', 'konsisten'))::INTEGER AS sorting_households,
  CASE
    WHEN (SELECT COUNT(*) FROM public.masagi_households WHERE deleted_at IS NULL) > 0
    THEN ROUND(
      (SELECT COUNT(*) FROM public.masagi_households WHERE deleted_at IS NULL AND sorting_status IN ('memilah', 'konsisten'))::NUMERIC * 100
      / (SELECT COUNT(*) FROM public.masagi_households WHERE deleted_at IS NULL)::NUMERIC,
      2
    )
    ELSE 0
  END AS sorting_percentage,
  COALESCE((SELECT SUM(organic_kg) FROM public.masagi_monthly_metrics WHERE deleted_at IS NULL), 0)::NUMERIC(12, 2) AS total_organic_kg,
  COALESCE((SELECT SUM(inorganic_kg) FROM public.masagi_monthly_metrics WHERE deleted_at IS NULL), 0)::NUMERIC(12, 2) AS total_inorganic_kg,
  COALESCE((SELECT SUM(residue_kg) FROM public.masagi_monthly_metrics WHERE deleted_at IS NULL), 0)::NUMERIC(12, 2) AS total_residue_kg,
  COALESCE((SELECT SUM(jelantah_liter) FROM public.masagi_monthly_metrics WHERE deleted_at IS NULL), 0)::NUMERIC(12, 2) AS total_jelantah_liter,
  (SELECT COUNT(*) FROM public.masagi_sarpras WHERE is_active = TRUE)::INTEGER AS total_sarpras,
  (SELECT COUNT(*) FROM public.masagi_sarpras WHERE is_active = TRUE AND condition_status = 'layak')::INTEGER AS layak_sarpras,
  (SELECT COUNT(*) FROM public.masagi_mitra_jelantah WHERE is_active = TRUE)::INTEGER AS active_mitra_jelantah,
  NOW() AS refreshed_at;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_masagi_dashboard_singleton
  ON public.mv_masagi_dashboard (singleton_id);

-- 4. Dashboard Setting
DROP MATERIALIZED VIEW IF EXISTS public.mv_setting_dashboard;
CREATE MATERIALIZED VIEW public.mv_setting_dashboard AS
SELECT
  1 AS singleton_id,
  (SELECT COUNT(*) FROM public.core_profiles)::INTEGER AS total_admins,
  (SELECT COUNT(*) FROM public.core_profiles WHERE is_active = TRUE)::INTEGER AS active_admins,
  (SELECT COUNT(*) FROM public.core_profiles WHERE is_active = FALSE)::INTEGER AS inactive_admins,
  (SELECT COUNT(*) FROM public.core_profiles WHERE is_active = TRUE AND mfa_enabled = TRUE)::INTEGER AS mfa_enabled_admins,
  (SELECT COUNT(*) FROM public.core_profiles WHERE role = 'superadmin' AND is_active = TRUE)::INTEGER AS superadmin_count,
  (SELECT COUNT(*) FROM public.core_profiles WHERE role = 'admin_beranda' AND is_active = TRUE)::INTEGER AS admin_beranda_count,
  (SELECT COUNT(*) FROM public.core_profiles WHERE role = 'admin_berita' AND is_active = TRUE)::INTEGER AS admin_berita_count,
  (SELECT COUNT(*) FROM public.core_profiles WHERE role = 'admin_masagi' AND is_active = TRUE)::INTEGER AS admin_masagi_count,
  (SELECT COUNT(*) FROM public.core_audit_logs WHERE created_at >= NOW() - INTERVAL '24 hours')::INTEGER AS audit_logs_24h,
  (SELECT COUNT(*) FROM public.core_audit_logs)::BIGINT AS total_audit_logs,
  NOW() AS refreshed_at;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_setting_dashboard_singleton
  ON public.mv_setting_dashboard (singleton_id);

-- Hak baca MV hanya untuk authenticated admin (Server Actions / Server Components)
REVOKE ALL ON public.mv_beranda_dashboard FROM anon;
REVOKE ALL ON public.mv_berita_dashboard FROM anon;
REVOKE ALL ON public.mv_masagi_dashboard FROM anon;
REVOKE ALL ON public.mv_setting_dashboard FROM anon;

GRANT SELECT ON public.mv_beranda_dashboard TO authenticated, service_role;
GRANT SELECT ON public.mv_berita_dashboard TO authenticated, service_role;
GRANT SELECT ON public.mv_masagi_dashboard TO authenticated, service_role;
GRANT SELECT ON public.mv_setting_dashboard TO authenticated, service_role;
