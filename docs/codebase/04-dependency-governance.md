# 04 — Dependency Governance

Dokumen ini mengatur tata kelola library/package npm agar `package-lock.json` tetap bersih, ukuran bundle optimal, dan build produksi stabil.

---

## 1. Aturan Penambahan Library

1. **Larangan Instalasi Sepihak**: Kelompok 1, 2, dan 3 **dilarang menjalankan `npm install <package-baru>`** atau mengubah `package.json` / `package-lock.json` secara sepihak.
2. **Gunakan `npm ci` Saat Setup**: Saat baru clone atau setelah `git pull` yang mengubah `package-lock.json`, jalankan `npm ci` (bukan `npm install`) agar versi dependency di seluruh laptop identik 100%.
3. **Prosedur Pengajuan Library Baru**:
   - Cek terlebih dahulu apakah kebutuhan sudah bisa dipenuhi oleh library yang ada di `package.json`.
   - Jika benar-benar butuh library baru, ajukan ke **Tech Lead** dengan menyebutkan: nama package, alasan penggunaan, ukuran bundle, dan kompatibilitas Next.js 16 (App Router / Server Components).
   - Hanya Tech Lead yang menambahkan package melalui branch `feat/core-lead` lalu di-merge ke `dev`.

---

## 2. Daftar Library Utama yang Sudah Tersedia

Gunakan library yang sudah terpasang berikut tanpa perlu menambah duplikat:
- **Framework & UI**: `next` (v16), `react`, `tailwindcss`, `next-themes`, `clsx`, `tailwind-merge`.
- **Ikon**: `lucide-react` (semua ikon UI) dan `@fortawesome/react-fontawesome` + `@fortawesome/free-brands-svg-icons` (eksklusif via `@/ui/SocialIcon`).
- **Validasi & Keamanan**: `zod`, `xss`, `file-type`, `sharp`, `nanoid`.
- **Konten & Media**: `react-markdown` (render artikel berita), `react-image-crop` (crop gambar 16:9 di editor Beranda), `gsap` & `lenis` (animasi/smooth scroll publik).
- **Grafik & Dokumen**: `chart.js` / `react-chartjs-2` (grafik MASAGI), `pdf-lib` (ekspor PDF).
- **Offline & Mobile Admin**: `@nozbe/watermelondb`, `@serwist/next`, `@capacitor/core` / `@capacitor/android`.

---

## 3. Catatan Audit Dependency Resmi

- **Dihapus**: `canvas` (`^3.2.3`) dihapus karena merupakan *native C++ binding* yang sering gagal *build* di lingkungan serverless; `chart.js` di browser sudah memakai HTML5 Canvas bawaan.
- **PDF Generation**: Gunakan `pdf-lib` sebagai generator utama. Penggunaan `puppeteer-core` + `@sparticuz/chromium-min` dibatasi ketat hanya jika benar-benar diperlukan karena ukuran binary besar dan risiko *timeout* serverless.
- **Overrides**: Pertahankan blok `overrides` (`@babel/runtime`, `uuid`, `unzipper`) di `package.json` untuk menjaga kompatibilitas antar-dependensi.
