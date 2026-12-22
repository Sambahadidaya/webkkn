-- ==============================================================================
-- 0001_core_auth_rbac_audit.sql
-- Tabel inti: core_profiles, core_role_permissions, core_audit_logs (append-only),
-- dan core_site_assets. Idempoten untuk eksekusi langsung di Supabase SQL Editor.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. Profil Admin & RBAC
CREATE TABLE IF NOT EXISTS public.core_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'admin_berita'
    CHECK (role IN ('superadmin', 'admin_beranda', 'admin_berita', 'admin_masagi')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  avatar_url TEXT,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_core_profiles_role ON public.core_profiles (role);
CREATE INDEX IF NOT EXISTS idx_core_profiles_active ON public.core_profiles (is_active);

DROP TRIGGER IF EXISTS trg_core_profiles_updated_at ON public.core_profiles;
CREATE TRIGGER trg_core_profiles_updated_at
  BEFORE UPDATE ON public.core_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Matriks Izin Role per Modul
CREATE TABLE IF NOT EXISTS public.core_role_permissions (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL
    CHECK (role IN ('superadmin', 'admin_beranda', 'admin_berita', 'admin_masagi')),
  module_id TEXT NOT NULL
    CHECK (module_id IN ('beranda', 'berita', 'masagi', 'setting', 'profile')),
  can_read BOOLEAN NOT NULL DEFAULT FALSE,
  can_write BOOLEAN NOT NULL DEFAULT FALSE,
  can_delete BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (role, module_id)
);

INSERT INTO public.core_role_permissions (id, role, module_id, can_read, can_write, can_delete)
VALUES
  -- superadmin: akses penuh seluruh modul
  ('perm_sa_beranda', 'superadmin', 'beranda', TRUE, TRUE, TRUE),
  ('perm_sa_berita', 'superadmin', 'berita', TRUE, TRUE, TRUE),
  ('perm_sa_masagi', 'superadmin', 'masagi', TRUE, TRUE, TRUE),
  ('perm_sa_setting', 'superadmin', 'setting', TRUE, TRUE, TRUE),
  ('perm_sa_profile', 'superadmin', 'profile', TRUE, TRUE, FALSE),
  -- admin_beranda
  ('perm_ab_beranda', 'admin_beranda', 'beranda', TRUE, TRUE, TRUE),
  ('perm_ab_profile', 'admin_beranda', 'profile', TRUE, TRUE, FALSE),
  -- admin_berita
  ('perm_an_berita', 'admin_berita', 'berita', TRUE, TRUE, TRUE),
  ('perm_an_profile', 'admin_berita', 'profile', TRUE, TRUE, FALSE),
  -- admin_masagi
  ('perm_am_masagi', 'admin_masagi', 'masagi', TRUE, TRUE, TRUE),
  ('perm_am_profile', 'admin_masagi', 'profile', TRUE, TRUE, FALSE)
ON CONFLICT (role, module_id) DO UPDATE SET
  can_read = EXCLUDED.can_read,
  can_write = EXCLUDED.can_write,
  can_delete = EXCLUDED.can_delete;

-- 3. Global Audit Logs (STRICTLY APPEND-ONLY)
CREATE TABLE IF NOT EXISTS public.core_audit_logs (
  id TEXT PRIMARY KEY,
  module_id TEXT NOT NULL
    CHECK (module_id IN ('core', 'beranda', 'berita', 'masagi', 'setting', 'profile')),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT,
  actor_role TEXT NOT NULL DEFAULT 'unknown',
  action TEXT NOT NULL,
  target_table TEXT NOT NULL DEFAULT '',
  target_id TEXT NOT NULL DEFAULT '',
  before_json JSONB,
  after_json JSONB,
  ip_hash TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_core_audit_logs_module ON public.core_audit_logs (module_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_core_audit_logs_actor ON public.core_audit_logs (actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_core_audit_logs_action ON public.core_audit_logs (action, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_core_audit_logs_created_at ON public.core_audit_logs (created_at DESC);

CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'core_audit_logs bersifat append-only: UPDATE dan DELETE dilarang.';
END;
$$;

DROP TRIGGER IF EXISTS trg_core_audit_logs_no_update ON public.core_audit_logs;
CREATE TRIGGER trg_core_audit_logs_no_update
  BEFORE UPDATE OR DELETE ON public.core_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_log_mutation();

-- 4. Registrasi Aset Media Terunggah (untuk pelacakan & pembersihan orphan files)
CREATE TABLE IF NOT EXISTS public.core_site_assets (
  id TEXT PRIMARY KEY,
  module_id TEXT NOT NULL
    CHECK (module_id IN ('core', 'beranda', 'berita', 'masagi', 'setting')),
  bucket TEXT NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  public_url TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'image/webp',
  size_bytes BIGINT NOT NULL DEFAULT 0,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_core_site_assets_module ON public.core_site_assets (module_id, created_at DESC);
