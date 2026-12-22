# 03 — Database Architecture, Materialized Views & RLS

## 1. Model Pengelolaan Supabase Cloud (Tanpa CLI)
Database utama berjalan di **Supabase Cloud (PostgreSQL)** tanpa Supabase CLI lokal:
1. Setiap perubahan skema ditulis sebagai file SQL bernomor di `supabase/migrations/000X_*.sql` dengan pola idempoten.
2. Kelompok 1, 2, dan 3 hanya mengajukan draf SQL melalui Pull Request.
3. **Hanya Tech Lead** yang mengeksekusi SQL final secara berurutan di Supabase Dashboard -> **SQL Editor** (lihat `docs/runbooks/02-supabase-sql-deployment.md`).

---

## 2. Konvensi Penamaan Tabel & Primary Key

| Modul | Prefix | Tabel Utama |
| :--- | :--- | :--- |
| **Core / Setting** | `core_*` | `core_profiles`, `core_role_permissions`, `core_audit_logs`, `core_site_assets` |
| **Beranda** (Kelompok 1) | `beranda_*` | `beranda_hero_slides`, `beranda_sections`, `beranda_social_links` |
| **MASAGI** (Kelompok 2) | `masagi_*` | `masagi_rw`, `masagi_monthly_metrics`, `masagi_households`, `masagi_sarpras`, `masagi_mitra_jelantah`, `masagi_gallery` |
| **Berita** (Kelompok 3) | `berita_*` | `berita_categories`, `berita_articles`, `berita_media` |

- **Primary Key**: Memakai `TEXT` berformat `<prefix>_<nanoid>` (misal `sld_...`, `brt_...`, `soc_...`), kecuali kolom yang berelasi langsung ke `auth.users(id)` yang bertipe `UUID`.
- **Timestamp**: Gunakan `TIMESTAMPTZ DEFAULT now()` untuk `created_at` dan `updated_at`.

---

## 3. Materialized Views untuk Seluruh Dashboard Admin

Semua halaman Dashboard Admin (`/admin/<modul>`) **wajib** membaca Materialized View melalui `readDashboardMaterializedView('<modul>')` di `@/db/materializedViews` agar tidak menjalankan kueri agregasi berat (`COUNT`, `SUM`, `GROUP BY`) pada tabel operasional setiap kali halaman dibuka.

| Materialized View | Cakupan Metrik | Pemicu Refresh |
| :--- | :--- | :--- |
| `mv_beranda_dashboard` | `total_slides`, `active_slides`, `active_sections`, `active_social_links`, `total_media_assets`, `refreshed_at` | `refreshDashboardMaterializedView('beranda')` pasca-mutasi hero/profil/sosmed |
| `mv_berita_dashboard` | `total_articles`, `published_articles`, `draft_articles`, `archived_articles`, `active_categories`, `total_views`, `refreshed_at` | `refreshDashboardMaterializedView('berita')` pasca-mutasi artikel |
| `mv_masagi_dashboard` | 5 KPI utama, perbandingan bulan per RW, rasio sarpras layak | `refreshDashboardMaterializedView('masagi')` pasca-sync/import Excel + `pg_cron` 15 menit |
| `mv_setting_dashboard` | Jumlah admin aktif/nonaktif per role, rasio 2FA, log harian | `refreshDashboardMaterializedView('setting')` pasca-mutasi user/RBAC |

### Syarat Wajib `REFRESH CONCURRENTLY`
- Setiap Materialized View **wajib memiliki `UNIQUE INDEX`** (misalnya pada kolom `singleton_id` atau `rw_id`). Tanpa unique index, `REFRESH MATERIALIZED VIEW CONCURRENTLY` akan gagal.
- Pemanggilan refresh dibungkus dalam fungsi PostgreSQL `public.refresh_dashboard_views(target_module TEXT)` dengan `SECURITY DEFINER`, sehingga Server Action cukup memanggil helper:
  ```js
  import { refreshDashboardMaterializedView } from '@/db/materializedViews';
  await refreshDashboardMaterializedView('berita');
  ```

---

## 4. Klien Database Server (`src/db/`)
- **`createSupabaseServerClient()` (`@/db/supabaseServer`)**: Digunakan untuk pembacaan data publik dan pengecekan sesi user aktif (menggunakan cookie SSR & tunduk pada RLS).
- **`getSupabaseAdminClient()` (`@/db/supabaseAdmin`)**: Menggunakan `SUPABASE_SERVICE_ROLE_KEY` khusus di dalam Server Action admin **setelah** `requireModuleRole('<modul>')` lolos. Jangan pernah dipakai di halaman publik!
