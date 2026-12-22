-- ==============================================================================
-- 0003_berita_tables.sql
-- Tabel domain Modul Berita: kategori, artikel (markdown + sanitized), & media.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.berita_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_berita_categories_active
  ON public.berita_categories (is_active, sort_order ASC);

DROP TRIGGER IF EXISTS trg_berita_categories_updated_at ON public.berita_categories;
CREATE TRIGGER trg_berita_categories_updated_at
  BEFORE UPDATE ON public.berita_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.berita_articles (
  id TEXT PRIMARY KEY,
  category_id TEXT REFERENCES public.berita_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT NOT NULL DEFAULT '',
  content_md TEXT NOT NULL DEFAULT '',
  content_html_sanitized TEXT NOT NULL DEFAULT '',
  cover_url TEXT NOT NULL DEFAULT '',
  cover_storage_path TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL DEFAULT 'Redaksi Kelurahan Sukaluyu',
  view_count INTEGER NOT NULL DEFAULT 0,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_berita_articles_status_pub
  ON public.berita_articles (status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_berita_articles_category
  ON public.berita_articles (category_id, status);
CREATE INDEX IF NOT EXISTS idx_berita_articles_slug
  ON public.berita_articles (slug);

DROP TRIGGER IF EXISTS trg_berita_articles_updated_at ON public.berita_articles;
CREATE TRIGGER trg_berita_articles_updated_at
  BEFORE UPDATE ON public.berita_articles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.berita_media (
  id TEXT PRIMARY KEY,
  article_id TEXT REFERENCES public.berita_articles(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  mime_type TEXT NOT NULL DEFAULT 'image/webp',
  size_bytes BIGINT NOT NULL DEFAULT 0,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed kategori berita default (idempoten)
INSERT INTO public.berita_categories (id, name, slug, description, sort_order, is_active)
VALUES
  ('cat_pengumuman', 'Pengumuman', 'pengumuman', 'Informasi dan pengumuman resmi kelurahan', 1, TRUE),
  ('cat_kegiatan', 'Kegiatan Warga', 'kegiatan-warga', 'Dokumentasi kegiatan kemasyarakatan di Sukaluyu', 2, TRUE),
  ('cat_lingkungan', 'Lingkungan & MASAGI', 'lingkungan-masagi', 'Kabar pengelolaan sampah dan program MASAGI', 3, TRUE),
  ('cat_pelayanan', 'Pelayanan Publik', 'pelayanan-publik', 'Pembaruan layanan administrasi kependudukan', 4, TRUE)
ON CONFLICT (slug) DO NOTHING;
