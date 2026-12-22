-- ==============================================================================
-- 0005_storage_buckets_rls.sql
-- Pengaturan bucket Supabase Storage per modul + kebijakan RLS objek storage.
-- ==============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('beranda', 'beranda', TRUE,  5242880,  ARRAY['image/webp', 'image/jpeg', 'image/png']),
  ('berita',  'berita',  TRUE,  5242880,  ARRAY['image/webp', 'image/jpeg', 'image/png']),
  ('masagi',  'masagi',  TRUE,  10485760, ARRAY['image/webp', 'image/jpeg', 'image/png', 'application/pdf']),
  ('core',    'core',    FALSE, 5242880,  ARRAY['image/webp', 'image/jpeg', 'image/png', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read untuk bucket publik (beranda, berita, masagi)
DROP POLICY IF EXISTS "Public read module media" ON storage.objects;
CREATE POLICY "Public read module media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('beranda', 'berita', 'masagi'));

-- Upload/Update/Delete hanya oleh admin aktif yang sesuai modul (server action via service role juga diizinkan)
DROP POLICY IF EXISTS "Admin write beranda bucket" ON storage.objects;
CREATE POLICY "Admin write beranda bucket"
  ON storage.objects FOR ALL
  TO authenticated
  USING (
    bucket_id = 'beranda'
    AND EXISTS (
      SELECT 1 FROM public.core_profiles p
      WHERE p.id = auth.uid() AND p.is_active = TRUE
        AND p.role IN ('superadmin', 'admin_beranda')
    )
  )
  WITH CHECK (
    bucket_id = 'beranda'
    AND EXISTS (
      SELECT 1 FROM public.core_profiles p
      WHERE p.id = auth.uid() AND p.is_active = TRUE
        AND p.role IN ('superadmin', 'admin_beranda')
    )
  );

DROP POLICY IF EXISTS "Admin write berita bucket" ON storage.objects;
CREATE POLICY "Admin write berita bucket"
  ON storage.objects FOR ALL
  TO authenticated
  USING (
    bucket_id = 'berita'
    AND EXISTS (
      SELECT 1 FROM public.core_profiles p
      WHERE p.id = auth.uid() AND p.is_active = TRUE
        AND p.role IN ('superadmin', 'admin_berita')
    )
  )
  WITH CHECK (
    bucket_id = 'berita'
    AND EXISTS (
      SELECT 1 FROM public.core_profiles p
      WHERE p.id = auth.uid() AND p.is_active = TRUE
        AND p.role IN ('superadmin', 'admin_berita')
    )
  );

DROP POLICY IF EXISTS "Admin write masagi bucket" ON storage.objects;
CREATE POLICY "Admin write masagi bucket"
  ON storage.objects FOR ALL
  TO authenticated
  USING (
    bucket_id = 'masagi'
    AND EXISTS (
      SELECT 1 FROM public.core_profiles p
      WHERE p.id = auth.uid() AND p.is_active = TRUE
        AND p.role IN ('superadmin', 'admin_masagi')
    )
  )
  WITH CHECK (
    bucket_id = 'masagi'
    AND EXISTS (
      SELECT 1 FROM public.core_profiles p
      WHERE p.id = auth.uid() AND p.is_active = TRUE
        AND p.role IN ('superadmin', 'admin_masagi')
    )
  );

DROP POLICY IF EXISTS "Superadmin access core bucket" ON storage.objects;
CREATE POLICY "Superadmin access core bucket"
  ON storage.objects FOR ALL
  TO authenticated
  USING (
    bucket_id = 'core'
    AND EXISTS (
      SELECT 1 FROM public.core_profiles p
      WHERE p.id = auth.uid() AND p.is_active = TRUE
        AND p.role = 'superadmin'
    )
  )
  WITH CHECK (
    bucket_id = 'core'
    AND EXISTS (
      SELECT 1 FROM public.core_profiles p
      WHERE p.id = auth.uid() AND p.is_active = TRUE
        AND p.role = 'superadmin'
    )
  );
