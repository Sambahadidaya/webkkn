-- ==============================================================================
-- 0006_rls_policies_all.sql
-- Aktivasi RLS ketat di seluruh tabel + GRANT eksplisit + View Masked Publik.
-- ==============================================================================

-- Pastikan hak akses schema & tabel diberikan ke role Supabase
-- (RLS tetap mengontrol baris apa saja yang boleh diakses masing-masing role)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Hak baca anon hanya pada tabel publik non-sensitif (bukan core_* dan bukan masagi_households mentah)
GRANT SELECT ON
  public.beranda_hero_slides,
  public.beranda_sections,
  public.beranda_social_links,
  public.berita_categories,
  public.berita_articles,
  public.berita_media,
  public.masagi_rw,
  public.masagi_monthly_metrics,
  public.masagi_sarpras,
  public.masagi_mitra_jelantah,
  public.masagi_gallery
TO anon;

-- Pastikan core_audit_logs tidak pernah punya hak UPDATE/DELETE untuk authenticated/anon
REVOKE UPDATE, DELETE ON public.core_audit_logs FROM anon, authenticated;

-- Helper fungsi RBAC berbasis session auth.uid()
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.core_profiles
    WHERE id = auth.uid() AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.current_admin_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.core_profiles
  WHERE id = auth.uid() AND is_active = TRUE
  LIMIT 1;
$$;

-- Aktifkan RLS di semua tabel
ALTER TABLE public.core_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.core_site_assets ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.beranda_hero_slides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beranda_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beranda_social_links ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.berita_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.berita_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.berita_media ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.masagi_rw ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.masagi_monthly_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.masagi_households ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.masagi_sarpras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.masagi_mitra_jelantah ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.masagi_gallery ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- 1. CORE TABLES RLS
-- ==============================================================================
DROP POLICY IF EXISTS "Self or superadmin read core_profiles" ON public.core_profiles;
CREATE POLICY "Self or superadmin read core_profiles"
  ON public.core_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.current_admin_role() = 'superadmin');

DROP POLICY IF EXISTS "Superadmin manage core_profiles" ON public.core_profiles;
CREATE POLICY "Superadmin manage core_profiles"
  ON public.core_profiles FOR ALL
  TO authenticated
  USING (public.current_admin_role() = 'superadmin')
  WITH CHECK (public.current_admin_role() = 'superadmin');

DROP POLICY IF EXISTS "Self update own non-role profile" ON public.core_profiles;
CREATE POLICY "Self update own non-role profile"
  ON public.core_profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "Active admin read role_permissions" ON public.core_role_permissions;
CREATE POLICY "Active admin read role_permissions"
  ON public.core_role_permissions FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Superadmin manage role_permissions" ON public.core_role_permissions;
CREATE POLICY "Superadmin manage role_permissions"
  ON public.core_role_permissions FOR ALL
  TO authenticated
  USING (public.current_admin_role() = 'superadmin')
  WITH CHECK (public.current_admin_role() = 'superadmin');

-- core_audit_logs: APPEND-ONLY (SELECT & INSERT saja; UPDATE & DELETE DILARANG untuk SEMUA role termasuk superadmin)
DROP POLICY IF EXISTS "Admin read scoped audit logs" ON public.core_audit_logs;
CREATE POLICY "Admin read scoped audit logs"
  ON public.core_audit_logs FOR SELECT
  TO authenticated
  USING (
    public.current_admin_role() = 'superadmin'
    OR (public.current_admin_role() = 'admin_beranda' AND module_id = 'beranda')
    OR (public.current_admin_role() = 'admin_berita'  AND module_id = 'berita')
    OR (public.current_admin_role() = 'admin_masagi'  AND module_id = 'masagi')
    OR actor_id = auth.uid()
  );

DROP POLICY IF EXISTS "Active admin insert audit logs" ON public.core_audit_logs;
CREATE POLICY "Active admin insert audit logs"
  ON public.core_audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

DROP POLICY IF EXISTS "Admin manage site assets" ON public.core_site_assets;
CREATE POLICY "Admin manage site assets"
  ON public.core_site_assets FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- ==============================================================================
-- 2. BERANDA TABLES RLS
-- ==============================================================================
DROP POLICY IF EXISTS "Public read active hero slides" ON public.beranda_hero_slides;
CREATE POLICY "Public read active hero slides"
  ON public.beranda_hero_slides FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE OR public.current_admin_role() IN ('superadmin', 'admin_beranda'));

DROP POLICY IF EXISTS "Admin manage hero slides" ON public.beranda_hero_slides;
CREATE POLICY "Admin manage hero slides"
  ON public.beranda_hero_slides FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_beranda'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_beranda'));

DROP POLICY IF EXISTS "Public read active beranda sections" ON public.beranda_sections;
CREATE POLICY "Public read active beranda sections"
  ON public.beranda_sections FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE OR public.current_admin_role() IN ('superadmin', 'admin_beranda'));

DROP POLICY IF EXISTS "Admin manage beranda sections" ON public.beranda_sections;
CREATE POLICY "Admin manage beranda sections"
  ON public.beranda_sections FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_beranda'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_beranda'));

DROP POLICY IF EXISTS "Public read active social links" ON public.beranda_social_links;
CREATE POLICY "Public read active social links"
  ON public.beranda_social_links FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE OR public.current_admin_role() IN ('superadmin', 'admin_beranda'));

DROP POLICY IF EXISTS "Admin manage social links" ON public.beranda_social_links;
CREATE POLICY "Admin manage social links"
  ON public.beranda_social_links FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_beranda'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_beranda'));

-- ==============================================================================
-- 3. BERITA TABLES RLS
-- ==============================================================================
DROP POLICY IF EXISTS "Public read active berita categories" ON public.berita_categories;
CREATE POLICY "Public read active berita categories"
  ON public.berita_categories FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE OR public.current_admin_role() IN ('superadmin', 'admin_berita'));

DROP POLICY IF EXISTS "Admin manage berita categories" ON public.berita_categories;
CREATE POLICY "Admin manage berita categories"
  ON public.berita_categories FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_berita'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_berita'));

DROP POLICY IF EXISTS "Public read published berita articles" ON public.berita_articles;
CREATE POLICY "Public read published berita articles"
  ON public.berita_articles FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.current_admin_role() IN ('superadmin', 'admin_berita'));

DROP POLICY IF EXISTS "Admin manage berita articles" ON public.berita_articles;
CREATE POLICY "Admin manage berita articles"
  ON public.berita_articles FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_berita'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_berita'));

DROP POLICY IF EXISTS "Public read berita media" ON public.berita_media;
CREATE POLICY "Public read berita media"
  ON public.berita_media FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admin manage berita media" ON public.berita_media;
CREATE POLICY "Admin manage berita media"
  ON public.berita_media FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_berita'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_berita'));

-- ==============================================================================
-- 4. MASAGI TABLES RLS + PRIVACY MASKING VIEW
-- ==============================================================================
DROP POLICY IF EXISTS "Public read masagi rw" ON public.masagi_rw;
CREATE POLICY "Public read masagi rw"
  ON public.masagi_rw FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admin manage masagi rw" ON public.masagi_rw;
CREATE POLICY "Admin manage masagi rw"
  ON public.masagi_rw FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_masagi'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_masagi'));

DROP POLICY IF EXISTS "Public read masagi monthly metrics" ON public.masagi_monthly_metrics;
CREATE POLICY "Public read masagi monthly metrics"
  ON public.masagi_monthly_metrics FOR SELECT
  TO anon, authenticated
  USING (deleted_at IS NULL OR public.current_admin_role() IN ('superadmin', 'admin_masagi'));

DROP POLICY IF EXISTS "Admin manage masagi monthly metrics" ON public.masagi_monthly_metrics;
CREATE POLICY "Admin manage masagi monthly metrics"
  ON public.masagi_monthly_metrics FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_masagi'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_masagi'));

-- KETAT: Tabel mentah masagi_households TIDAK boleh dibaca anon (melindungi nama, NIK, KK/jiwa, petugas)
DROP POLICY IF EXISTS "Admin only read masagi households" ON public.masagi_households;
CREATE POLICY "Admin only read masagi households"
  ON public.masagi_households FOR SELECT
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_masagi'));

DROP POLICY IF EXISTS "Admin manage masagi households" ON public.masagi_households;
CREATE POLICY "Admin manage masagi households"
  ON public.masagi_households FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_masagi'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_masagi'));

-- View Masked Publik khusus monitoring rumah (nol data sensitif)
CREATE OR REPLACE VIEW public.v_masagi_households_public AS
SELECT
  h.id,
  h.rw_id,
  r.rw_code,
  r.rw_name,
  h.rt_code,
  h.house_code,
  h.sorting_status,
  h.last_monitored_at,
  h.updated_at
FROM public.masagi_households h
JOIN public.masagi_rw r ON r.id = h.rw_id
WHERE h.deleted_at IS NULL;

GRANT SELECT ON public.v_masagi_households_public TO anon, authenticated;

DROP POLICY IF EXISTS "Public read active masagi sarpras" ON public.masagi_sarpras;
CREATE POLICY "Public read active masagi sarpras"
  ON public.masagi_sarpras FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE OR public.current_admin_role() IN ('superadmin', 'admin_masagi'));

DROP POLICY IF EXISTS "Admin manage masagi sarpras" ON public.masagi_sarpras;
CREATE POLICY "Admin manage masagi sarpras"
  ON public.masagi_sarpras FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_masagi'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_masagi'));

DROP POLICY IF EXISTS "Public read active mitra jelantah" ON public.masagi_mitra_jelantah;
CREATE POLICY "Public read active mitra jelantah"
  ON public.masagi_mitra_jelantah FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE OR public.current_admin_role() IN ('superadmin', 'admin_masagi'));

DROP POLICY IF EXISTS "Admin manage mitra jelantah" ON public.masagi_mitra_jelantah;
CREATE POLICY "Admin manage mitra jelantah"
  ON public.masagi_mitra_jelantah FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_masagi'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_masagi'));

DROP POLICY IF EXISTS "Public read active masagi gallery" ON public.masagi_gallery;
CREATE POLICY "Public read active masagi gallery"
  ON public.masagi_gallery FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE OR public.current_admin_role() IN ('superadmin', 'admin_masagi'));

DROP POLICY IF EXISTS "Admin manage masagi gallery" ON public.masagi_gallery;
CREATE POLICY "Admin manage masagi gallery"
  ON public.masagi_gallery FOR ALL
  TO authenticated
  USING (public.current_admin_role() IN ('superadmin', 'admin_masagi'))
  WITH CHECK (public.current_admin_role() IN ('superadmin', 'admin_masagi'));
