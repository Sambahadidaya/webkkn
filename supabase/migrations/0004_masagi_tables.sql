-- ==============================================================================
-- 0004_masagi_tables.sql
-- Tabel domain Modul MASAGI: multi-RW, metrik bulanan sampah, rumah warga,
-- sarpras, mitra jelantah (QR auto-generate dari map_url), dan galeri/peta.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.masagi_rw (
  id TEXT PRIMARY KEY,
  rw_code TEXT NOT NULL UNIQUE,
  rw_name TEXT NOT NULL,
  is_piloting BOOLEAN NOT NULL DEFAULT FALSE,
  total_rt INTEGER NOT NULL DEFAULT 0 CHECK (total_rt >= 0),
  total_households INTEGER NOT NULL DEFAULT 0 CHECK (total_households >= 0),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_masagi_rw_updated_at ON public.masagi_rw;
CREATE TRIGGER trg_masagi_rw_updated_at
  BEFORE UPDATE ON public.masagi_rw
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.masagi_monthly_metrics (
  id TEXT PRIMARY KEY,
  rw_id TEXT NOT NULL REFERENCES public.masagi_rw(id) ON DELETE CASCADE,
  period_month DATE NOT NULL,
  sorting_households INTEGER NOT NULL DEFAULT 0 CHECK (sorting_households >= 0),
  total_households INTEGER NOT NULL DEFAULT 0 CHECK (total_households >= 0),
  organic_kg NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (organic_kg >= 0),
  inorganic_kg NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (inorganic_kg >= 0),
  residue_kg NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (residue_kg >= 0),
  jelantah_liter NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (jelantah_liter >= 0),
  notes TEXT NOT NULL DEFAULT '',
  deleted_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (rw_id, period_month)
);

CREATE INDEX IF NOT EXISTS idx_masagi_metrics_period
  ON public.masagi_monthly_metrics (period_month DESC, rw_id);
CREATE INDEX IF NOT EXISTS idx_masagi_metrics_updated
  ON public.masagi_monthly_metrics (updated_at DESC);

DROP TRIGGER IF EXISTS trg_masagi_monthly_metrics_updated_at ON public.masagi_monthly_metrics;
CREATE TRIGGER trg_masagi_monthly_metrics_updated_at
  BEFORE UPDATE ON public.masagi_monthly_metrics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Data rumah tangga warga (kolom sensitif HANYA boleh diakses Admin;
-- publik wajib melalui view masked public.v_masagi_households_public)
CREATE TABLE IF NOT EXISTS public.masagi_households (
  id TEXT PRIMARY KEY,
  rw_id TEXT NOT NULL REFERENCES public.masagi_rw(id) ON DELETE CASCADE,
  rt_code TEXT NOT NULL,
  house_code TEXT NOT NULL,
  head_name TEXT NOT NULL DEFAULT '',
  nik_hash TEXT NOT NULL DEFAULT '',
  kk_count INTEGER NOT NULL DEFAULT 1 CHECK (kk_count >= 0),
  member_count INTEGER NOT NULL DEFAULT 1 CHECK (member_count >= 0),
  officer_name TEXT NOT NULL DEFAULT '',
  sorting_status TEXT NOT NULL DEFAULT 'belum_memilah'
    CHECK (sorting_status IN ('memilah', 'belum_memilah', 'konsisten')),
  last_monitored_at TIMESTAMPTZ,
  notes TEXT NOT NULL DEFAULT '',
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_masagi_households_rw_rt_status
  ON public.masagi_households (rw_id, rt_code, sorting_status)
  WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_masagi_households_updated
  ON public.masagi_households (updated_at DESC);

DROP TRIGGER IF EXISTS trg_masagi_households_updated_at ON public.masagi_households;
CREATE TRIGGER trg_masagi_households_updated_at
  BEFORE UPDATE ON public.masagi_households
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.masagi_sarpras (
  id TEXT PRIMARY KEY,
  rw_id TEXT NOT NULL REFERENCES public.masagi_rw(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'umum',
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 0),
  condition_status TEXT NOT NULL DEFAULT 'layak'
    CHECK (condition_status IN ('layak', 'perlu_perbaikan', 'rusak')),
  location_note TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_masagi_sarpras_rw ON public.masagi_sarpras (rw_id, condition_status);

DROP TRIGGER IF EXISTS trg_masagi_sarpras_updated_at ON public.masagi_sarpras;
CREATE TRIGGER trg_masagi_sarpras_updated_at
  BEFORE UPDATE ON public.masagi_sarpras
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.masagi_mitra_jelantah (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  rw_id TEXT REFERENCES public.masagi_rw(id) ON DELETE SET NULL,
  address TEXT NOT NULL DEFAULT '',
  contact_phone TEXT NOT NULL DEFAULT '',
  map_url TEXT NOT NULL,
  operating_hours TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_masagi_mitra_active ON public.masagi_mitra_jelantah (is_active);

DROP TRIGGER IF EXISTS trg_masagi_mitra_updated_at ON public.masagi_mitra_jelantah;
CREATE TRIGGER trg_masagi_mitra_updated_at
  BEFORE UPDATE ON public.masagi_mitra_jelantah
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.masagi_gallery (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'kegiatan'
    CHECK (category IN ('kegiatan', 'peta', 'sarpras', 'edukasi')),
  image_url TEXT NOT NULL,
  storage_path TEXT NOT NULL DEFAULT '',
  rw_id TEXT REFERENCES public.masagi_rw(id) ON DELETE SET NULL,
  is_featured_map BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_masagi_gallery_active_cat
  ON public.masagi_gallery (is_active, category, sort_order ASC);

DROP TRIGGER IF EXISTS trg_masagi_gallery_updated_at ON public.masagi_gallery;
CREATE TRIGGER trg_masagi_gallery_updated_at
  BEFORE UPDATE ON public.masagi_gallery
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed RW Kelurahan Sukaluyu (idempoten, mencakup RW 01 - RW 12, RW 04 piloting awal)
INSERT INTO public.masagi_rw (id, rw_code, rw_name, is_piloting, total_rt, total_households)
VALUES
  ('rw_01', '01', 'RW 01', FALSE, 6, 0),
  ('rw_02', '02', 'RW 02', FALSE, 6, 0),
  ('rw_03', '03', 'RW 03', FALSE, 7, 0),
  ('rw_04', '04', 'RW 04', TRUE,  8, 0),
  ('rw_05', '05', 'RW 05', FALSE, 6, 0),
  ('rw_06', '06', 'RW 06', FALSE, 7, 0),
  ('rw_07', '07', 'RW 07', FALSE, 6, 0),
  ('rw_08', '08', 'RW 08', FALSE, 5, 0),
  ('rw_09', '09', 'RW 09', FALSE, 6, 0),
  ('rw_10', '10', 'RW 10', FALSE, 5, 0),
  ('rw_11', '11', 'RW 11', FALSE, 5, 0),
  ('rw_12', '12', 'RW 12', FALSE, 5, 0)
ON CONFLICT (rw_code) DO NOTHING;
