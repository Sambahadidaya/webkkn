---
name: webmoduler-ui-ux-design-system
description: Panduan lengkap & AI Skill untuk arsitektur UI/UX, token warna, tipografi, shell, navbar, header, grid, section, tabel, komponen primitif, animasi, dan aturan desain berbasis webmoduler1 (Admin Dashboard, Public Website, Public Form, & Auth).
version: 1.0.0
source_project: webmoduler1
adaptable: true
---

# UI/UX Design System Skill (`webmoduler1`)

Dokumen ini adalah **Sumber Kebenaran UI/UX & AI Coding Skill** yang diekstrak dari arsitektur antarmuka `webmoduler1`. Gunakan file ini untuk:
1. Mereplikasi proporsi, layout, navbar, header, grid, tabel, dan *feel* visual `webmoduler1` secara konsisten.
2. Menjadi fondasi saat Anda ingin **membuat *style* atau *brand theme* sendiri** tanpa merusak struktur responsif, kontras Light/Dark mode, maupun aksesibilitas.
3. Memberi konteks langsung kepada AI Coding Agent di proyek ini maupun proyek baru Anda.

---

## 1. Aturan & Guardrails UI/UX (Dapat Disesuaikan per Project)

Aturan di bawah ini diadaptasi dari `AGENTS.md` dan praktik terbaik `webmoduler1`. Setiap aturan ditandai apakah merupakan **Prinsip Inti** (sangat disarankan dipertahankan) atau **Preset Project** (bebas diubah sesuai kebutuhan proyek baru Anda).

| Kategori | Aturan Standar (`webmoduler1`) | Status Adaptasi |
| :--- | :--- | :--- |
| **Sentralisasi Warna** | **Dilarang** menulis warna hex/rgb/hsl mentah di komponen `.jsx`. Semua warna wajib memakai CSS Variables / token tema (`bg-surface`, `text-text-primary`, `border-border-subtle`, dll.). | **Prinsip Inti** (Pertahankan) |
| **Isolasi Tema & Branding** | Semua kustomisasi warna, logo, favicon, dan teks landing diletakkan di lapisan konfigurasi terpisah (`src/core/theme/`, `src/core/landing/`, `src/core/branding/`), bukan di-hardcode di komponen UI. | **Prinsip Inti** (Pertahankan) |
| **Proporsi Warna Admin** | **95% Netral Monokrom** (hitam, putih, abu netral tanpa bias warna) + **≤ 5% Aksen Tunggal** (hanya tombol primer, indikator aktif tipis `border-l-2`, fokus input, seri utama chart). Merah khusus untuk error/ditolak/belum lunas. | **Preset Project** (Bisa diubah jika proyek baru butuh gaya *colorful* / *brand-heavy*) |
| **Desktop-First Responsive** | Dashboard Admin dirancang optimal untuk desktop terlebih dahulu (sidebar kolapsibel, tabel padat, grid 12 kolom), lalu responsif penuh ke tablet & mobile/APK. Public Website bersifat *mobile-friendly storytelling*. | **Preset Project** (Bisa diubah ke *Mobile-First* untuk aplikasi konsumen) |
| **Isolasi Scroll Admin** | Shell dashboard memakai `h-dvh overflow-hidden` + `overscroll-contain` sehingga scroll konten utama tidak menggeser Sidebar/Topbar, dan scroll Sidebar tidak menggeser konten. | **Prinsip Inti** (Sangat disarankan) |
| **Angka Tabular** | `font-variant-numeric: tabular-nums` aktif global pada `body` dan tabel agar kolom angka/keuangan selalu sejajar vertikal. | **Prinsip Inti** (Pertahankan) |
| **Standar Ikon** | `lucide-react` untuk seluruh ikon UI; Font Awesome (`@fortawesome/free-brands-svg-icons`) khusus ikon brand/media sosial. | **Preset Project** (Bisa diganti library ikon lain jika diinginkan) |
| **Aksesibilitas Motion** | Seluruh animasi GSAP/CSS wajib menghormati `prefers-reduced-motion: reduce` dan memiliki *fail-safe* (konten tetap terlihat 100% jika JS belum jalan). | **Prinsip Inti** (Pertahankan) |
| **Zero Hydration Mismatch** | Toggle tema (`next-themes`) wajib menggunakan guard `mounted` (`useSyncExternalStore`) agar HTML SSR (default `light`) selalu cocok dengan render awal klien. | **Prinsip Inti** (Pertahankan) |
| **Stack & Ekstensi** | `webmoduler1` memakai Next.js 16 + Tailwind CSS v4 (`@theme inline`) + JavaScript ES6 (`.js`/`.jsx`). | **Preset Project** (Di proyek baru Anda bebas memakai TypeScript `.ts`/`.tsx` atau framework lain) |

---

## 2. Arsitektur 3 Permukaan (*Surface Isolation*)

Kunci utama mengapa tampilan Admin dan Public di `webmoduler1` sama-sama rapi tanpa saling bertabrakan adalah **pemisahan permukaan (*surface*)**:

1. **Admin Dashboard (`(dashboard)`)**
   - **Estetika:** *Monochrome Enterprise* — padat informasi, border tipis tajam (`rounded-md`), tanpa bayangan berat, fokus pada kecepatan baca data & tabel.
   - **Scope CSS:** `:root` (Light) dan `[data-theme="dark"]` (Dark).
   - **Sumber:** `src/app/globals.css`, `src/core/theme/theme.js`, `src/app/(dashboard)/layout.jsx`.

2. **Public Website (`(public-site)`)**
   - **Estetika:** *Editorial Storytelling* — tipografi besar & kontras tinggi (`font-black`), section penuh layar (`min-h-svh`), pembatas gelombang/miring SVG, animasi scroll halus.
   - **Scope CSS:** `[data-surface="public"]` dan `[data-theme="dark"] [data-surface="public"]` — menimpa token warna secara lokal sehingga tema publik 100% terpisah dari tema admin.
   - **Sumber:** `src/core/landing/public-theme.js`, `src/modules/public-site/theme/public-theme-vars.js`, `src/app/(public-site)/layout.jsx`.

3. **Public Form & Auth (`(public)` & `(auth)`)**
   - **Estetika:** *Focused Single-Column / Split Card* — lebar terbatas (`max-w-2xl` untuk form publik, `max-w-4xl` untuk login), header transparan kabur (`bg-surface/95 backdrop-blur`), minim distraksi.
   - **Sumber:** `src/app/(public)/layout.jsx`, `src/app/(auth)/layout.jsx`, `src/app/(auth)/login/page.jsx`.

---

## 3. Sistem Warna & Token CSS Variables

### 3.1 Token Warna Admin Dashboard (`:root` & `[data-theme="dark"]`)

Didefinisikan di `src/app/globals.css` dan dipetakan ke Tailwind v4 melalui `@theme inline`.

| Token CSS Variable | Kelas Tailwind v4 | Light Mode (`:root`) | Dark Mode (`[data-theme="dark"]`) | Fungsi |
| :--- | :--- | :--- | :--- | :--- |
| `--color-canvas` | `bg-canvas` | `#FAFAFA` | `#09090B` | Latar belakang utama halaman |
| `--color-surface` | `bg-surface` | `#FFFFFF` | `#111113` | Latar Card, Input, Tabel, Dropdown |
| `--color-surface-muted` | `bg-surface-muted` | `#F4F4F5` | `#18181B` | Latar sekunder, header tabel, hover |
| `--color-elevated` | `bg-elevated` | `#FFFFFF` | `#18181B` | Modal, Toast, Flyout menu |
| `--color-sidebar-bg` | `bg-sidebar-bg` | `#FFFFFF` | `#0C0C0E` | Latar Sidebar Admin |
| `--color-sidebar-surface` | `bg-sidebar-surface` | `#F4F4F5` | `#18181B` | Item sidebar aktif / hover |
| `--color-sidebar-text` | `text-sidebar-text` | `#18181B` | `#F4F4F5` | Teks utama sidebar |
| `--color-sidebar-muted` | `text-sidebar-muted` | `#71717A` | `#A1A1AA` | Teks/ikon idle sidebar |
| `--color-sidebar-border` | `border-sidebar-border` | `#E4E4E7` | `#27272A` | Garis pemisah sidebar |
| `--color-topbar-bg` | `bg-topbar-bg` | `#FFFFFF` | `#111113` | Latar Topbar Admin |
| `--color-border-subtle` | `border-border-subtle` | `#E4E4E7` | `#27272A` | Border standar Card, tabel, divider |
| `--color-border-strong` | `border-border-strong` | `#D4D4D8` | `#3F3F46` | Border Input, Button sekunder, Modal |
| `--color-text-primary` | `text-text-primary` | `#09090B` | `#FAFAFA` | Judul, isi utama |
| `--color-text-secondary` | `text-text-secondary` | `#3F3F46` | `#D4D4D8` | Subteks, label form |
| `--color-text-muted` | `text-text-muted` | `#71717A` | `#A1A1AA` | Metadata, placeholder, timestamp |
| `--color-text-inverse` | `text-text-inverse` | `#FFFFFF` | `#09090B` | Teks di atas latar `bg-text-primary` |
| `--color-accent` | `bg-accent` / `text-accent` | `#1D4ED8` *(catatan di bawah)* | `#2563EB` | Aksen tunggal (≤ 5%): CTA, active bar, focus |
| `--color-accent-hover` | `hover:bg-accent-hover` | `#1E40AF` | `#1D4ED8` | Hover tombol primer |
| `--color-accent-contrast` | `text-accent-contrast` | `#FFFFFF` | `#FFFFFF` | Teks di atas tombol `bg-accent` |
| `--color-danger` | `text-danger` / `border-danger` | `#DC2626` | `#EF4444` | Error, hapus, status ditolak |
| `--color-unpaid` | `text-unpaid` | `#B91C1C` | `#F87171` | Highlight teks baris belum lunas |
| `--color-chart-primary` | *(via JS/CSS var)* | `#1D4ED8` | `#3B82F6` | Seri utama grafik |
| `--color-chart-secondary` | *(via JS/CSS var)* | `#27272A` | `#E4E4E7` | Seri kedua grafik (monokrom) |
| `--color-chart-tertiary` | *(via JS/CSS var)* | `#71717A` | `#71717A` | Seri ketiga grafik |
| `--color-chart-grid` | *(via JS/CSS var)* | `#E4E4E7` | `#27272A` | Garis grid grafik |

> **Catatan Sinkronisasi:** Pada `webmoduler1`, `src/app/globals.css` menetapkan `--color-accent: #1D4ED8` (biru), sedangkan `src/core/theme/theme.js` sempat memiliki `accent: '#f7ce5e'` di light mode. Saat Anda membuat style sendiri, pastikan nilai di `globals.css` dan `theme.js` selalu sinkron (satu sumber kebenaran).

### 3.2 Token Warna Public Website (`[data-surface="public"]`)

Didefinisikan di `src/core/landing/public-theme.js` dan disuntikkan melalui `buildPublicThemeStylesheet()` di `src/app/(public-site)/layout.jsx`.

| Token CSS Variable | Light Mode | Dark Mode | Fungsi |
| :--- | :--- | :--- | :--- |
| `--color-canvas` | `#FFFFFF` | `#0A0A0A` | Latar dasar situs publik |
| `--color-surface` | `#FFFFFF` | `#121212` | Kartu & drawer publik |
| `--color-surface-muted` | `#F5F5F4` | `#1A1A1A` | Latar lembut (stone-100 / neutral-900) |
| `--color-topbar-bg` | `#FFFFFF` | `#0A0A0A` | Latar Public Navbar (dipakai dengan `/92` opacity) |
| `--color-border-subtle` | `#E7E5E4` | `#262626` | Border halus |
| `--color-border-strong` | `#D6D3D1` | `#404040` | Border tegas & divider list |
| `--color-text-primary` | `#0A0A0A` | `#FAFAFA` | Heading & teks utama |
| `--color-text-secondary` | `#292524` | `#D4D4D4` | Paragraf body |
| `--color-text-muted` | `#6B645E` | `#A3A3A3` | Caption & metadata |
| `--color-accent` | `#8A6700` | `#F7CE5E` | Warna aksen untuk **teks/ikon** (kontras WCAG AA di atas putih) |
| `--color-highlight` | `#F7CE5E` | `#F7CE5E` | Warna aksen untuk **fill** tombol, garis eyebrow, badge nomor |
| `--color-highlight-contrast` | `#0A0A0A` | `#0A0A0A` | Warna teks di atas `--color-highlight` |
| `--band-canvas` | `#FFFFFF` | `#0A0A0A` | Latar section `.band-canvas` |
| `--band-soft` | `#F5F5F4` | `#141414` | Latar section `.band-soft` |
| `--band-ink` | `#0A0A0A` | `#1C1C1C` | Latar section gelap `.band-ink` |

### 3.3 Sistem 4 Band Section Publik

Setiap section di halaman publik menggunakan salah satu dari 4 kelas band ini agar kontras teks otomatis terjaga baik di Light maupun Dark mode:

```css
/* 1. Putih bersih (Light) / Hitam pekat (Dark) */
[data-surface="public"] .band-canvas { background: var(--band-canvas); }

/* 2. Abu hangat lembut (Light) / Abu gelap (Dark) */
[data-surface="public"] .band-soft { background: var(--band-soft); }

/* 3. Band Gelap (selalu teks putih & aksen emas, baik di Light maupun Dark) */
[data-surface="public"] .band-ink {
  background: var(--band-ink);
  color: #FAFAFA;
  --color-text-primary: #FAFAFA;
  --color-text-secondary: #D4D4D4;
  --color-text-muted: #A3A3A3;
  --color-accent: #F7CE5E;
  --color-border-subtle: #2E2E2E;
  --color-border-strong: #4A4A4A;
}

/* 4. Band Aksen / Emas (selalu teks hitam pekat di atas latar highlight) */
[data-surface="public"] .band-gold {
  background: var(--color-highlight);
  color: #0A0A0A;
  --color-text-primary: #0A0A0A;
  --color-text-secondary: #262626;
  --color-text-muted: #3F3F3F;
  --color-accent: #0A0A0A;
  --color-border-subtle: rgba(10, 10, 10, 0.22);
  --color-border-strong: rgba(10, 10, 10, 0.5);
}
```

---

## 4. Tipografi, Skala Ukuran, Spacing & Radius

### 4.1 Font Stack
- **UI Sans (`--font-sans`):** `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Angka & Kode (`--font-mono`):** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- **Google Fonts Opsional (terdaftar di `src/app/layout.jsx`):** `--font-poppins`, `--font-lato`, `--font-roboto`, `--font-akzidenz` (Archivo), `--font-montserrat`, `--font-playfair`, `--font-merriweather` (dipakai untuk kustomisasi tema/template dokumen).

### 4.2 Perbandingan Skala Tipografi (Admin vs Public)

| Elemen | Admin Dashboard (Padat / Enterprise) | Public Website (Editorial / Luas) |
| :--- | :--- | :--- |
| **Page / Hero Title (`h1`)** | `text-lg font-semibold` (18px) | `text-4xl sm:text-5xl lg:text-7xl font-black leading-[1.08] tracking-tight` |
| **Section Heading (`h2`)** | `text-sm font-semibold` (Card title, 14px) | `text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight` |
| **Sub-heading (`h3`)** | `text-sm font-semibold` (Modal title, 14px) | `text-base` – `text-lg font-bold` (16–18px) |
| **Eyebrow / Label Kategori** | `text-[11px] font-medium` | `text-xs font-semibold uppercase tracking-[0.22em]` + garis `h-0.5 w-8` |
| **Body / Tabel / Menu** | `text-xs` (12px) — input `text-sm` (14px) | `text-sm sm:text-base leading-relaxed` (14–16px); Hero `text-base sm:text-lg` |
| **KPI / Statistik Angka** | `font-mono text-lg font-semibold tabular-nums` | `text-4xl sm:text-6xl font-black tracking-tight tabular-nums` |
| **Badge / Caption / Meta** | `text-[10px]` – `text-[11px]` | `text-[11px]` – `text-xs` |

### 4.3 Skala Border Radius, Container & Breakpoint
- **Border Radius:**
  - **Admin:** Seragam tajam & rapi — `rounded-md` (6px) untuk Card, Button, Input, Select, Modal, Toast, Table container; `rounded` (4px) untuk Badge & submenu; `rounded-full` untuk Avatar, Theme Switch, & Chip Filter.
  - **Public & Auth:** Lebih ekspresif — `rounded-md` untuk tombol CTA publik; `rounded-xl` (12px) untuk Event Pass & Header Form Publik; `rounded-2xl` (16px) untuk kartu Login split-layout.
- **Container Max-Width:**
  - Public Website (`PublicNavbar`, `<main>`, `PublicFooter`, semua section): `max-w-7xl` (1280px) dengan padding horizontal `px-4 sm:px-6 lg:px-8`.
  - Public CTA / FAQ: `max-w-5xl` (CTA) & `max-w-4xl` (FAQ).
  - Public Form: `max-w-2xl` (672px).
  - Auth Login: `max-w-4xl` (896px).
  - Admin Main Area: Full fluid width di sebelah sidebar, padding `p-4 sm:p-5 lg:p-6`.
- **Breakpoints Utama:** `sm` (640px), `md` (768px), `lg` (1024px — batas transisi mobile drawer ↔ desktop sidebar/navbar), `xl` (1280px — batas grid KPI 4 kolom).

---

## 5. Blueprint Shell, Navbar & Header

### 5.1 Admin Dashboard Shell (`AppSidebar` + `AppTopbar`)

Struktur 2-kolom dengan **scroll terisolasi**:

```text
┌────────────────────────────────────────────────────────────────────┐
│ .flex.h-dvh.w-full.overflow-hidden.bg-canvas                       │
│ ┌──────────────────┬─────────────────────────────────────────────┐ │
│ │ AppSidebar       │ .flex.h-dvh.min-w-0.flex-1.flex-col         │ │
│ │ w-60 (240px)     │ ┌─────────────────────────────────────────┐ │ │
│ │ atau             │ │ AppTopbar (h-14 / 56px, border-b)       │ │ │
│ │ lg:w-16 (64px)   │ ├─────────────────────────────────────────┤ │ │
│ │                  │ │ <main> flex-1 overflow-y-auto           │ │ │
│ │ [Brand h-14]     │ │        overscroll-contain               │ │ │
│ │ [<nav> scroll]   │ │        p-4 sm:p-5 lg:p-6                │ │ │
│ │ [Footer v1.0.0]  │ │                                         │ │ │
│ └──────────────────┴─────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
```

**Detail Ukuran & Perilaku `AppSidebar` (`src/components/layout/AppSidebar.jsx`):**
- **Lebar:** Terbuka `w-60` (240px); diciutkan di desktop `lg:w-16` (64px icon-rail); mobile `<1024px` slide dari **kiri** (`-translate-x-full` ↔ `translate-x-0`) dengan backdrop `bg-text-primary/35 z-30`.
- **Header Brand:** Tinggi `h-14` (56px, sejajar persis dengan Topbar), `border-b border-sidebar-border`, logo container `h-8 w-8 rounded border`, judul `text-xs font-semibold`, subjudul `text-[10px]`.
- **Navigasi & Active State:**
  - Menggunakan **Longest-Prefix Match** agar hanya 1 rute aktif yang menyala.
  - Item aktif ditandai `border-l-2 border-accent bg-sidebar-surface font-semibold text-sidebar-text`.
  - Grup modul memakai accordion (`ChevronDown`/`ChevronRight`), status buka/tutup disimpan di `localStorage`, dan submenu berindentasi dengan garis panduan vertikal `border-l border-sidebar-border ml-4 pl-2`.
  - **Mode Icon-Rail (`!isOpen` di desktop):** Hover/focus pada ikon grup memunculkan **flyout panel** (`absolute left-full top-1 z-50 ml-1.5 w-52 rounded-md border border-border-strong bg-elevated p-1.5`).
- **Footer Sidebar:** `border-t border-sidebar-border py-2.5 px-4`, menampilkan versi (`text-[11px]`) dan ikon sosial media.

**Detail Ukuran & Perilaku `AppTopbar` (`src/components/layout/AppTopbar.jsx`):**
- **Tinggi & Padding:** `h-14` (56px), `border-b border-border-subtle bg-topbar-bg px-3 sm:px-4 lg:px-6`.
- **Sisi Kiri:** Tombol toggle sidebar (`h-8 w-8 rounded-md border border-border-strong`, ikon `PanelLeftClose`/`Menu` 16px) + nama organisasi (`hidden md:block text-xs font-semibold`).
- **Sisi Kanan (`flex items-center gap-2 sm:gap-2.5`):**
  1. `SyncIndicatorBadge` (status sinkronisasi offline-first).
  2. **Sliding Theme Switch:** `h-7 w-13 rounded-full border border-border-strong bg-surface-muted p-0.5`, knob `h-5.5 w-5.5 rounded-full` bergeser `translate-x-6` saat dark mode.
  3. **Profile Pill & Dropdown:** Trigger `rounded-full border py-1 pl-1 pr-2.5` berisi avatar `h-6 w-6 rounded-full`, nama (`max-w-[90px] sm:max-w-[140px] truncate text-xs`), role `Badge` (`hidden lg:inline-flex`), dan `ChevronDown`. Dropdown `w-60 rounded-lg border shadow-lg`.
  4. **Notification Bell & Dropdown:** Tombol `h-8 w-8 rounded-md border` dengan badge angka merah `h-4 min-w-[16px] rounded-full bg-danger text-[9px] font-bold text-white`. Dropdown `w-80 max-w-[90vw]`, list `max-h-72 overflow-y-auto`, klik item membuka `Modal` detail langsung di topbar.

---

### 5.2 Public Website Shell (`PublicNavbar` + `PublicFooter`)

**Detail Ukuran & Perilaku `PublicNavbar` (`src/modules/public-site/components/PublicNavbar.jsx`):**
- **Bar Utama:** `sticky top-0 z-40 border-b border-border-subtle bg-topbar-bg/92 backdrop-blur-md`.
- **Container:** `mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8` (tinggi **64px**).
- **Auto-Hide on Scroll:**
  - Jika `scrollY > 64` dan delta scroll turun `> 8px` → tambahkan `-translate-y-full` (`transition-transform duration-300 ease-out`).
  - Jika scroll naik (`delta < -4px`) ATAU pengguna berhenti scroll selama **240ms** → muncul kembali (`translate-y-0`).
- **Brand Kiri:** Logo `h-10 w-10` (gambar `h-6 w-6`), judul `text-sm font-extrabold tracking-tight`, subjudul `text-[11px] font-medium text-text-muted`.
- **Navigasi Tengah (Desktop `hidden lg:flex gap-5`):**
  - Teks `text-xs font-semibold py-2`.
  - Efek underline animasi dari kiri ke kanan: `after:h-0.5 after:origin-left after:bg-[var(--color-highlight)] after:transition-transform` (`scale-x-100` saat aktif/hover, `scale-x-0` saat idle).
  - Mendukung **scroll-spy** otomatis untuk anchor section (`#beranda`, `#kategori-lomba`, `#faq-publik`, dll.) dengan `offset: -64` saat klik.
- **Aksi Kanan:** Tombol CTA utama (`hidden sm:inline-flex h-9 px-3.5 rounded-md bg-[var(--color-highlight)] text-xs font-bold text-[var(--color-highlight-contrast)]`), `PublicThemeToggle`, dan tombol Hamburger (`h-9 w-9 rounded-md border lg:hidden`).
- **Mobile Drawer (Slide dari Samping Kanan ke Kiri):**
  - Backdrop `fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]`.
  - Panel `fixed inset-y-0 right-0 z-50 w-80 max-w-[86vw] border-l border-border-subtle bg-surface shadow-2xl` (`translate-x-full` ↔ `translate-x-0`).
  - Header drawer `h-16`, item link touch-friendly `min-h-[44px] border-l-2 px-3.5 py-2.5 text-sm font-semibold`, footer drawer berisi CTA penuh `min-h-11 w-full` + toggle tema. Menutup via `Esc` atau klik backdrop, serta mengunci `document.body.style.overflow = 'hidden'`.

**Detail `PublicFooter` (`src/modules/public-site/components/PublicFooter.jsx`):**
- Menggunakan `.band-ink` dengan container `mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-6 lg:px-8`.
- Bagian atas opsional: `PublicSponsorsMarquee` (animasi horizontal kontinu GPU-only, pause on hover).
- Grid utama 12 kolom: `grid-cols-1 gap-10 md:grid-cols-12` → **Brand & Deskripsi (`md:col-span-5`)**, **Navigasi (`md:col-span-3`)**, **Kontak (`md:col-span-4`)**.
- Heading kolom: `text-xs font-semibold uppercase tracking-[0.2em] text-accent`.
- Bottom bar: `mt-12 border-t border-border-subtle pt-5 text-xs text-text-muted flex flex-wrap justify-between`.

---

### 5.3 Public Form & Auth Login Shell

- **Public Form (`src/app/(public)/layout.jsx`):**
  - Container terpusat `max-w-2xl`, padding `px-4 py-8`.
  - Header melayang: `mb-6 flex items-center justify-between rounded-xl border border-border-subtle bg-surface/95 px-4 py-3 shadow-sm backdrop-blur`.
  - Footer keamanan: `mt-8 rounded-lg border border-border-subtle bg-surface/90 px-3 py-2 text-center text-[11px] text-text-muted backdrop-blur`.
- **Auth Login (`src/app/(auth)/layout.jsx` & `login/page.jsx`):**
  - Wrapper: `flex min-h-screen w-full items-center justify-center bg-canvas px-4 py-6 sm:px-6 lg:px-8` dengan `<main className="w-full max-w-4xl">`.
  - Kartu Split-Layout Menyatu: `overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-lg grid grid-cols-1 md:grid-cols-2`.
  - Sisi visual: `aspect-[3/2]` di mobile (menjadi header gambar di atas form) dan `md:aspect-square md:h-full` (1:1) di desktop.
  - Sisi form: padding `p-5 sm:p-8`, memiliki tombol toggle Light/Dark mode langsung di pojok kanan atas form.

---

## 6. Sistem Grid, Section & Pola Halaman

### 6.1 Grid & Struktur Halaman Admin (`(dashboard)`)
- **Spacing Vertikal Halaman:** Wrapper `space-y-5` (atau `space-y-4` untuk halaman tabel).
- **Page Header Standar:**
  ```jsx
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h1 className="text-lg font-semibold text-text-primary">Judul Halaman</h1>
      <p className="text-xs text-text-muted">Deskripsi singkat konteks halaman</p>
    </div>
    <div className="flex items-center gap-2">{/* Badge atau Tombol Aksi */}</div>
  </div>
  ```
- **Grid KPI / Statistik:** `grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4` (2 kolom di mobile/tablet, 4 kolom di desktop lebar).
- **Grid Grafik / Konten Asimetris:** `grid grid-cols-1 gap-4 lg:grid-cols-12` → Panel utama `lg:col-span-8`, panel ringkasan/doughnut `lg:col-span-4`.
- **Grid Filter Drawer:** `grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`.

### 6.2 Struktur Section Storytelling Public (`HomeLandingView`)
Seluruh section landing keluar dari container `<main>` agar full-bleed (`relative left-1/2 -my-6 w-screen -translate-x-1/2 sm:-my-10`), lalu setiap section memakai `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` di dalamnya, dengan padding bawah ekstra (`pb-24 sm:pb-32` atau `pb-28 sm:pb-40`) untuk ruang `SectionDivider`.

| No | Section | Band | Layout Grid & Ukuran Kunci | Divider Bawah |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Hero** | `band-canvas` | `min-h-[calc(100svh-4rem)]`, grid `lg:grid-cols-12` (`lg:col-span-7` narasi + `lg:col-span-5` ilustrasi & Event Pass `rounded-xl border-border-strong bg-surface/80 p-5`), watermark teks raksasa `text-6xl sm:text-8xl lg:text-[10rem] text-text-primary/[0.045]` | `wave` → `soft` |
| **2** | **Stats + Kategori** | `band-soft` | Stats: `grid-cols-2 gap-8 lg:grid-cols-4 lg:gap-0` dengan `lg:border-l lg:px-8`, aksen bar `h-1 w-10 bg-[var(--color-highlight)]`. Kategori: `lg:grid-cols-12` (`lg:col-span-5` heading + `lg:col-span-7` `<ol>` `divide-y border-y`) | `slant` → `ink` |
| **3** | **Spotlight + Timeline** | `band-ink` | Spotlight: `lg:grid-cols-12` (`4 + 4 tengah ilustrasi + 4`). Timeline: `grid sm:grid-cols-2 lg:grid-cols-4 gap-6`, badge nomor `h-9 w-9 rounded-full bg-[var(--color-highlight)]`, garis horizontal scrub `h-px` di `top-[1.1rem]` | `curve` → `soft` |
| **4** | **Galeri Momen** | `band-soft` | `min-h-svh`, `lg:grid-cols-12` (`lg:col-span-5` cerita & border kiri emas `border-l-2` + `lg:col-span-7` tumpukan kartu bergilir via GSAP pin di desktop `>=1024px`) | `slant`/`wave` → `gold` |
| **5** | **CTA & Kontak** | `band-gold` | `min-h-[80svh]`, terpusat `max-w-5xl text-center`, grid kontak `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` dengan `border-t border-border-strong pt-3`, tombol primer kontras gelap `bg-[#0A0A0A] text-[#FAFAFA]` | `wave` → `canvas` |
| **6** | **FAQ Publik** | `band-canvas` | `max-w-4xl`, accordion `divide-y border-y border-border-strong`, tombol chevron bulat `h-8 w-8 rounded-full` berputar `rotate-180` & terisi highlight saat aktif | `wave` → `ink` |

**Pembatas Section SVG (`SectionDivider.jsx`):**
- Posisi `pointer-events-none absolute inset-x-0 -bottom-px z-0 block h-14 w-full sm:h-24 lg:h-28`.
- 4 bentuk (`viewBox="0 0 1440 120"`): `wave`, `slant`, `curve`, `steps`.
- Warna `fill` otomatis mengikuti prop `to` (`canvas` | `soft` | `ink` | `gold`) agar menyatu tanpa garis batas dengan section di bawahnya.

---

## 7. Katalog Komponen Primitif & Tabel Data

### 7.1 `Button` (`src/ui/Button.jsx`)
- **Base:** `inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50`
- **Ukuran:** `sm` (`h-8 px-2.5 text-xs gap-1.5`), `md` (`h-9 px-3.5 text-xs gap-2`), `lg` (`h-10 px-4 text-sm gap-2`), `icon` (`h-8 w-8 p-0`).
- **Varian:**
  - `primary` / `success`: `bg-accent text-accent-contrast hover:bg-accent-hover border border-accent`
  - `secondary`: `bg-surface text-text-primary hover:bg-surface-muted border border-border-strong`
  - `ghost`: `bg-transparent text-text-secondary hover:bg-surface-muted hover:text-text-primary border border-transparent`
  - `danger`: `bg-surface text-danger hover:bg-surface-muted border border-border-strong`
- **CTA Publik (`HomeLandingView`):** `min-h-11 px-6 rounded-md text-sm font-semibold` (Primary memakai `bg-[var(--color-highlight)] text-[var(--color-highlight-contrast)]`; Outline memakai `border-border-strong hover:border-[var(--color-highlight)]`).

### 7.2 `Input` & `Select` (`src/ui/Input.jsx`, `src/ui/Select.jsx`)
- **Label:** `text-xs font-medium text-text-secondary`, jarak container `flex flex-col gap-1`.
- **Field:** `h-9 w-full rounded-md border bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none`.
- **State Error:** `border-danger` + teks `text-[11px] font-medium text-danger`; Hint: `text-[11px] text-text-muted`.
- **Right Element:** Mendukung ikon/tombol (mis. show/hide password) di `absolute right-1.5` dengan `pr-10` pada input.

### 7.3 `Card` (`src/ui/Card.jsx`)
- **Container:** `min-w-0 rounded-md border border-border-subtle bg-surface text-text-primary` (flat enterprise, tanpa shadow).
- **Header (opsional):** `flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-3 py-2.5 sm:px-4 sm:py-3`.
- **Body:** `p-3 sm:p-4`.

### 7.4 `Badge` (`src/ui/Badge.jsx`)
- **Gaya Monokrom + Status Dot:** `inline-flex items-center gap-1.5 rounded border border-border-subtle bg-surface px-2 py-0.5 text-[11px] font-medium tracking-tight`.
- **Titik indikator (`h-1.5 w-1.5 rounded-full`):** `neutral` (`bg-text-muted`), `primary` (`bg-accent`), `success` (`bg-emerald-500`), `warning` (`bg-amber-500`), `info` (`bg-sky-500`), `danger` (`bg-danger` + teks `text-danger`).

### 7.5 `Modal` & `Toast` (`src/ui/Modal.jsx`, `src/ui/Toast.jsx`)
- **Modal:** Overlay `fixed inset-0 z-50 flex items-center justify-center bg-text-primary/40 p-4`; panel `w-full max-w-xl rounded-md border border-border-strong bg-elevated`; header `px-4 py-3 border-b`; body `max-h-[78vh] overflow-y-auto px-4 py-4`; footer `px-4 py-3 border-t flex justify-end gap-2`; tutup dengan `Escape`.
- **Toast:** `fixed right-4 bottom-4 z-50 w-full max-w-sm rounded-md border border-border-strong bg-elevated p-4 shadow-lg`, ikon bulat `h-6 w-6`, auto-hide default `5000ms`.

### 7.6 Sistem Tabel Data (`ResponsiveDataTable` + `TableFilterBar` + Pagination)
- **Table Container (`src/components/data-display/ResponsiveDataTable.jsx`):**
  - Wrapper: `w-full overflow-x-auto overscroll-x-contain rounded-md border border-border-subtle`.
  - Table: `min-w-max w-full border-collapse text-left text-xs tabular-nums`.
  - Header (`<thead>`): `border-b border-border-subtle bg-surface-muted text-text-secondary`, cell `whitespace-nowrap px-3 py-2 font-semibold`.
  - Body (`<tbody>`): `divide-y divide-border-subtle bg-surface`, row `hover:bg-surface-muted/70 transition-colors`, cell `whitespace-nowrap px-3 py-2 align-middle`.
  - Alignment khusus: Kolom angka/uang `align="right"` otomatis memakai `text-right font-mono`; baris belum lunas memakai `text-unpaid`.
  - Footer (`<tfoot>`): `border-t-2 border-border-strong bg-surface-muted font-semibold`.
  - Empty State: `rounded-md border border-dashed border-border-strong bg-surface-muted px-4 py-7 text-center text-xs text-text-muted`.
- **Filter Bar & Pagination (`src/ui/table-filter/table-filter.config.js`):**
  - Semua kontrol filter & sort memiliki tinggi kompak **`h-8`** (`text-xs rounded-md border-border-strong`).
  - Tombol filter aktif & halaman aktif menggunakan kontras terbalik: `border-text-primary bg-text-primary text-text-inverse`.
  - Pagination button tinggi **`h-7 min-w-[28px]`**, opsi page size default `[10, 25, 50]`.
  - Active filter chips berbentuk pill `rounded-full border bg-surface-muted px-2 py-0.5 text-[11px]`.

### 7.7 Skeleton Loading (`src/ui/Skeleton.jsx` & `globals.css`)
- Kelas `.wm1-skeleton` memakai efek *shimmer glare* miring (`skewX(-16deg)`, durasi `1.55s`) berbasis `color-mix` agar otomatis adaptif di Light & Dark mode.
- Komponen preset siap pakai: `SkeletonHeader`, `SkeletonFilterBar`, `SkeletonStatGrid`, `SkeletonCard`, `SkeletonTable`, `PageDashboardSkeleton`, `PageTableSkeleton` dengan `delayMs` berjenjang agar terasa hidup.

---

## 8. Motion, Interaksi & Aksesibilitas

1. **Admin Entrance (`src/hooks/useGsapEntrance.js`):**
   - Transisi halus `opacity: 0, y: 10` → `opacity: 1, y: 0`, durasi `0.32s`, `stagger: 0.04s`, `ease: 'power2.out'`. Otomatis dinonaktifkan jika `prefers-reduced-motion: reduce`.
2. **Public Storytelling (`src/modules/public-site/components/LandingMotionProvider.jsx`):**
   - **Smooth Scroll:** Lenis (`duration: 1.05`, `wheelMultiplier: 0.95`, `syncTouch: false`) tersinkronisasi dengan `gsap.ticker` dan `ScrollTrigger.update()`.
   - **Atribut Deklaratif:**
     - `data-anim="letters"` + `[data-word-unit]`: Editorial reveal per kata (`yPercent: 68, rotateX: -24`, `stagger: 0.055`).
     - `data-anim="paper"`: Paper unfold (`y: 34, rotate: -1.6, scale: 0.97`, `duration: 0.85`).
     - `data-anim="fade-up"`: Batch scroll reveal (`y: 28`, `stagger: 0.1`, `start: 'top 88%'`, `once: true`).
     - `data-anim="slide-x"`: Slide horizontal daftar (`x: -24`, `stagger: 0.09`).
     - `data-parallax-watermark`: Parallax scrub `yPercent: 0 → 24`.
     - `data-timeline-line`: Garis timeline terisi `scaleX: 0 → 1` mengikuti scroll.
   - **Fail-Safe:** CSS menyembunyikan elemen hanya jika `html.wm1-motion` aktif. Pada `prefers-reduced-motion: reduce`, beralih ke `html.wm1-motion-reduced` (opacity-only reveal `420ms` via `IntersectionObserver`, tanpa translasi/pin/Lenis).
3. **Sponsor Marquee (`globals.css`):**
   - `wm1-sponsor-marquee` + `wm1-sponsor-track`: `translate3d(0,0,0) → translate3d(-50%,0,0)` GPU-only dengan tepi fade `mask-image`, berhenti saat `:hover`/`:focus-within`, dan berubah menjadi scroll horizontal manual pada `prefers-reduced-motion`.

---

## 9. Panduan Membuat Style Sendiri (*Customization Blueprint*)

Jika Anda ingin mempertahankan struktur layout & UX yang rapi dari `webmoduler1` tetapi menciptakan **identitas visual / style milik Anda sendiri**, ubah 6 tuas berikut secara terpusat:

### Tuas 1: Ganti Palet Warna & Mood
- **Admin:** Edit `:root` & `[data-theme="dark"]` di `src/app/globals.css` (dan sinkronkan `src/core/theme/theme.js`).
  - *Contoh Gaya Warm Editorial:* Ganti `--color-canvas` ke `#FAF8F5`, `--color-border-subtle` ke `#E7E2DA`, `--color-accent` ke `#0F766E` (Teal) atau `#B45309` (Amber).
  - *Contoh Gaya Midnight SaaS:* Ganti `--color-sidebar-bg` light ke `#0F172A` (sidebar gelap permanen) dengan `--color-sidebar-text: #F8FAFC`.
- **Public:** Edit `src/core/landing/public-theme.js` — cukup ubah `accent` (versi gelap untuk teks di atas putih), `highlight` (warna fill cerah), `highlightContrast`, dan `band*` (`.band-ink` / `.band-gold` di `public-theme-vars.js`).

### Tuas 2: Ubah Kepribadian Sudut (*Border Radius*)
- **Tajam / Brutalist / Technical:** Ubah `rounded-md` → `rounded-none` atau `rounded-sm` pada `Card`, `Button`, `Input`, `Modal`.
- **Soft / Modern Friendly:** Ubah `rounded-md` → `rounded-xl` (Card/Modal), `rounded-lg` (Input/Button), atau `rounded-full` (CTA Button).

### Tuas 3: Ubah Kedalaman (*Elevation*)
- `webmoduler1` memakai gaya **flat bordered** (`border-border-subtle`, tanpa shadow di Card).
- Untuk gaya *soft elevated*, tambahkan `shadow-xs` / `shadow-sm` pada `Card` dan gunakan `bg-canvas` sedikit lebih gelap (`#F4F4F5`) agar `bg-surface` (`#FFFFFF`) lebih menonjol.

### Tuas 4: Ubah Tipografi & Kepadatan (*Density*)
- Ganti `--font-sans` di `globals.css` ke `var(--font-poppins)` atau `var(--font-montserrat)` (atau font Google/lokal pilihan Anda).
- Jika ingin dashboard terasa lebih lega (*spacious*), naikkan skala dasar Admin dari `text-xs` → `text-sm`, tinggi tombol `md` dari `h-9` → `h-10`, dan padding sel tabel dari `px-3 py-2` → `px-4 py-3`.

### Tuas 5: Variasi Navbar & Sidebar
- **Admin Sidebar:** Anda bisa mengubah lebar `w-60` (240px) → `w-64` (256px), atau memindahkan indikator aktif dari `border-l-2 border-accent` menjadi *pill* penuh `bg-accent text-accent-contrast`.
- **Public Navbar:** Anda bisa mengubah `sticky top-0` full-width menjadi *floating pill navbar* (`mx-auto mt-3 max-w-6xl rounded-full border shadow-sm`) sambil tetap mempertahankan mekanisme auto-hide scroll dan drawer kanan-ke-kiri `w-80`.

### Tuas 6: Checklist Audit Sebelum Rilis Style Baru
- [ ] Kontras teks utama & tombol memenuhi minimal **WCAG AA (4.5:1)** baik di Light Mode maupun Dark Mode.
- [ ] Semua komponen tetap memakai token CSS variable (nol hex mentah di JSX).
- [ ] Tidak ada *horizontal overflow* di viewport mobile `360px` (`overflow-x-clip` di public, `overflow-x-auto` di tabel admin).
- [ ] Toggle Light/Dark mode bekerja mulus tanpa *hydration warning* di Admin, Public, maupun Login.
- [ ] Animasi tetap ramah pada `prefers-reduced-motion: reduce`.
