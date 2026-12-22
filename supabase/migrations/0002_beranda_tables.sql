-- ==============================================================================
-- 0002_beranda_tables.sql
-- Tabel domain Modul Beranda: hero slides, profil/sections kelurahan, & sosmed.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.beranda_hero_slides (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  storage_path TEXT NOT NULL DEFAULT '',
  cta_label TEXT NOT NULL DEFAULT '',
  cta_href TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_beranda_hero_active_order
  ON public.beranda_hero_slides (is_active, sort_order ASC);

DROP TRIGGER IF EXISTS trg_beranda_hero_slides_updated_at ON public.beranda_hero_slides;
CREATE TRIGGER trg_beranda_hero_slides_updated_at
  BEFORE UPDATE ON public.beranda_hero_slides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.beranda_sections (
  id TEXT PRIMARY KEY,
  section_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_beranda_sections_updated_at ON public.beranda_sections;
CREATE TRIGGER trg_beranda_sections_updated_at
  BEFORE UPDATE ON public.beranda_sections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.beranda_social_links (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL
    CHECK (platform IN ('instagram', 'facebook', 'youtube', 'tiktok', 'whatsapp', 'x')),
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_beranda_social_active_order
  ON public.beranda_social_links (is_active, sort_order ASC);

DROP TRIGGER IF EXISTS trg_beranda_social_links_updated_at ON public.beranda_social_links;
CREATE TRIGGER trg_beranda_social_links_updated_at
  BEFORE UPDATE ON public.beranda_social_links
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed profil default Kelurahan Sukaluyu (idempoten)
INSERT INTO public.beranda_sections (id, section_key, title, content, metadata, is_active)
VALUES (
  'sec_profil_utama',
  'profil_kelurahan',
  'Profil Singkat Kelurahan Sukaluyu',
  'Kelurahan Sukaluyu, Kecamatan Cibeunying Kaler, Kota Bandung berkomitmen menghadirkan pelayanan publik yang transparan, informatif, serta pengelolaan lingkungan berkelanjutan melalui program MASAGI.',
  '{"alamat":"Jl. Rereng Wulung No. 1, Sukaluyu, Kec. Cibeunying Kaler, Kota Bandung","jam_layanan":"Senin - Jumat, 08.00 - 15.30 WIB","telepon":"(022) 2500000"}'::jsonb,
  TRUE
)
ON CONFLICT (section_key) DO NOTHING;
