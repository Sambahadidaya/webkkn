# AGENTS.md — Panduan Kerja AI Agent Proyek Website Modular Monolith Kelurahan Sukaluyu

File ini berlaku **netral untuk seluruh AI Coding Agent** (Cursor, GitHub Copilot, Gemini, Claude, Windsurf, Cline, dan lainnya) yang digunakan oleh **Tech Lead** maupun **Kelompok 1 (Beranda)**, **Kelompok 2 (MASAGI)**, dan **Kelompok 3 (Berita)**.

Setiap AI Agent **wajib membaca dan mematuhi** file ini serta seluruh dokumentasi di folder `docs/` sebelum membuat, mengubah, atau menghapus file apa pun.

## 1. Identifikasi Peran Sebelum Bekerja

Sebelum menulis kode, pastikan kamu mengetahui kelompok/peran yang sedang dibantu (jika pengguna belum menyebutkannya, tanyakan singkat atau ikuti batas folder yang sedang dibuka):
- **Kelompok 1 (`beranda`)**: Hanya boleh mengubah file di dalam `src/modules/beranda/`.
- **Kelompok 2 (`masagi`)**: Hanya boleh mengubah file di dalam `src/modules/masagi/` dan mengusulkan draf SQL di `supabase/migrations/` (tanpa mengeksekusi langsung ke cloud).
- **Kelompok 3 (`berita`)**: Hanya boleh mengubah file di dalam `src/modules/berita/`.
- **Tech Lead (`core` & `setting`)**: Berwenang mengelola `src/app/`, `src/proxy.js`, `src/core/`, `src/config/`, `src/security/`, `src/db/`, `src/watermelon/`, `src/services/`, `src/schema/`, `src/actions/`, `src/ui/`, `src/components/`, `src/hooks/`, `src/lib/`, `src/modules/setting/`, `supabase/`, dan `docs/`.

**LARANGAN KERAS**: Kelompok 1, 2, dan 3 **dilarang keras** mengedit file di dalam folder modul milik kelompok lain atau mengubah file inti (`src/core/`, `src/proxy.js`, `src/app/layout.jsx`, `src/ui/theme.js`, `package.json`) tanpa persetujuan Tech Lead. Rujuk `docs/codebase/01-folder-ownership.md`.

## 2. Aturan Arsitektur Wajib (Non-Negotiable)

1. **JavaScript ES6+ Murni (Tanpa TypeScript)**:
   - Jangan pernah membuat file `.ts` atau `.tsx`.
   - Gunakan `.jsx` khusus untuk komponen React & halaman, dan `.js` untuk logika, Server Actions, skema Zod, dan utilitas.
   - Dokumentasikan kontrak objek menggunakan JSDoc dan validasi *runtime* dengan **Zod v4**. Rujuk `docs/codebase/02-coding-conventions.md`.
2. **Zero REST API**:
   - Jangan membuat route API di `src/app/api/**` kecuali atas instruksi eksplisit Tech Lead untuk kebutuhan *webhook* eksternal.
   - Seluruh pembacaan data memakai Server Components dan seluruh mutasi memakai **Next.js Server Actions** (`"use server"`) dengan format respons seragam `{ ok, data, error, code? }` lewat `src/core/actionWrapper.js`.
3. **Zero `NEXT_PUBLIC_*`**:
   - **Dilarang keras** membuat atau membaca variabel lingkungan berawalan `NEXT_PUBLIC_*`.
   - Klien/browser tidak boleh menginisialisasi klien Supabase secara langsung. Semua akses Supabase hanya terjadi di sisi server melalui `src/db/supabaseServer.js`. Rujuk `docs/security/01-zero-next-public-policy.md`.
4. **Next.js 16 `src/proxy.js` & Stealth Admin**:
   - Jangan membuat `middleware.js` — gunakan `src/proxy.js`.
   - Jangan pernah menambahkan tombol, tautan, atau komentar HTML bertuliskan "Login Admin" atau "Login Kelurahan" di halaman publik mana pun. Rujuk `docs/security/02-stealth-admin-and-proxy.md`.
5. **Isolasi Modul & Integrasi Beranda**:
   - Dilarang mengimpor file internal antar modul (`src/modules/A` ke `src/modules/B`).
   - Integrasi cuplikan Berita atau MASAGI di Beranda wajib melalui *Exported Public Widget* yang terdaftar di `manifest.js` dan dipanggil lewat `src/core/registry.js`. Rujuk `docs/architecture/02-manifest-and-registry.md`.
6. **Dashboard Admin Wajib Materialized Views**:
   - Seluruh halaman Dashboard Admin (`Beranda`, `Berita`, `MASAGI`, `Setting`) wajib membaca ringkasan dari Materialized View (`mv_*_dashboard`), bukan kueri agregasi berat langsung ke tabel mentah. Rujuk `docs/architecture/03-database-and-mv.md`.
7. **Offline-First WatermelonDB Khusus Admin**:
   - **Jangan pernah** mengimpor atau memuat WatermelonDB di halaman Public (`/` , `/berita`, `/masagi`).
   - WatermelonDB hanya aktif di halaman Admin untuk mendukung PWA Serwist dan Android Capacitor. Rujuk `docs/architecture/04-offline-watermelon-sync.md`.

## 3. Aturan Keamanan Wajib

- **Defense in Depth**: Setiap Server Action di `actions/admin/*` wajib memanggil `requireModuleRole('<module_id>')` dan validasi `zod` di baris paling atas, lalu mencatat aktivitas mutasi ke `core_audit_logs` via `src/security/auditLogger.js`.
- **Upload File Aman**: Semua unggahan gambar wajib melewati `src/security/uploadGuard.js` (cek ukuran -> `file-type` *magic bytes* -> `sharp` re-encode WebP & strip EXIF -> rename `nanoid`).
- **Sanitasi Berita**: Konten Markdown/HTML berita wajib disanitasi dengan `src/security/sanitize.js` (`xss`) di sisi server sebelum masuk database.
- **Privasi Warga MASAGI**: Query publik `getMasagiPublic.js` tidak boleh mengembalikan kolom sensitif warga (nama lengkap, NIK, jumlah KK/jiwa, nama petugas). Rujuk `docs/security/03-rbac-rls-and-audit.md` dan `docs/security/04-upload-xss-and-2fa.md`.

## 4. Aturan UI/UX, Tema & Ikonografi

- **Zero Color Hardcode**: Jangan menulis warna hex (`#...`), `rgb(...)`, atau warna Tailwind mentah secara acak. Gunakan token dari `src/ui/theme.js` (global) dan `src/modules/<modul>/theme/theme.js` (aksen modul & warna grafik Chart.js).
- **Dark Mode & Light Mode**: Setiap komponen baru wajib mendukung mode terang dan gelap secara kontras (WCAG AA) dengan `next-themes`.
- **Standar Ikon Ganda**:
  - **Semua ikon UI** wajib menggunakan `lucide-react`.
  - **`@fortawesome/react-fontawesome` + `@fortawesome/free-brands-svg-icons`** digunakan **eksklusif** untuk ikon media sosial melalui komponen `src/ui/SocialIcon.jsx`.
- **Animasi**: Jangan mengaktifkan Lenis di perangkat *touch*/mobile dan selalu hormati `prefers-reduced-motion` pada animasi GSAP. Rujuk `docs/architecture/05-theming-and-icons.md`.

## 5. Daftar Referensi Dokumentasi (`docs/`)

Sebelum mengerjakan fitur tertentu, baca file terkait:
- Arsitektur & Integrasi: `docs/architecture/01-system-overview.md` s.d. `05-theming-and-icons.md`
- Keamanan & RBAC: `docs/security/01-zero-next-public-policy.md` s.d. `04-upload-xss-and-2fa.md`
- Operasional & Build: `docs/runbooks/01-local-setup-guide.md` s.d. `04-incident-and-rollback.md`
- Standar Kode & Git: `docs/codebase/01-folder-ownership.md` s.d. `04-dependency-governance.md`

## 6. Checklist AI Agent Sebelum Mengakhiri Tugas

1. Pastikan tidak ada file di luar zona folder kelompok yang tersentuh.
2. Pastikan nol pemakaian `NEXT_PUBLIC_*`, nol file `.ts/.tsx`, nol warna hex *hardcode*, dan nol tombol login di halaman publik.
3. Pastikan setiap Server Action admin punya `requireModuleRole`, validasi `zod`, pencatatan `auditLogger`, dan pemanggilan refresh Materialized View jika mengubah metrik dashboard.
4. Pastikan tidak ada penambahan package baru ke `package.json` tanpa izin Tech Lead (`docs/codebase/04-dependency-governance.md`).
