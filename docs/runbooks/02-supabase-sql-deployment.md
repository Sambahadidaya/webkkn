# 02 — Supabase SQL Deployment (Tanpa CLI)

Dokumen ini menjelaskan prosedur standar pengelolaan skema database, Row Level Security (RLS), dan Materialized Views pada **Supabase Cloud** secara manual melalui **SQL Editor** tanpa Supabase CLI.

---

## 1. Prinsip & Pembagian Wewenang Database

- **Kelompok 1, 2, dan 3**: Tidak memiliki akses eksekusi langsung ke Supabase Cloud produksi/staging. Kelompok hanya boleh menulis **draf skrip SQL** di `supabase/migrations/` dan mengajukannya melalui Pull Request.
- **Tech Lead**: Bertanggung jawab meninjau keamanan SQL (prefix tabel, tipe ID, RLS policy, dampak ke Materialized View) dan mengeksekusinya secara berurutan di Supabase Dashboard -> **SQL Editor**.

---

## 2. Konvensi Penamaan & Idempotensi SQL

Setiap file migrasi di `supabase/migrations/` wajib:
1. Menggunakan nomor urut 4 digit: `0001_core_tables.sql`, `0002_beranda_tables.sql`, dst.
2. Menggunakan prefix tabel sesuai modul agar tidak bertabrakan:
   - Core/Setting: `core_*`
   - Beranda: `beranda_*`
   - Berita: `berita_*`
   - MASAGI: `masagi_*`
   - Materialized View: `mv_<modul>_dashboard`
3. Bersifat **idempoten** (aman dijalankan ulang tanpa error):
   - Gunakan `CREATE TABLE IF NOT EXISTS ...`
   - Gunakan `CREATE OR REPLACE FUNCTION ...`
   - Gunakan `CREATE INDEX IF NOT EXISTS ...` / `CREATE UNIQUE INDEX IF NOT EXISTS ...`
   - Untuk policy RLS, gunakan `DROP POLICY IF EXISTS "..." ON ...;` sebelum `CREATE POLICY ...`.

---

## 3. SOP Eksekusi Migrasi (Tech Lead)

1. **Review Draf PR**: Pastikan seluruh tabel baru mengaktifkan RLS (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`) dan tidak mengekspos kolom sensitif (seperti NIK/nama warga) ke role `anon`.
2. **Eksekusi Berurutan di SQL Editor**: Jalankan file migrasi di Dashboard Supabase Cloud secara berurutan dari nomor terkecil hingga terbaru (`0001` -> `0008`).
3. **Verifikasi Pasca-Eksekusi**:
   - Buka tab **Authentication -> Policies** (atau **Table Editor**) dan pastikan seluruh tabel berstatus **RLS Enabled**.
   - Verifikasi seluruh Materialized View terisi dengan benar:
     ```sql
     SELECT * FROM public.mv_beranda_dashboard LIMIT 1;
     SELECT * FROM public.mv_berita_dashboard LIMIT 1;
     SELECT * FROM public.mv_masagi_dashboard LIMIT 1;
     SELECT * FROM public.mv_setting_dashboard LIMIT 1;
     ```
   - Uji fungsi RPC penyegaran dashboard:
     ```sql
     SELECT public.refresh_dashboard_views('all');
     ```
   - Pastikan setiap MV memiliki `UNIQUE INDEX` agar `REFRESH MATERIALIZED VIEW CONCURRENTLY` tidak gagal saat dipanggil bersamaan.

---

## 4. Penjadwalan Otomatis `pg_cron` (Opsional)

Aktifkan ekstensi `pg_cron` di Supabase Dashboard (**Database -> Extensions**) untuk menyegarkan `mv_masagi_dashboard` secara berkala setiap 15 menit sebagai cadangan jika terjadi *bulk update*:

```sql
SELECT cron.schedule(
  'refresh-masagi-mv-15m',
  '*/15 * * * *',
  $$REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_masagi_dashboard;$$
);
```

Untuk memeriksa jadwal cron yang aktif:
```sql
SELECT jobid, schedule, command, active FROM cron.job;
```
