# 04 — Incident Response & Rollback Runbook

Panduan penanganan cepat untuk Tech Lead saat terjadi insiden di lingkungan staging maupun produksi.

---

## Skenario 1: Materialized View Usang / Angka Dashboard Tidak Berubah
- **Gejala**: Petugas sudah menambah/menghapus data di Editor, tetapi angka KPI pada Dashboard Admin (`/admin/<modul>`) tidak ikut berubah.
- **Penyebab Umum**: Fungsi RPC `refresh_dashboard_views` gagal dipanggil, atau `UNIQUE INDEX` pada MV hilang sehingga `REFRESH CONCURRENTLY` error.
- **Penanganan**:
  1. Periksa log server/hosting untuk pesan error pada `refreshDashboardMaterializedView`.
  2. Buka Supabase Dashboard -> **SQL Editor** dan jalankan manual:
     ```sql
     REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_<modul>_dashboard;
     ```
  3. Jika muncul error *"cannot refresh materialized view concurrently without a unique index"*, periksa migrasi index unik MV di `supabase/migrations/` dan buat ulang index uniknya.

---

## Skenario 2: Sync WatermelonDB Macet / Konflik di Perangkat Petugas
- **Gejala**: Indikator *Pending Sync* di `AdminTopbar` tidak turun menjadi `0` meskipun perangkat sudah terhubung internet.
- **Penanganan**:
  1. Cek apakah sesi auth admin telah kedaluwarsa -> arahkan petugas login ulang melalui URL portal rahasia.
  2. Cek log server pada `pushSyncChanges` (`src/actions/syncActions.js`) untuk melihat apakah ada record yang ditolak validasi **Zod**.
  3. Jika database lokal perangkat korup dan tidak ada data kritis yang belum tercatat di tempat lain, arahkan petugas menekan tombol **Reset Cache Lokal & Tarik Ulang** (`resetLocalDb.js` -> `pullSyncChanges`).

---

## Skenario 3: URL Stealth Admin Login Bocor / Percobaan Akses Mencurigakan
- **Gejala**: Tautan `/portal/<slug>` tersebar ke pihak tidak berwenang atau terlihat lonjakan upaya login gagal di audit log.
- **Penanganan**:
  1. Segera buat nilai acak baru yang panjang untuk `ADMIN_PORTAL_SLUG` di environment variables hosting (Vercel/server).
  2. Lakukan **Redeploy** segera (URL portal lama otomatis mengembalikan `404 Not Found`).
  3. Buka `/admin/setting/audit-log` untuk memeriksa IP hash, waktu, dan akun yang ditargetkan.
  4. Nonaktifkan akun yang terindikasi kompromi, wajibkan ganti password, dan aktifkan **2FA TOTP** pada seluruh akun admin aktif.

---

## Skenario 4: Upload Gambar Gagal / Orphan Files di Storage
- **Gejala**: Gambar gagal diunggah (`UPLOAD_ERROR`) atau muncul banyak file gambar tidak terpakai di bucket Supabase Storage.
- **Penanganan**:
  1. Pastikan ukuran file <= 5 MB dan format biner asli (magic bytes) adalah JPEG/PNG/WebP.
  2. Pastikan bucket (`beranda`, `berita`, `masagi`) di Supabase Storage sudah ada dan policy akses server valid.
  3. Untuk membersihkan *orphan files*, cocokkan daftar path pada bucket Storage dengan kolom `storage_path` / `cover_storage_path` di tabel database.

---

## Skenario 5: Rollback Deployment & Database
- **Rollback Aplikasi**:
  - Gunakan fitur **Instant Rollback** ke deployment stabil terakhir di platform hosting (Vercel), atau jalankan `git revert <commit-bermasalah>` pada branch `main` (jangan `git push --force`).
- **Rollback Database**:
  - **Dilarang** menjalankan `DROP TABLE` di produksi saat insiden.
  - Gunakan skrip kompensasi (`ALTER TABLE ...`) yang aman, atau gunakan fitur **Daily Backup / Point-in-Time Recovery (PITR)** di Supabase Cloud Dashboard.
