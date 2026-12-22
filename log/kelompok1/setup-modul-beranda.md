# Prompt Setup Ulang Modul Beranda — Kelompok 1 (`src/modules/beranda/`)

> **Cara Menggunakan File Ini**: Salin seluruh isi bagian **Prompt untuk AI Coding Agent** di bawah ini (atau arahkan AI Coding Agent Anda langsung ke file `@log/kelompok1/setup-modul-beranda.md`) untuk membangun ulang seluruh fitur **Modul Beranda** (Public & Admin) secara lengkap dan persis sesuai arsitektur proyek Website Kelurahan Sukaluyu.

---

## Prompt untuk AI Coding Agent

Kamu membantu **Kelompok 1** yang bertanggung jawab penuh atas **Modul Beranda** (`src/modules/beranda/`) pada proyek **Website Modular Monolith Kelurahan Sukaluyu** (Next.js 16 App Router, JavaScript ES6+ murni, Tailwind CSS, Supabase Server-Side).

Tugasmu adalah membangun ulang seluruh isi **Modul Beranda** (baik sisi **Public** maupun **Admin**) di dalam folder `src/modules/beranda/` secara lengkap, rapi, aman, dan **identik secara fungsional, data, keamanan, dan tampilan UI/UX** dengan spesifikasi di bawah ini.

---

### 1. Aturan Wajib & Batasan Folder (`AGENTS.md`)

1. **Batas Folder**: Kamu **HANYA boleh membuat/mengubah file di dalam `src/modules/beranda/`**. Dilarang mengubah file di `src/app/`, `src/core/`, `src/ui/`, `src/security/`, `src/db/`, `package.json`, atau modul kelompok lain (`src/modules/masagi/`, `src/modules/berita/`, `src/modules/setting/`).
2. **JavaScript ES6+ Murni**: Dilarang membuat file `.ts` atau `.tsx`. Gunakan `.jsx` untuk komponen React dan `.js` untuk logika, Server Actions, skema Zod, dan tema.
3. **Zero REST API & Zero `NEXT_PUBLIC_*`**: Semua query baca menggunakan Server Components/Server Actions (`'use server'`) lewat `@/db/supabaseServer` (public) atau `@/db/supabaseAdmin` (admin). Dilarang memakai `NEXT_PUBLIC_*` atau inisialisasi Supabase di client.
4. **Stealth Admin**: Jangan pernah menambahkan tombol/tautan/komentar bertuliskan "Login Admin" di halaman publik.
5. **Isolasi Modul**: Jangan pernah mengimpor file internal dari `src/modules/berita` atau `src/modules/masagi`. Agregator widget di Beranda wajib lewat `getActiveHomeWidgets()` dari `@/core/registry`.
6. **Keamanan Admin (Defense in Depth)**:
   - Setiap Server Action admin wajib dibungkus `actionWrapper` dari `@/core/actionWrapper`.
   - Baris pertama setiap action admin wajib memanggil `requireModuleRole('beranda')` dari `@/security/rbac`.
   - Validasi seluruh input dengan **Zod** (`berandaSchema.js`).
   - Sanitasi input teks dengan `sanitizePlainText` dari `@/security/sanitize`.
   - Upload gambar hero wajib lewat `uploadModuleImage` dan hapus aset lewat `deleteModuleAsset` dari `@/services/storageService`.
   - Setiap mutasi (`CREATE`, `UPDATE`, `DELETE`) wajib mencatat audit log lewat `writeAuditLog` dari `@/security/auditLogger`, me-refresh Materialized View lewat `refreshDashboardMaterializedView('beranda')`, dan memanggil `revalidatePath(...)`.
7. **Dashboard Admin Wajib Materialized View**: Halaman dashboard admin wajib membaca dari `readDashboardMaterializedView('beranda')` (`mv_beranda_dashboard`).
8. **Tema, Dark/Light Mode & Ikon**:
   - Nol hardcode warna hex/rgb. Gunakan semantic tokens (`bg-surface`, `bg-surface-muted`, `text-text-primary`, `text-text-secondary`, `text-text-muted`, `text-accent`, `bg-highlight`, `text-highlight-contrast`, `border-border-subtle`, `border-border-strong`, `band-canvas`, `band-soft`, `band-ink`, serta variabel CSS `--text`, `--muted`, `--border`, `--primary`, `--danger`, `--danger-soft`, `--success`, `--success-soft`).
   - Ikon UI wajib menggunakan `lucide-react`.
   - Ikon media sosial wajib menggunakan `<SocialIcon platform={...} />` dari `@/ui/SocialIcon`.
   - Animasi GSAP pada Hero wajib mengecek `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.

---

### 2. Daftar Lengkap File & Kontrak Export (`src/modules/beranda/`)

Pastikan seluruh 13 file berikut tersedia dengan nama export persis (karena sudah diimpor oleh `src/app/` dan `src/core/registry.js`):

```text
src/modules/beranda/
├── manifest.js                          -> export const berandaManifest
├── theme/
│   └── theme.js                         -> export const berandaTheme
├── schema/
│   └── berandaSchema.js                 -> export const heroSlideSchema, profilSectionSchema, socialLinkSchema
├── actions/
│   ├── public/
│   │   └── getBerandaData.js            -> export async function getBerandaPublicData()
│   └── admin/
│       ├── berandaDashboard.js          -> export async function getBerandaDashboardSummary(), getBerandaAuditLogs()
│       └── heroActions.js               -> export async function listBerandaAdminContent(), createHeroSlideAction(formData), deleteHeroSlideAction(id), updateProfilSectionAction(rawInput), createSocialLinkAction(rawInput), deleteSocialLinkAction(id)
├── public/
│   ├── BerandaPage.jsx                  -> export function BerandaPage()
│   └── components/
│       ├── HeroSlider.jsx               -> export function HeroSlider({ slides = [] })
│       ├── ProfilKelurahan.jsx          -> export function ProfilKelurahan({ profil })
│       └── WidgetSlots.jsx              -> export function WidgetSlots()
└── admin/
    ├── BerandaDashboardPage.jsx         -> export function BerandaDashboardPage()
    ├── BerandaEditorPage.jsx            -> export function BerandaEditorPage()
    └── BerandaLogPage.jsx               -> export async function BerandaLogPage()
```

---

### 3. Spesifikasi Detail Per File

#### A. `src/modules/beranda/manifest.js`
Pertahankan/pastikan isi `berandaManifest` menggunakan `validateManifest` (`@/core/manifestContract`) dan `ROLES` (`@/config/roles`):
- `id`: `'beranda'`
- `name`: `'Beranda'`
- `description`: `'Halaman Utama Kelurahan Sukaluyu, Hero Slider, Profil, dan Agregator Widget'`
- `enabled`: `true`, `order`: `1`
- `surfaces`: `{ public: true, admin: true }`
- `requiredRoles`: `[ROLES.SUPERADMIN, ROLES.ADMIN_BERANDA]`
- `publicNav`: `{ label: 'Beranda', href: '/', icon: 'Home' }`
- `adminNav`:
  1. `{ label: 'Dashboard', href: '/admin/beranda', icon: 'LayoutDashboard' }`
  2. `{ label: 'Edit / Create', href: '/admin/beranda/editor', icon: 'FileEdit' }`
  3. `{ label: 'Audit Log', href: '/admin/beranda/log', icon: 'History' }`
- `homeWidgets`: `[]`

---

#### B. `src/modules/beranda/theme/theme.js`
Export `berandaTheme` (Lapis 2 — Module Theme Editorial Storytelling):
```js
export const berandaTheme = {
  eyebrowBar: 'h-0.5 w-8 bg-highlight',
  eyebrowText: 'text-xs font-semibold uppercase tracking-[0.22em] text-accent',
  heroHighlightBtn:
    'inline-flex min-h-11 items-center gap-2 rounded-md bg-highlight px-6 text-sm font-bold text-highlight-contrast transition-opacity hover:opacity-90',
  heroOutlineBtn:
    'inline-flex min-h-11 items-center gap-2 rounded-md border border-border-strong bg-surface px-6 text-sm font-semibold text-text-primary transition-colors hover:border-highlight hover:bg-surface-muted',
  serviceCard: 'rounded-xl border border-border-strong bg-surface p-5 sm:p-6',
};
```

---

#### C. `src/modules/beranda/schema/berandaSchema.js`
Validasi menggunakan `z` dari `'zod'`:
1. `heroSlideSchema`:
   - `id`: `z.string().optional()`
   - `title`: `z.string().trim().min(3, 'Judul slide minimal 3 karakter').max(140)`
   - `subtitle`: `z.string().trim().max(300).optional().default('')`
   - `ctaLabel`: `z.string().trim().max(60).optional().default('')`
   - `ctaHref`: `z.string().trim().max(200).optional().default('')`
   - `sortOrder`: `z.coerce.number().int().min(0).max(100).default(0)`
   - `isActive`: `z.boolean().default(true)`
2. `profilSectionSchema`:
   - `title`: `z.string().trim().min(3, 'Judul profil minimal 3 karakter').max(140)`
   - `content`: `z.string().trim().min(10, 'Isi profil minimal 10 karakter').max(2000)`
   - `alamat`: `z.string().trim().max(240).optional().default('')`
   - `jamLayanan`: `z.string().trim().max(120).optional().default('')`
   - `telepon`: `z.string().trim().max(40).optional().default('')`
3. `socialLinkSchema`:
   - `platform`: `z.enum(['instagram', 'facebook', 'youtube', 'tiktok', 'whatsapp', 'x'])`
   - `label`: `z.string().trim().min(2).max(60)`
   - `url`: `z.string().trim().url('URL media sosial harus valid (https://...)')`
   - `sortOrder`: `z.coerce.number().int().min(0).default(0)`
   - `isActive`: `z.boolean().default(true)`

---

#### D. `src/modules/beranda/actions/public/getBerandaData.js` (`'use server'`)
- Menggunakan `createSupabaseServerClient` dari `@/db/supabaseServer`.
- Sediakan konstanta `FALLBACK_PROFIL`:
  - `title`: `'Profil Singkat Kelurahan Sukaluyu'`
  - `content`: `'Kelurahan Sukaluyu, Kecamatan Cibeunying Kaler, Kota Bandung hadir melayani masyarakat dengan keterbukaan informasi publik, berita wilayah terkini, dan program pengelolaan lingkungan MASAGI.'`
  - `metadata`:
    - `alamat`: `'Jl. Rereng Wulung No. 1, Sukaluyu, Kec. Cibeunying Kaler, Kota Bandung'`
    - `jam_layanan`: `'Senin – Jumat, 08.00 – 15.30 WIB'`
    - `telepon`: `'(022) 2500000'`
- Jika `!supabase`, kembalikan `{ slides: [], profil: FALLBACK_PROFIL, socialLinks: [] }`.
- Jalankan `Promise.all` untuk 3 query paralel:
  1. `beranda_hero_slides`: select `'id, title, subtitle, image_url, cta_label, cta_href, sort_order'`, `.eq('is_active', true)`, `.order('sort_order', { ascending: true })`.
  2. `beranda_sections`: select `'id, section_key, title, content, metadata'`, `.eq('section_key', 'profil_kelurahan')`, `.eq('is_active', true)`, `.maybeSingle()`.
  3. `beranda_social_links`: select `'id, platform, label, url, sort_order'`, `.eq('is_active', true)`, `.order('sort_order', { ascending: true })`.
- Kembalikan `{ slides: slidesRes.data || [], profil: profilRes.data || FALLBACK_PROFIL, socialLinks: socialRes.data || [] }`.

---

#### E. `src/modules/beranda/actions/admin/berandaDashboard.js` (`'use server'`)
- Impor `actionWrapper` (`@/core/actionWrapper`), `readDashboardMaterializedView` (`@/db/materializedViews`), `getSupabaseAdminClient` (`@/db/supabaseAdmin`), `requireModuleRole` (`@/security/rbac`).
- Konstanta fallback `EMPTY_BERANDA_MV`:
  `{ total_slides: 0, active_slides: 0, active_sections: 0, active_social_links: 0, total_media_assets: 0, last_slide_updated_at: null, refreshed_at: null }`.
- `getBerandaDashboardSummary()`:
  - Bungkus `actionWrapper`, panggil `await requireModuleRole('beranda')`, baca `await readDashboardMaterializedView('beranda')`, kembalikan `mv || EMPTY_BERANDA_MV`.
- `getBerandaAuditLogs()`:
  - Bungkus `actionWrapper`, panggil `await requireModuleRole('beranda')`, ambil `db = getSupabaseAdminClient()` (jika null return `[]`).
  - Query `core_audit_logs`: select `'id, actor_email, actor_role, action, target_table, target_id, created_at'`, `.eq('module_id', 'beranda')`, `.order('created_at', { ascending: false })`, `.limit(50)`.

---

#### F. `src/modules/beranda/actions/admin/heroActions.js` (`'use server'`)
Impor `revalidatePath` (`next/cache`), `nanoid` (`nanoid`), `actionWrapper`, `AppActionError` (`@/core/actionWrapper`), `getSupabaseAdminClient`, `refreshDashboardMaterializedView`, `requireModuleRole`, `writeAuditLog`, `sanitizePlainText`, `deleteModuleAsset`, `uploadModuleImage`, dan skema dari `berandaSchema`.

Implementasikan 6 Server Actions:
1. `listBerandaAdminContent()`:
   - `requireModuleRole('beranda')`.
   - `Promise.all` membaca seluruh baris `beranda_hero_slides` (order `sort_order` asc), `beranda_sections` (`section_key = 'profil_kelurahan'`, `maybeSingle`), dan `beranda_social_links` (order `sort_order` asc).
   - Return `{ slides, profil, socialLinks }`.
2. `createHeroSlideAction(formData)`:
   - `ctx = await requireModuleRole('beranda')`.
   - Parse `heroSlideSchema.parse({ title, subtitle, ctaLabel, ctaHref, sortOrder, isActive: formData.get('isActive') !== 'false' })`.
   - Upload `formData.get('image')` via `uploadModuleImage({ moduleId: 'beranda', bucket: 'beranda', folder: 'hero', file: imageFile, uploadedBy: ctx.profile.id, maxWidth: 1920 })`.
   - Insert ke `beranda_hero_slides` dengan `id: 'sld_' + nanoid(12)`, sanitasi teks (`title`, `subtitle`, `cta_label`, `cta_href`), `image_url: uploaded.publicUrl`, `storage_path: uploaded.storagePath`, `sort_order`, `is_active`, `created_by: ctx.profile.id`.
   - Jika insert DB error, rollback file lewat `deleteModuleAsset('beranda', uploaded.storagePath)` lalu throw `AppActionError('Gagal menyimpan slide hero.', 'DB_ERROR')`.
   - Catat `writeAuditLog` (`action: 'CREATE'`, `targetTable: 'beranda_hero_slides'`, `afterJson: { title, sort_order }`).
   - Panggil `refreshDashboardMaterializedView('beranda')` dan `revalidatePath('/')`, `revalidatePath('/admin/beranda')`, `revalidatePath('/admin/beranda/editor')`.
3. `deleteHeroSlideAction(id)`:
   - `ctx = await requireModuleRole('beranda')`.
   - Cari slide (`id, title, storage_path`); jika tidak ada throw `AppActionError('Slide tidak ditemukan.', 'NOT_FOUND')`.
   - Hapus dari `beranda_hero_slides`, lalu jika ada `before.storage_path` hapus aset lewat `deleteModuleAsset('beranda', before.storage_path)`.
   - Catat `writeAuditLog` (`action: 'DELETE'`, `beforeJson: { title: before.title }`), refresh MV `'beranda'`, revalidate `/`, `/admin/beranda`, `/admin/beranda/editor`, return `{ deleted: true }`.
4. `updateProfilSectionAction(rawInput)`:
   - `ctx = await requireModuleRole('beranda')`, validasi `profilSectionSchema.parse(rawInput)`.
   - `upsert` ke `beranda_sections` (`onConflict: 'section_key'`) dengan `id: 'sec_profil_utama'`, `section_key: 'profil_kelurahan'`, `title`, `content`, `metadata: { alamat, jam_layanan, telepon }` (semua disanitasi `sanitizePlainText`), `is_active: true`, `updated_by: ctx.profile.id`.
   - Catat `writeAuditLog` (`action: 'UPDATE'`, `targetTable: 'beranda_sections'`), refresh MV `'beranda'`, revalidate `/` & `/admin/beranda`.
5. `createSocialLinkAction(rawInput)`:
   - `ctx = await requireModuleRole('beranda')`, validasi `socialLinkSchema.parse(rawInput)`.
   - Insert ke `beranda_social_links` dengan `id: 'soc_' + nanoid(10)`, `platform`, `label: sanitizePlainText(input.label)`, `url`, `sort_order`, `is_active`.
   - Catat `writeAuditLog` (`action: 'CREATE'`, `targetTable: 'beranda_social_links'`), refresh MV `'beranda'`, revalidate `/`.
6. `deleteSocialLinkAction(id)`:
   - `ctx = await requireModuleRole('beranda')`, delete dari `beranda_social_links` by `id`.
   - Catat `writeAuditLog` (`action: 'DELETE'`, `targetTable: 'beranda_social_links'`), refresh MV `'beranda'`, revalidate `/`, return `{ deleted: true }`.

---

#### G. Halaman & Komponen Public (`src/modules/beranda/public/`)

1. **`BerandaPage.jsx`** (Server Component):
   - Bungkus dengan `<SmoothScrollProvider>` dari `@/components/providers/SmoothScrollProvider`.
   - Gunakan progressive `<Suspense fallback={<PublicHeroAndProfilSkeleton />}>` (impor dari `@/ui/Skeleton`) untuk async sub-komponen `BerandaHeroAndProfilSection` yang memanggil `getBerandaPublicData()` dan merender `<div className="wm1-reveal"><HeroSlider slides={slides} /><ProfilKelurahan profil={profil} /></div>`.
   - Di bawahnya render `<WidgetSlots />`.

2. **`components/HeroSlider.jsx`** (`'use client'`):
   - Fallback `DEFAULT_SLIDES`: 1 slide default berjudul `'Portal Resmi Kelurahan Sukaluyu'`, subtitle `'Akses informasi layanan masyarakat, berita kelurahan terkini, dan pantauan lingkungan MASAGI secara transparan dan real-time.'`, `cta_label: 'Lihat Program MASAGI'`, `cta_href: '/masagi'`.
   - Auto-advance setiap `6500ms` jika `items.length > 1`.
   - Animasi transisi konten menggunakan dynamic `import('gsap')` (`opacity: 0.4, y: 12` -> `opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', clearProps: 'transform,opacity'`), di-skip jika `prefers-reduced-motion: reduce`.
   - Layout section `band-canvas relative overflow-hidden pt-10 pb-24 sm:pt-16 sm:pb-32 lg:min-h-[calc(100svh-4rem)] lg:flex lg:items-center`:
     - Watermark editorial raksasa `SUKALUYU` (`aria-hidden="true"`, `text-text-primary/[0.04]`, `lg:text-[10rem]`).
     - Grid 12 kolom (`max-w-7xl`):
       - **Kiri (`lg:col-span-7`)**: Eyebrow (`berandaTheme.eyebrowBar` + `'Kelurahan Sukaluyu — Kota Bandung'`), `<h1>` (`text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.08]`), subtitle, tombol CTA utama (`berandaTheme.heroHighlightBtn` + `<ArrowRight />`) & tombol sekunder ke `/berita` (`berandaTheme.heroOutlineBtn` `'Baca Berita Terkini'`). Jika `items.length > 1`, tampilkan tombol prev/next (`ChevronLeft`, `ChevronRight`) + counter `01 / 0N`.
       - **Kanan (`lg:col-span-5`)**: Kartu visual `rounded-xl border border-border-strong bg-surface/90 shadow-sm` berisi gambar `aspect-[16/10]` (atau fallback visual dengan ikon `Building2`, judul `'Pelayanan Publik & Lingkungan'`, dan deskripsi singkat) serta footer kartu berisi lokasi `<MapPin /> Kec. Cibeunying Kaler, Bandung` dan badge `AKTIF` (`bg-highlight text-highlight-contrast`).
     - Akhiri section dengan `<SectionDivider variant="wave" to="soft" />` (`@/ui/SectionDivider`).

3. **`components/ProfilKelurahan.jsx`** (Server Component):
   - Section `band-soft relative pt-14 pb-24 sm:pt-20 sm:pb-32`, wrapper `data-anim="fade-up"`.
   - Grid 12 kolom:
     - **Kiri (`lg:col-span-7`)**: Eyebrow `'Tentang Wilayah'`, `<h2>` (`profil?.title || 'Profil Singkat Kelurahan Sukaluyu'`), paragraf `profil?.content`.
     - **Kanan (`lg:col-span-5`)**: Kartu `berandaTheme.serviceCard` berjudul `'Informasi Layanan Kantor'` dengan daftar ber-divider (`divide-y divide-border-subtle`):
       - Alamat Kantor (ikon `MapPin`)
       - Jam Pelayanan (ikon `Clock`)
       - Kontak Resmi (ikon `Phone`, tampil jika `meta.telepon` ada, `font-mono`)
   - Akhiri section dengan `<SectionDivider variant="slant" to="ink" />`.

4. **`components/WidgetSlots.jsx`** (Server Component):
   - Ambil daftar widget dari `getActiveHomeWidgets()` (`@/core/registry`). Jika kosong, return `null`.
   - Rotasi band secara bergantian menggunakan `BAND_SEQUENCE`:
     - Index 0: `{ band: 'band-ink', divider: 'curve' }`
     - Index 1: `{ band: 'band-canvas', divider: 'wave' }`
     - Index 2: `{ band: 'band-soft', divider: 'slant' }`
   - Setiap widget dibungkus `<Suspense fallback={<PublicWidgetSkeleton cards={3} />}>` dan `<div className="wm1-reveal"><Component /></div>`, diakhiri `<SectionDivider variant={current.divider} to={nextBandKey} />` (widget terakhir mengarah ke `'ink'`).

---

#### H. Halaman Admin (`src/modules/beranda/admin/`)

1. **`BerandaDashboardPage.jsx`** (Server Component):
   - Header `'Dashboard Beranda'` dengan keterangan sumber `mv_beranda_dashboard`.
   - `<Suspense fallback={<SkeletonStatGrid count={4} />}>` membungkus `BerandaKpiSection` yang memanggil `getBerandaDashboardSummary()` dan menampilkan:
     - `<Badge variant="info">Refresh: {formatDateTime(stats.refreshed_at) || 'Belum ada data'}</Badge>`
     - 4 kartu KPI (`grid-cols-2 xl:grid-cols-4`) menggunakan `<Card><CardBody>`:
       1. `Slide Aktif` (`active_slides`, sub: `dari {total_slides} slide`, ikon `ImageIcon`)
       2. `Section Profil` (`active_sections`, sub: `Konten aktif`, ikon `Layers`)
       3. `Media Sosial` (`active_social_links`, sub: `Tautan aktif`, ikon `Share2`)
       4. `Aset Media` (`total_media_assets`, sub: `Bucket beranda`, ikon `ImageIcon`)
   - 2 tautan pintasan (`grid sm:grid-cols-2`):
     - `/admin/beranda/editor` (`FileEdit` — `'Kelola Hero Slider, Profil & Media Sosial'`)
     - `/admin/beranda/log` (`History` — `'Lihat Audit Log Beranda'`)

2. **`BerandaEditorPage.jsx`** (`'use client'`):
   - Menggunakan `ReactCrop` dari `'react-image-crop'` + `'react-image-crop/dist/ReactCrop.css'`, komponen UI `@/ui/Button`, `@/ui/Card`, `@/ui/DataTable`, `@/ui/Input` (`Input`, `Select`, `Textarea`), dan `@/ui/SocialIcon`.
   - Memuat data awal lewat `listBerandaAdminContent()` pada `useEffect` (dengan flag cleanup `active`).
   - Banner feedback sukses/error (`--danger-soft`/`--danger` atau `--success-soft`/`--success`).
   - **Card 1 — Tambah Slide Hero Slider**:
     - Form: Judul Slide (`required`), Tautan CTA (opsional, placeholder `/masagi`), Subjudul (`Textarea`), Input file gambar + pratinjau `<ReactCrop aspect={16 / 9}>`.
     - Sebelum submit, crop gambar ke canvas menjadi Blob `image/webp` kualitas `0.9` lalu kirim via `FormData` ke `createHeroSlideAction(fd)`.
     - Di bawah form, tampilkan `<DataTable>` daftar slide (kolom: `Judul`, `Urutan`, `Aksi` tombol Hapus yang memanggil `deleteHeroSlideAction(row.id)` lalu reload).
   - **Card 2 — Profil Singkat Kelurahan**:
     - Form: Judul Bagian, Deskripsi Singkat (`Textarea`), Alamat Kantor, Jam Layanan, Telepon -> submit ke `updateProfilSectionAction(profilForm)`.
   - **Card 3 — Tautan Media Sosial Footer**:
     - Form 4 kolom: Select Platform (`instagram`, `facebook`, `youtube`, `tiktok`, `whatsapp`, `x`), Label, URL (`type="url"`), tombol Tambah -> `createSocialLinkAction(socialForm)`.
     - `<DataTable>` daftar media sosial menampilkan `<SocialIcon platform={row.platform} />` + nama platform, Label, URL, dan tombol Hapus (`deleteSocialLinkAction(row.id)`).

3. **`BerandaLogPage.jsx`** (Server Component):
   - Memanggil `getBerandaAuditLogs()`.
   - Judul `'Audit Log Modul Beranda'`, deskripsi `'Riwayat perubahan hero slider, profil, dan media sosial.'`.
   - Render `<DataTable>` dengan 5 kolom: `Waktu` (`formatDateTime`), `Aktor` (`actor_email`), `Aksi` (`<Badge variant="info">`), `Tabel` (`target_table`), `Target ID` (`target_id`), `emptyMessage="Belum ada aktivitas pada modul Beranda."`.

---

### 4. Checklist Verifikasi Akhir

Setelah seluruh file selesai dibuat, pastikan:
- [ ] Hanya file di dalam `src/modules/beranda/` yang disentuh.
- [ ] Tidak ada file `.ts`/`.tsx`, tidak ada `NEXT_PUBLIC_*`, tidak ada warna hex hardcode, dan tidak ada tautan login admin di halaman publik.
- [ ] Semua 13 file & nama export sesuai daftar di Bagian 2.
- [ ] Halaman `/` (public), `/admin/beranda`, `/admin/beranda/editor`, dan `/admin/beranda/log` berjalan tanpa error dan lulus `npm run build`.
