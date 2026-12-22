# 01 — Folder Ownership Matrix

Dokumen ini menetapkan batas hak ubah file agar **Kelompok 1**, **Kelompok 2**, **Kelompok 3**, dan **Tech Lead** dapat bekerja paralel tanpa saling menimpa kode (*merge conflict*).

## Matriks Kepemilikan Folder

| Zona Direktori | Pemilik Sah | Boleh Diubah Oleh Kelompok Lain? | Catatan |
| :--- | :--- | :--- | :--- |
| `src/modules/beranda/**` | **Kelompok 1 (Beranda)** | Tidak | Halaman utama, hero slider, profil kelurahan, agregator widget, admin beranda |
| `src/modules/masagi/**` | **Kelompok 2 (MASAGI)** | Tidak | Pemantauan sampah/warga, grafik publik, admin & offline sync MASAGI |
| `src/modules/berita/**` | **Kelompok 3 (Berita)** | Tidak | Portal berita, detail markdown, widget `LatestNewsWidget`, admin berita |
| `src/modules/setting/**` | **Tech Lead** | Tidak | Manajemen user, role, audit log global |
| `src/app/**`, `src/proxy.js` | **Tech Lead** | Tidak | Route wrapper publik/admin & stealth proxy. Ajukan ke Lead jika butuh route baru |
| `src/core/**`, `src/config/**`, `src/security/**` | **Tech Lead** | Tidak | Registry, `actionWrapper`, RBAC, audit logger, upload guard, sanitasi |
| `src/db/**`, `src/watermelon/**`, `src/services/**` | **Tech Lead** | Tidak | Koneksi Supabase server/admin, Materialized View helper, storage service |
| `src/ui/**`, `src/components/**`, `src/hooks/**`, `src/lib/**` | **Tech Lead** | Tidak | Komponen UI & utilitas bersama — **bebas di-import** oleh semua kelompok via `@/ui/*`, `@/lib/*` |
| `supabase/migrations/**` | **Tech Lead** | Draf via PR saja | Kelompok boleh mengusulkan draf SQL; eksekusi ke Supabase Cloud hanya oleh Lead |
| `docs/**`, `AGENTS.md`, `package.json` | **Tech Lead** | Tidak | Dokumentasi arsitektur, aturan AI agent, dan daftar dependensi |

## Struktur Internal Standar Setiap Modul

Setiap kelompok mengikuti kerangka folder yang seragam di dalam `src/modules/<nama-modul>/`:

```text
src/modules/<nama-modul>/
├── manifest.js          # Kontrak metadata modul, navigasi, role, dan homeWidgets
├── theme/
│   └── theme.js         # Token styling khusus modul (Lapis 2 — zero hex hardcode)
├── schema/
│   └── <modul>Schema.js # Skema validasi Zod v4
├── actions/
│   ├── public/          # Server Actions / data loader untuk halaman publik
│   └── admin/           # Server Actions terproteksi RBAC + Audit Log + Refresh MV
├── public/
│   ├── *Page.jsx        # Entry-point halaman publik (diimpor oleh src/app/(public)/)
│   ├── components/      # Komponen internal halaman publik modul
│   └── widgets/         # Exported Public Widget untuk Beranda (jika ada)
└── admin/
    ├── *DashboardPage.jsx
    ├── *EditorPage.jsx
    └── *LogPage.jsx
```

## Aturan Isolasi & Eskalasi

1. **Dilarang Cross-Module Import**: File di `src/modules/beranda/` **tidak boleh** mengimpor langsung file dari `src/modules/berita/` atau `src/modules/masagi/`. Semua integrasi widget di Beranda wajib melewati `getActiveHomeWidgets()` di `@/core/registry`.
2. **Permintaan Komponen / Route / Library Baru**: Jika sebuah kelompok membutuhkan komponen UI generik baru (misal *DateRangePicker*), route baru di `src/app/`, atau package npm baru, ajukan ke **Tech Lead** melalui grup koordinasi atau issue/PR terpisah agar ditempatkan di `src/ui/`, `src/lib/`, atau `src/app/`.
3. **Verifikasi Sebelum Push**: Selalu jalankan `git status` atau `git diff --name-only origin/dev` sebelum push untuk memastikan nol perubahan di luar folder kelompok Anda.
