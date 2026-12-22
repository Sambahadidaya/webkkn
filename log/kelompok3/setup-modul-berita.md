# Prompt Setup Ulang Modul Berita — Kelompok 3 (`src/modules/berita/`)

> **Cara Menggunakan File Ini**: Salin seluruh isi bagian **Prompt untuk AI Coding Agent** di bawah ini (atau arahkan AI Coding Agent Anda langsung ke file `@log/kelompok3/setup-modul-berita.md`) untuk membangun ulang seluruh fitur **Modul Berita** (Public, Exported Home Widget & Admin) secara lengkap dan persis sesuai arsitektur proyek Website Kelurahan Sukaluyu.

---

## Prompt untuk AI Coding Agent

Kamu membantu **Kelompok 3** yang bertanggung jawab penuh atas **Modul Berita** (`src/modules/berita/`) pada proyek **Website Modular Monolith Kelurahan Sukaluyu** (Next.js 16 App Router, JavaScript ES6+ murni, Tailwind CSS, Supabase Server-Side).

Tugasmu adalah membangun ulang seluruh isi **Modul Berita** (baik sisi **Public**, **Widget Beranda**, maupun **Admin**) di dalam folder `src/modules/berita/` secara lengkap, rapi, aman, dan **identik secara fungsional, data, keamanan, dan tampilan UI/UX** dengan spesifikasi di bawah ini.

---

### 1. Aturan Wajib & Batasan Folder (`AGENTS.md`)

1. **Batas Folder**: Kamu **HANYA boleh membuat/mengubah file di dalam `src/modules/berita/`**. Dilarang mengubah file di `src/app/`, `src/core/`, `src/ui/`, `src/security/`, `src/db/`, `package.json`, atau modul kelompok lain (`src/modules/beranda/`, `src/modules/masagi/`, `src/modules/setting/`).
2. **JavaScript ES6+ Murni**: Dilarang membuat file `.ts` atau `.tsx`. Gunakan `.jsx` untuk komponen React dan `.js` untuk logika, Server Actions, skema Zod, dan tema.
3. **Zero REST API & Zero `NEXT_PUBLIC_*`**: Semua query baca menggunakan Server Components/Server Actions (`'use server'`) lewat `@/db/supabaseServer` (public) atau `@/db/supabaseAdmin` (admin). Dilarang memakai `NEXT_PUBLIC_*` atau inisialisasi Supabase di client.
4. **Stealth Admin**: Jangan pernah menambahkan tombol/tautan/komentar bertuliskan "Login Admin" di halaman publik.
5. **Isolasi Modul & Exported Widget**: Jangan pernah mengimpor file internal dari modul lain. Cuplikan berita terbaru di halaman Beranda diekspor melalui `public/widgets/LatestNewsWidget.jsx` yang sudah didaftarkan di `manifest.js` (`homeWidgets: ['LatestNewsWidget']`) dan `src/core/registry.js`.
6. **Keamanan Admin & Sanitasi Berita (Defense in Depth)**:
   - Setiap Server Action admin wajib dibungkus `actionWrapper` dari `@/core/actionWrapper`.
   - Baris pertama setiap action admin wajib memanggil `requireModuleRole('berita')` dari `@/security/rbac`.
   - Validasi seluruh input dengan **Zod** (`beritaSchema.js`).
   - **Sanitasi XSS Wajib**: Judul & ringkasan disanitasi dengan `sanitizePlainText`, sedangkan konten Markdown disanitasi dengan `sanitizeContent` dari `@/security/sanitize` di sisi server sebelum masuk database. Pada tampilan detail, render menggunakan `<ReactMarkdown skipHtml>`.
   - Upload cover berita wajib lewat `uploadModuleImage` dan hapus cover lewat `deleteModuleAsset` dari `@/services/storageService`.
   - Setiap mutasi (`CREATE`, `UPDATE`, `DELETE`) wajib mencatat audit log lewat `writeAuditLog` dari `@/security/auditLogger`, me-refresh Materialized View lewat `refreshDashboardMaterializedView('berita')`, dan memanggil `revalidatePath('/')`, `revalidatePath('/berita')`, `revalidatePath('/admin/berita')`.
7. **Dashboard Admin Wajib Materialized View**: Halaman dashboard admin wajib membaca dari `readDashboardMaterializedView('berita')` (`mv_berita_dashboard`).
8. **Tema, Dark/Light Mode & Ikon**:
   - Nol hardcode warna hex/rgb. Gunakan semantic tokens (`bg-surface`, `bg-surface-muted`, `text-text-primary`, `text-text-secondary`, `text-text-muted`, `text-text-inverse`, `text-accent`, `bg-highlight`, `border-border-subtle`, `border-border-strong`, `band-canvas`, `band-soft`, `globalTheme`, serta variabel CSS `--text`, `--muted`, `--danger`, `--danger-soft`, `--success`, `--success-soft`).
   - Semua ikon UI wajib menggunakan `lucide-react`.

---

### 2. Daftar Lengkap File & Kontrak Export (`src/modules/berita/`)

Pastikan seluruh 14 file berikut tersedia dengan nama export persis (karena sudah diimpor oleh `src/app/` dan `src/core/registry.js`):

```text
src/modules/berita/
├── manifest.js                          -> export const beritaManifest
├── theme/
│   └── theme.js                         -> export const beritaTheme
├── schema/
│   └── beritaSchema.js                  -> export const saveBeritaSchema
├── actions/
│   ├── public/
│   │   └── getBerita.js                 -> export async function getBeritaCategories(), getBeritaPublicList(opts), getBeritaBySlug(slug), getLatestBeritaWidgetData(limit)
│   └── admin/
│       ├── beritaDashboard.js           -> export async function getBeritaDashboardSummary(), getBeritaAuditLogs()
│       └── beritaActions.js             -> export async function listBeritaAdminAction(), saveBeritaArticleAction(formData), deleteBeritaArticleAction(id)
├── public/
│   ├── BeritaListPage.jsx               -> export function BeritaListPage({ searchParams = {} })
│   ├── BeritaDetailPage.jsx             -> export async function BeritaDetailPage({ slug })
│   ├── components/
│   │   ├── BeritaCard.jsx               -> export function BeritaCard({ article })
│   │   └── BeritaSidebar.jsx            -> export function BeritaSidebar({ categories, archives, activeCategory, activeSearch })
│   └── widgets/
│       └── LatestNewsWidget.jsx         -> export async function LatestNewsWidget()
└── admin/
    ├── BeritaDashboardPage.jsx          -> export function BeritaDashboardPage()
    ├── BeritaEditorPage.jsx             -> export function BeritaEditorPage()
    └── BeritaLogPage.jsx                -> export async function BeritaLogPage()
```

---

### 3. Spesifikasi Detail Per File

#### A. `src/modules/berita/manifest.js`
Pertahankan/pastikan isi `beritaManifest` menggunakan `validateManifest` (`@/core/manifestContract`) dan `ROLES` (`@/config/roles`):
- `id`: `'berita'`
- `name`: `'Berita'`
- `description`: `'Portal Berita dan Pengumuman Resmi Kelurahan Sukaluyu'`
- `enabled`: `true`, `order`: `2`
- `surfaces`: `{ public: true, admin: true }`
- `requiredRoles`: `[ROLES.SUPERADMIN, ROLES.ADMIN_BERITA]`
- `publicNav`: `{ label: 'Berita', href: '/berita', icon: 'Newspaper' }`
- `adminNav`:
  1. `{ label: 'Dashboard', href: '/admin/berita', icon: 'LayoutDashboard' }`
  2. `{ label: 'Edit / Create', href: '/admin/berita/editor', icon: 'FileEdit' }`
  3. `{ label: 'Audit Log', href: '/admin/berita/log', icon: 'History' }`
- `homeWidgets`: `['LatestNewsWidget']`

---

#### B. `src/modules/berita/theme/theme.js`
Export `beritaTheme` (Lapis 2 — Module Theme):
```js
export const beritaTheme = {
  categoryBadge:
    'rounded border border-border-subtle bg-surface-muted px-2 py-0.5 text-[11px] font-semibold text-accent',
  archiveChip:
    'bg-surface-muted text-text-secondary hover:bg-surface hover:text-text-primary border border-transparent hover:border-border-subtle',
  proseWrapper: 'space-y-4 text-sm leading-7 text-text-secondary sm:text-base',
};
```

---

#### C. `src/modules/berita/schema/beritaSchema.js`
Validasi menggunakan `z` dari `'zod'`:
```js
export const saveBeritaSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(5, 'Judul berita minimal 5 karakter').max(180),
  categoryId: z.string().trim().optional().default(''),
  excerpt: z.string().trim().max(320).optional().default(''),
  contentMd: z.string().trim().min(20, 'Isi berita minimal 20 karakter').max(50000),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  isFeatured: z.boolean().default(false),
});
```

---

#### D. `src/modules/berita/actions/public/getBerita.js` (`'use server'`)
Menggunakan `createSupabaseServerClient` dari `@/db/supabaseServer`. Implementasikan 4 fungsi:
1. `getBeritaCategories()`:
   - Query `berita_categories`: select `'id, name, slug'`, `.eq('is_active', true)`, `.order('sort_order', { ascending: true })`. Return `data || []`.
2. `getBeritaPublicList({ search = '', category = '', archive = '', page = 1, pageSize = 8 } = {})`:
   - Jika `!supabase`, return `{ items: [], total: 0, page: 1, pageSize, archives: [] }`.
   - Hitung pagination `safePage = Math.max(1, Number(page) || 1)`, `from = (safePage - 1) * pageSize`, `to = from + pageSize - 1`.
   - Query utama `berita_articles`:
     - Select `'id, title, slug, excerpt, cover_url, author_name, published_at, view_count, berita_categories(name, slug)'` dengan `{ count: 'exact' }`.
     - `.eq('status', 'published')`, `.order('published_at', { ascending: false })`, `.range(from, to)`.
   - Filter opsional:
     - `search`: bersihkan karakter `[%_,]`, jika ada pakai `.or(\`title.ilike.%${term}%,excerpt.ilike.%${term}%\`)`.
     - `category`: cari `id` dari `berita_categories` by `slug`, jika ketemu filter `.eq('category_id', cat.id)`.
     - `archive`: validasi regex `/^\d{4}-\d{2}$/`, filter rentang `.gte('published_at', start).lt('published_at', nextMonth)`.
   - Jalankan `Promise.all` dengan query arsip (`berita_articles` select `'published_at'`, `status = 'published'`, `published_at IS NOT NULL`, order desc, limit 100), lalu agregasikan per `YYYY-MM` ke array `archives: [{ month, count }]`.
   - Return `{ items: data || [], total: count || 0, page: safePage, pageSize, archives }`.
3. `getBeritaBySlug(slug)`:
   - Query `berita_articles`: select `'id, title, slug, excerpt, content_md, content_html_sanitized, cover_url, author_name, published_at, view_count, berita_categories(name, slug)'`, `.eq('slug', slug)`, `.eq('status', 'published')`, `.maybeSingle()`. Return `data || null`.
4. `getLatestBeritaWidgetData(limit = 3)`:
   - Query `berita_articles`: select `'id, title, slug, excerpt, cover_url, published_at, berita_categories(name, slug)'`, `.eq('status', 'published')`, `.order('published_at', { ascending: false })`, `.limit(limit)`. Return `data || []`.

---

#### E. `src/modules/berita/actions/admin/beritaDashboard.js` (`'use server'`)
- Konstanta fallback `EMPTY_BERITA_MV`:
  `{ total_articles: 0, published_articles: 0, draft_articles: 0, archived_articles: 0, active_categories: 0, total_views: 0, category_distribution: [], refreshed_at: null }`.
- `getBeritaDashboardSummary()`:
  - Bungkus `actionWrapper`, panggil `await requireModuleRole('berita')`, baca `await readDashboardMaterializedView('berita')`, return `mv || EMPTY_BERITA_MV`.
- `getBeritaAuditLogs()`:
  - Bungkus `actionWrapper`, panggil `await requireModuleRole('berita')`, query `core_audit_logs` (`id, actor_email, actor_role, action, target_table, target_id, created_at`) dengan `.eq('module_id', 'berita')`, `.order('created_at', { ascending: false })`, `.limit(50)`.

---

#### F. `src/modules/berita/actions/admin/beritaActions.js` (`'use server'`)
Impor `revalidatePath`, `nanoid`, `actionWrapper`, `AppActionError`, `getSupabaseAdminClient`, `refreshDashboardMaterializedView`, `requireModuleRole`, `writeAuditLog`, `sanitizeContent`, `sanitizePlainText`, `deleteModuleAsset`, `uploadModuleImage`, `slugify` (`@/lib/formatters`), dan `saveBeritaSchema`.

Implementasikan 3 Server Actions:
1. `listBeritaAdminAction()`:
   - `requireModuleRole('berita')`.
   - `Promise.all`:
     - `berita_articles`: select `'id, title, slug, status, published_at, updated_at, berita_categories(name)'`, order `updated_at` desc, limit 50.
     - `berita_categories`: select `'id, name, slug'`, `.eq('is_active', true)`, order `sort_order` asc.
   - Return `{ articles, categories }`.
2. `saveBeritaArticleAction(formData)`:
   - `ctx = await requireModuleRole('berita')`.
   - Validasi `saveBeritaSchema.parse({ id, title, categoryId, excerpt, contentMd, status, isFeatured: formData.get('isFeatured') === 'true' })`.
   - Sanitasi server-side:
     - `cleanTitle = sanitizePlainText(input.title)`
     - `cleanExcerpt = sanitizePlainText(input.excerpt || input.contentMd.slice(0, 180))`
     - `cleanContentMd = sanitizeContent(input.contentMd)`
   - Jika ada file `cover` (`coverFile.size > 0`), upload via `uploadModuleImage({ moduleId: 'berita', bucket: 'berita', folder: 'covers', file: coverFile, uploadedBy: ctx.profile.id, maxWidth: 1600 })`.
   - Generate `id = input.id || 'brt_' + nanoid(12)`, `slug = slugify(cleanTitle) + '-' + nanoid(5).toLowerCase()`, `publishedAt = input.status === 'published' ? new Date().toISOString() : null`.
   - `upsert` ke `berita_articles` (`onConflict: 'id'`) dengan `category_id`, `title`, `slug`, `excerpt`, `content_md`, `content_html_sanitized: cleanContentMd`, `status`, `is_featured`, `author_id: ctx.profile.id`, `author_name: ctx.profile.full_name || 'Redaksi Kelurahan Sukaluyu'`, serta `published_at` & `cover_url`/`cover_storage_path` bila ada.
   - Jika DB error dan sempat upload cover, rollback via `deleteModuleAsset('berita', coverStoragePath)` lalu throw `AppActionError`.
   - Catat `writeAuditLog` (`action: input.id ? 'UPDATE' : 'CREATE'`, `targetTable: 'berita_articles'`, `afterJson: { title, status }`), refresh MV `'berita'`, revalidate `/`, `/berita`, `/admin/berita`.
3. `deleteBeritaArticleAction(id)`:
   - `ctx = await requireModuleRole('berita')`.
   - Cari artikel (`id, title, cover_storage_path`); jika tidak ada throw `AppActionError('Artikel tidak ditemukan.', 'NOT_FOUND')`.
   - Hapus baris dari `berita_articles`, lalu hapus cover bila ada (`deleteModuleAsset('berita', before.cover_storage_path)`).
   - Catat `writeAuditLog` (`action: 'DELETE'`, `beforeJson: { title: before.title }`), refresh MV `'berita'`, revalidate `/`, `/berita`, `/admin/berita`, return `{ deleted: true }`.

---

#### G. Halaman, Komponen & Widget Public (`src/modules/berita/public/`)

1. **`BeritaListPage.jsx`** (Server Component):
   - Baca `search = searchParams.q || ''`, `category = searchParams.category || ''`, `archive = searchParams.archive || ''`, `page = Math.max(1, Number(searchParams.page) || 1)`.
   - **Editorial Header Band** (`band-soft relative pt-10 pb-20 sm:pt-14 sm:pb-24`) langsung tampil instan tanpa menunggu query DB:
     - Eyebrow `'Informasi & Pengumuman'`, `<h1>` `'Portal Berita Sukaluyu'`, subtitle `'Pengumuman resmi, kegiatan warga, dan kabar lingkungan Kelurahan Sukaluyu.'`, akhiri dengan `<SectionDivider variant="wave" to="canvas" />`.
   - **Konten Utama** (`band-canvas py-10 sm:py-14`) dibungkus `<Suspense key={`${search}-${category}-${archive}-${page}`} fallback={<PublicBeritaContentSkeleton />}>` yang merender async `BeritaListContent`:
     - Grid 12 kolom: Sidebar di kanan (`lg:order-2 lg:col-span-4`, `<BeritaSidebar />`), daftar artikel di kiri (`lg:order-1 lg:col-span-8`).
     - Jika kosong: kotak dashed `'Belum ada berita yang sesuai dengan filter saat ini.'`.
     - Jika ada: grid 2 kolom (`sm:grid-cols-2 gap-5`) berisi `<BeritaCard />`.
     - Jika `totalPages > 1`: kontrol pagination `'Halaman X dari Y'` dengan tautan `'Sebelumnya'` dan `'Berikutnya'` yang mempertahankan query `category` & `q`.

2. **`BeritaDetailPage.jsx`** (Server Component):
   - Jalankan `Promise.all([getBeritaBySlug(slug), getBeritaCategories(), getBeritaPublicList({ page: 1, pageSize: 1 })])`. Jika `!article`, panggil `notFound()`.
   - Tautan kembali ke `/berita` (`ArrowLeft` `'Kembali ke Daftar Berita'`).
   - Grid 12 kolom: `<BeritaSidebar />` di kanan (`lg:order-2 lg:col-span-4`), `<article>` di kiri (`lg:order-1 lg:col-span-8`) di dalam `<Card className="overflow-hidden rounded-xl">`:
     - Cover opsional (`max-h-96 w-full object-cover`).
     - Meta bar: badge kategori (`beritaTheme.categoryBadge`), tanggal (`Calendar` + `formatDate(article.published_at)`), penulis (`User` + `article.author_name || 'Redaksi Kelurahan Sukaluyu'`).
     - Judul `<h1>` (`text-2xl sm:text-3xl font-black`).
     - Isi artikel dibungkus `beritaTheme.proseWrapper` menggunakan `<ReactMarkdown skipHtml>{article.content_html_sanitized || article.content_md || ''}</ReactMarkdown>`.

3. **`components/BeritaCard.jsx`**:
   - Kartu `<Card className="group flex flex-col overflow-hidden rounded-xl border-border-subtle transition-colors hover:border-border-strong">`.
   - Thumbnail `h-44 w-full` mengarah ke `/berita/${article.slug}` (gambar `object-cover` dengan hover `scale-[1.03]`, atau fallback ikon `Newspaper`).
   - Body: badge kategori (`article?.berita_categories?.name || 'Umum'`) + tanggal (`Calendar` + `formatDate`), judul `line-clamp-2` (link ke detail), dan `excerpt` `line-clamp-3` bila ada.

4. **`components/BeritaSidebar.jsx`**:
   - `<aside className="space-y-4">` berisi 3 `<Card>`:
     1. **Cari Berita** (`Search`): form GET ke `/berita`, hidden input `category` bila `activeCategory` aktif, input `name="q"` (`globalTheme.input`), tombol `'Cari'` (`globalTheme.button.primary`).
     2. **Kategori** (`FolderOpen`): daftar link `'Semua Kategori'` (`/berita`) + setiap kategori (`/berita?category=...`) dengan state aktif `border-text-primary bg-text-primary text-text-inverse`.
     3. **Arsip Bulanan** (`Archive`, tampil bila `archives.length > 0`): daftar link `/berita?archive=YYYY-MM` memakai `beritaTheme.archiveChip` + jumlah `(count)`.

5. **`widgets/LatestNewsWidget.jsx`** (Server Component — Exported Home Widget):
   - Memanggil `getLatestBeritaWidgetData(3)`.
   - Header section: eyebrow `'Kabar Terbaru'`, `<h2>` `'Berita Kelurahan Sukaluyu'`, dan tautan `'Semua Berita'` (`ArrowRight`) ke `/berita`.
   - Jika kosong: empty state dashed `'Belum ada berita yang diterbitkan. Berita terbaru akan tampil otomatis di sini.'`.
   - Jika ada: grid `sm:grid-cols-2 lg:grid-cols-3 gap-5` merender `<BeritaCard />`.

---

#### H. Halaman Admin (`src/modules/berita/admin/`)

1. **`BeritaDashboardPage.jsx`** (Server Component):
   - Header `'Dashboard Berita'` dengan keterangan `mv_berita_dashboard`.
   - `<Suspense fallback={<SkeletonStatGrid count={4} />}>` membungkus `BeritaKpiSection` yang memanggil `getBeritaDashboardSummary()`:
     - `<Badge variant="info">Refresh: {formatDateTime(stats.refreshed_at) || 'Belum ada data'}</Badge>`
     - 4 kartu KPI (`grid-cols-2 xl:grid-cols-4`):
       1. `Total Artikel` (`total_articles`, sub: `{published_articles} terbit`, ikon `Newspaper`)
       2. `Draft` (`draft_articles`, sub: `{archived_articles} arsip`, ikon `FileText`)
       3. `Kategori Aktif` (`active_categories`, sub: `Kategori berita`, ikon `FolderOpen`)
       4. `Total Tayangan` (`total_views`, sub: `Artikel terbit`, ikon `Eye`)
   - 2 tautan pintasan (`grid sm:grid-cols-2`):
     - `/admin/berita/editor` (`FileEdit` — `'Tulis & Kelola Artikel Berita'`)
     - `/admin/berita/log` (`History` — `'Audit Log Modul Berita'`)

2. **`BeritaEditorPage.jsx`** (`'use client'`):
   - Header `'Editor Berita (Markdown)'`, keterangan sanitasi XSS & konversi cover WebP tanpa EXIF.
   - Memuat artikel & kategori lewat `listBeritaAdminAction()` pada `useEffect` (dengan cleanup `active`).
   - Banner status sukses/error (`--danger-soft`/`--danger` atau `--success-soft`/`--success`).
   - **Card Tulis Artikel Baru**:
     - Form: Judul Berita (`required`), Kategori (`Select`), Ringkasan Singkat (opsional), Konten Berita Markdown (`Textarea` `rows={8}` `required`), Input file Foto Cover (`accept="image/*"`), Status Publikasi (`published`, `draft`, `archived`).
     - Submit via `FormData` ke `saveBeritaArticleAction(fd)`, reset form & reload tabel bila sukses.
   - **`<DataTable>` Daftar Artikel**:
     - Kolom: `Judul`, `Kategori` (`row.berita_categories?.name || '-'`), `Status` (`<Badge variant={row.status === 'published' ? 'success' : 'warning'}>`), `Diperbarui` (`formatDateTime`), dan `Aksi` tombol Hapus (`deleteBeritaArticleAction(row.id)` lalu reload).
     - `emptyMessage="Belum ada artikel berita."`.

3. **`BeritaLogPage.jsx`** (Server Component):
   - Memanggil `getBeritaAuditLogs()`.
   - Judul `'Audit Log Modul Berita'`, deskripsi `'Riwayat pembuatan, publikasi, dan penghapusan artikel berita.'`.
   - Render `<DataTable>` dengan 5 kolom: `Waktu` (`formatDateTime`), `Aktor` (`actor_email`), `Aksi` (`<Badge variant="info">`), `Tabel` (`target_table`), `Target ID` (`target_id`), `emptyMessage="Belum ada aktivitas pada modul Berita."`.

---

### 4. Checklist Verifikasi Akhir

Setelah seluruh file selesai dibuat, pastikan:
- [ ] Hanya file di dalam `src/modules/berita/` yang disentuh.
- [ ] Tidak ada file `.ts`/`.tsx`, tidak ada `NEXT_PUBLIC_*`, tidak ada warna hex hardcode, dan tidak ada tautan login admin di halaman publik.
- [ ] Semua 14 file & nama export sesuai daftar di Bagian 2 (termasuk `LatestNewsWidget` yang tampil di Beranda).
- [ ] Halaman `/berita`, `/berita/[slug]`, `/admin/berita`, `/admin/berita/editor`, `/admin/berita/log`, dan widget di `/` berjalan tanpa error dan lulus `npm run build`.
