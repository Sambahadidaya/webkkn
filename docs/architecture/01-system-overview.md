# 01 — System Overview (Modular Monolith)

## 1. Ringkasan Arsitektur
Website Kelurahan Sukaluyu dibangun menggunakan arsitektur **Modular Monolith** di atas **Next.js 16 (App Router, JavaScript ES6+ murni)** dengan **Supabase Cloud (PostgreSQL + Auth + Storage)**. Satu repositori dan satu proses *deployment* menampung empat modul domain independen yang terisolasi secara ketat agar **3 kelompok developer** dan **Tech Lead** dapat bekerja paralel tanpa saling mengganggu.

```text
Browser / PWA / Capacitor Android
        │
        ▼
┌──────────────────────────────────────────────────────────┐
│  Next.js 16 App Router + src/proxy.js (Stealth Guard)    │
│  src/app/ (Thin Route Wrappers — Milik Tech Lead)        │
└───────────────────────────┬──────────────────────────────┘
                            │  via src/core/registry.js
        ┌───────────────────┼───────────────────┬──────────────────┐
        ▼                   ▼                   ▼                  ▼
  src/modules/        src/modules/        src/modules/       src/modules/
    beranda             masagi              berita             setting
  (Kelompok 1)        (Kelompok 2)        (Kelompok 3)       (Tech Lead)
        │                   │                   │                  │
        └───────────────────┴───────────────────┴──────────────────┘
                            │  Server Components & Server Actions
                            ▼
┌──────────────────────────────────────────────────────────┐
│  Shared Core: src/db/, src/security/, src/services/,     │
│  src/ui/, src/lib/, src/watermelon/ (Admin Offline Only) │
└───────────────────────────┬──────────────────────────────┘
                            ▼
              Supabase Cloud (PostgreSQL + RLS + MV + Storage)
```

---

## 2. Empat Modul Utama

| Modul | Pengembang | Surface Public | Surface Admin | Fokus Utama |
| :--- | :--- | :--- | :--- | :--- |
| **Beranda** | **Kelompok 1** | `/` | `/admin/beranda/*` | Hero slider dinamis (crop 16:9), profil kelurahan, sosmed footer, agregator widget Berita & MASAGI |
| **MASAGI** | **Kelompok 2** | `/masagi` | `/admin/masagi/*` | Monitoring sampah & pemilahan multi-RW, sarpras, mitra jelantah QR, galeri, offline sync lapangan |
| **Berita** | **Kelompok 3** | `/berita`, `/berita/[slug]` | `/admin/berita/*` | Portal berita 2 kolom desktop, pencarian, kategori, arsip bulanan, editor Markdown + sanitasi XSS |
| **Setting** | **Tech Lead** | *(Tidak ada)* | `/admin/setting/*`, `/admin/profile` | Akun admin, RBAC lintas modul, Global Audit Log, ganti password & 2FA TOTP |

---

## 3. Prinsip Desain Inti (Non-Negotiable)

1. **Zero REST API**: Seluruh pembacaan data menggunakan **Server Components** dan seluruh mutasi menggunakan **Next.js Server Actions** (`'use server'`). Tidak ada `src/app/api/**` kecuali atas izin khusus Tech Lead untuk webhook eksternal.
2. **Zero `NEXT_PUBLIC_*`**: Tidak ada kredensial, URL Supabase, atau anon key yang masuk ke bundle JavaScript browser. Semua koneksi database terjadi di sisi server melalui `src/db/supabaseServer.js` dan `src/db/supabaseAdmin.js`.
3. **Materialized Views untuk Dashboard Admin**: Seluruh halaman Dashboard Admin (`/admin/<modul>`) membaca ringkasan pre-agregasi dari `mv_<modul>_dashboard` agar waktu muat instan dan tidak membebani tabel operasional.
4. **Offline-First Khusus Admin**: **WatermelonDB** hanya dimuat di area Admin (`/admin/*`) untuk mendukung PWA Serwist & Android Capacitor. Halaman Public (`/`, `/berita`, `/masagi`) 100% bebas WatermelonDB agar ringan dan ramah SEO.
5. **Thin Route Wrappers**: Folder `src/app/` hanya berisi pembungkus tipis (cek RBAC admin via `getActiveAdminContext` + `hasModuleAccess`, lalu merender komponen halaman dari `src/modules/<modul>/`).
6. **Progressive Streaming (`<Suspense>`)**: Bagian halaman yang melakukan kueri database dibungkus `<Suspense fallback={<Skeleton... />}>` sehingga header dan kerangka halaman langsung muncul instan sambil konten mengalir bertahap.

---

## 4. Peta Bacaan Dokumentasi
- **Ingin memahami cara kerja navigasi & widget lintas modul?** -> `docs/architecture/02-manifest-and-registry.md`
- **Ingin tahu tabel, RLS, dan Materialized View?** -> `docs/architecture/03-database-and-mv.md`
- **Ingin bekerja dengan Git, branch, dan Pull Request?** -> `docs/codebase/03-git-branching-and-pr.md`
- **Ingin melihat aturan keamanan & RBAC?** -> `docs/security/01-zero-next-public-policy.md` s.d. `04-upload-xss-and-2fa.md`
