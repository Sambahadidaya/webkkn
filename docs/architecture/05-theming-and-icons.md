# 05 — Theming, Dark/Light Mode & Iconography

## 1. Dark Mode & Light Mode Universal
- Seluruh halaman **Public** dan **Admin** wajib mendukung Dark Mode dan Light Mode secara kontras (minimal WCAG AA) menggunakan `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`).
- Komponen `src/ui/ThemeToggle.jsx` dipasang di `PublicNavbar.jsx` dan `AdminTopbar.jsx`.
- Selalu uji setiap komponen baru pada **kedua mode** (Light & Dark) sebelum membuat Pull Request.

---

## 2. Zero Color Hardcode (Arsitektur Tema 2 Lapis)

**Larangan Keras**: Jangan pernah menulis kode warna hex (`#1e293b`), `rgb(...)`, atau warna Tailwind mentah (`bg-blue-600`, `text-slate-700`) langsung di komponen JSX/JS.

### Lapis 1 — Global Theme (`src/ui/theme.js` & `src/app/globals.css`)
Mengatur token semantik global yang otomatis berubah antara Light Mode dan Dark Mode:
- **Kanvas & Band Publik**: `band-canvas`, `band-soft`, `band-ink` (dipadukan dengan `<SectionDivider variant="wave|slant|curve" to="canvas|soft|ink" />`).
- **Permukaan & Border**: `bg-surface`, `bg-surface-muted`, `border-border-subtle`, `border-border-strong`.
- **Tipografi**: `text-text-primary`, `text-text-secondary`, `text-text-muted`, `text-text-inverse`.
- **Aksen & Highlight**: `text-accent`, `bg-accent`, `text-accent-contrast`, `bg-highlight`, `text-highlight-contrast`.
- **Variabel CSS Status (Admin Feedback)**: `--success`, `--success-soft`, `--warning`, `--danger`, `--danger-soft`.

### Lapis 2 — Module Theme (`src/modules/<modul>/theme/theme.js`)
Setiap modul menyimpan gaya domain-spesifiknya sendiri agar mudah dipelihara tanpa mengubah `src/ui/theme.js`:
- `src/modules/beranda/theme/theme.js` (`berandaTheme`): eyebrow editorial, tombol hero highlight/outline, kartu layanan.
- `src/modules/berita/theme/theme.js` (`beritaTheme`): badge kategori, chip arsip bulanan, wrapper prose artikel.
- `src/modules/masagi/theme/theme.js` (`masagiTheme`): palet seri grafik `react-chartjs-2` (pasangan `light` & `dark`), badge status pemilahan.

---

## 3. Aturan Ikon Ganda (Dual Icon Standard)

| Library | Penggunaan Wajib | Contoh |
| :--- | :--- | :--- |
| **`lucide-react`** | **Seluruh ikon UI** (navigasi, tombol aksi, tabel, status online/offline, KPI dashboard, form, modal) | `LayoutDashboard`, `Recycle`, `Newspaper`, `Sun`, `Moon`, `ShieldCheck`, `Trash2` |
| **`@fortawesome/free-brands-svg-icons` + `@fortawesome/react-fontawesome`** | **Khusus ikon media sosial** melalui komponen pembungkus `src/ui/SocialIcon.jsx` | `<SocialIcon platform="instagram" />`, `facebook`, `youtube`, `tiktok`, `whatsapp`, `x` |

> Jangan mengimpor FontAwesome langsung di komponen modul — selalu gunakan `<SocialIcon platform={...} />` dari `@/ui/SocialIcon`.

---

## 4. Pedoman Animasi & Mobile UX
- **Lenis Smooth Scroll**: Hanya aktif pada perangkat desktop non-*touch* (`window.matchMedia('(pointer: fine)').matches`) melalui `SmoothScrollProvider`. Otomatis nonaktif di perangkat mobile/Capacitor agar tidak bentrok dengan *native scroll* dan modal.
- **GSAP**: Gunakan durasi singkat (`0.4s`–`0.5s`) dan **wajib** menghormati preferensi aksesibilitas:
  ```js
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ```
- **Konten Baca & Tabel**: Hindari animasi berlebihan pada daftar tabel MASAGI dan halaman baca artikel Berita agar nyaman dibaca di perangkat layar kecil.
