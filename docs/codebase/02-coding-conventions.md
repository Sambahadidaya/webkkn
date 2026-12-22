# 02 — Coding Conventions (JS ES6+ & Next.js 16)

Dokumen ini menetapkan standar penulisan kode yang wajib diikuti oleh Tech Lead, seluruh kelompok, maupun AI Coding Agent.

---

## 1. Bahasa, Ekstensi File & Path Alias

- **JavaScript ES6+ Murni**: Dilarang keras membuat file `.ts` atau `.tsx`.
- **Konvensi Ekstensi**:
  - `.jsx` — semua komponen React, halaman (`*Page.jsx`), dan layout.
  - `.js` — Server Actions, skema Zod, manifest, theme, hooks, dan utilitas.
- **Konvensi Penamaan**:
  - Komponen React & halaman: `PascalCase` (contoh: `HeroSlider.jsx`, `BeritaListPage.jsx`).
  - Utilitas, skema, Server Actions: `camelCase` (contoh: `getBerandaData.js`, `beritaActions.js`).
  - Gunakan **named export** (`export function NamaKomponen()`) pada seluruh file di dalam `src/modules/*` agar kontrak impor dengan `src/app/` selalu eksplisit.
- **Path Alias**: Selalu gunakan `@/*` yang menunjuk ke `src/*` (contoh: `import { Card } from '@/ui/Card'`), hindari relative path bertingkat seperti `../../../../ui/Card`.
- **JSDoc**: Dokumentasikan kontrak parameter & nilai kembalian fungsi utilitas/action menggunakan komentar JSDoc.

---

## 2. Standar Penulisan Server Actions

### A. Pembacaan Data Publik (`actions/public/*.js`)
- Awali file dengan `'use server';`.
- Gunakan `createSupabaseServerClient()` dari `@/db/supabaseServer`.
- Selalu tangani kondisi `if (!supabase)` dengan nilai fallback aman agar halaman tidak crash saat env belum diset.
- Hanya pilih kolom yang benar-benar diperlukan (jangan `select('*')` untuk tabel yang memiliki data sensitif).

### B. Mutasi & Dashboard Admin (`actions/admin/*.js`)
- Awali file dengan `'use server';`.
- Bungkus **seluruh** fungsi admin dengan `actionWrapper` dari `@/core/actionWrapper` sehingga format respons seragam:
  ```js
  // Berhasil:
  return { ok: true, data: result, error: null };

  // Gagal:
  return { ok: false, data: null, error: 'Pesan aman untuk pengguna', code: 'FORBIDDEN' };
  ```
- Urutan eksekusi wajib (*Defense in Depth*) pada setiap Server Action mutasi admin:
  1. `const ctx = await requireModuleRole('<module_id>');`
  2. Validasi input dengan `schema.parse(...)` (Zod).
  3. Sanitasi string (`sanitizePlainText` / `sanitizeContent`) dan proses upload gambar via `uploadModuleImage` jika ada.
  4. Eksekusi query ke Supabase via `getSupabaseAdminClient()`. Jika error, lempar `new AppActionError('Pesan ramah pengguna', 'DB_ERROR')` — **jangan pernah membocorkan error SQL mentah ke UI**.
  5. Catat aktivitas ke `writeAuditLog(...)`.
  6. Segarkan dashboard dengan `refreshDashboardMaterializedView('<module_id>')`.
  7. Invalidasi cache halaman terkait dengan `revalidatePath(...)`.

---

## 3. Pola Server Component vs Client Component

- **Default ke Server Component**: Jangan tambahkan `'use client';` kecuali komponen benar-benar membutuhkan state (`useState`), efek (`useEffect`), event handler (`onClick`/`onSubmit`), atau API browser (`window`, `canvas`, GSAP).
- **Progressive Streaming (`<Suspense>`)**: Pisahkan bagian halaman yang butuh query database ke async sub-component dan bungkus dengan `<Suspense fallback={<Skeleton... />}>` agar header/kerangka halaman langsung tampil instan.
- **Zero `NEXT_PUBLIC_*`**: Browser tidak boleh mengakses env atau klien Supabase secara langsung.

---

## 4. Standar Komponen, Styling & Ikon

- **Menggabungkan Class**: Gunakan `cn()` dari `@/lib/cn` (`clsx` + `tailwind-merge`).
- **Zero Color Hardcode**: Dilarang menulis warna `#hex`, `rgb(...)`, atau warna Tailwind mentah (`bg-blue-500`, `text-gray-700`). Gunakan token semantik proyek:
  - Permukaan & teks: `bg-surface`, `bg-surface-muted`, `text-text-primary`, `text-text-secondary`, `text-text-muted`, `text-accent`, `bg-highlight`, `text-highlight-contrast`, `border-border-subtle`, `border-border-strong`.
  - Band halaman publik: `band-canvas`, `band-soft`, `band-ink` dipadukan dengan `<SectionDivider />`.
  - Token modul: impor dari `../theme/theme.js` modul masing-masing.
- **Komponen UI Shared**: Manfaatkan komponen yang sudah tersedia di `@/ui/` (`Button`, `Card`, `Badge`, `DataTable`, `Input`, `Select`, `Textarea`, `Skeleton`, `SectionDivider`, `SocialIcon`) agar tampilan konsisten di seluruh modul.
- **Standar Ikon Ganda**:
  - **Semua ikon UI**: wajib `lucide-react`.
  - **Ikon media sosial**: wajib `<SocialIcon platform="..." />` dari `@/ui/SocialIcon`.
- **Aksesibilitas & Animasi**:
  - Pastikan semua elemen interaktif memiliki `aria-label` (jika hanya ikon) dan kontras WCAG AA di Light & Dark Mode.
  - Selalu cek `window.matchMedia('(prefers-reduced-motion: reduce)').matches` sebelum menjalankan animasi GSAP.
