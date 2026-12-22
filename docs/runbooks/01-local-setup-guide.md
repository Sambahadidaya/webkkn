# 01 — Local Setup Guide (Untuk Tech Lead & 3 Kelompok)

Panduan lengkap menyiapkan proyek **Website Kelurahan Sukaluyu** di laptop masing-masing mulai dari instalasi prasyarat hingga menjalankan server lokal dan verifikasi pertama.

---

## 1. Prasyarat Perangkat

Pastikan perangkat Anda sudah terpasang:
- **Node.js v20 LTS atau v22 LTS** dan **npm v10+** (cek dengan `node -v` dan `npm -v`).
- **Git** versi terbaru (cek dengan `git --version`) dan akun GitHub yang sudah diberi akses kolaborator ke repositori proyek.
- **Code Editor**: VS Code / Cursor / Antigravity dengan dukungan ESLint & Tailwind CSS.
- **Android Studio** *(opsional — khusus bagi yang menguji build Capacitor Android)*.

---

## 2. Langkah Setup Awal (Khusus Tech Lead)

1. Jalankan skrip inisialisasi proyek (jika mulai dari nol) atau clone repositori utama.
2. Pastikan seluruh isi folder `docs/` dan `AGENTS.md` berada di root proyek.
3. Buat `.env.local` dari `.env.example` dan isi kredensial Supabase Cloud serta `ADMIN_PORTAL_SLUG` (ingat: **nol `NEXT_PUBLIC_*`**).
4. Jalankan `npm ci`, lalu uji `npm run dev` dan `npm run build` untuk memastikan `src/proxy.js` dan seluruh rute aktif tanpa error.
5. Push *starter skeleton* ke branch `main` dan `dev`.

---

## 3. Langkah Setup Anggota Kelompok (1, 2, dan 3)

### Pembagian Modul & Branch
| Kelompok | Modul | Folder Kerja | Branch Git |
| :--- | :--- | :--- | :--- |
| **Kelompok 1** | Beranda | `src/modules/beranda/` | `feat/mod-beranda` |
| **Kelompok 2** | MASAGI | `src/modules/masagi/` | `feat/mod-masagi` |
| **Kelompok 3** | Berita | `src/modules/berita/` | `feat/mod-berita` |

### Langkah Step-by-Step

1. **Konfigurasi Git** (jika belum pernah di laptop ini):
   ```bash
   git config --global user.name "Nama Lengkap Anda"
   git config --global user.email "email-github@example.com"
   ```
2. **Clone Repositori & Install Dependencies**:
   ```bash
   git clone <repo-url>
   cd web-kelurahan-sukaluyu
   npm ci
   ```
   > Gunakan `npm ci` (bukan `npm install`) agar `package-lock.json` tidak berubah.
3. **Pindah ke Branch Kelompok Masing-Masing**:
   ```bash
   git fetch origin
   # Jika branch kelompok sudah ada di remote:
   git checkout -b feat/mod-<beranda|masagi|berita> origin/feat/mod-<beranda|masagi|berita>
   # Atau jika membuat branch baru dari dev:
   git checkout -b feat/mod-<beranda|masagi|berita> origin/dev
   ```
   *(Baca panduan lengkap Git, merge, dan penyelesaian konflik di `docs/codebase/03-git-branching-and-pr.md`.)*
4. **Siapkan `.env.local`**:
   - Minta salinan file `.env.local` environment *development* dari Tech Lead.
   - Letakkan di root proyek (`web-kelurahan-sukaluyu/.env.local`).
   - **Dilarang keras** melakukan commit atau membagikan `.env.local` ke publik/GitHub (file ini sudah diabaikan oleh `.gitignore`).
5. **Jalankan Server Development**:
   ```bash
   npm run dev
   ```
   Buka browser dan akses `http://localhost:3000`.
6. **Mulai Bekerja di Zona Modul Anda**:
   - Baca `AGENTS.md` dan `docs/codebase/01-folder-ownership.md` terlebih dahulu.
   - Edit **hanya** file di dalam `src/modules/<nama-modul>/`.
   - Jika menggunakan AI Coding Agent untuk setup awal modul, arahkan ke file prompt yang disiapkan Tech Lead di folder `log/kelompok1/` (Beranda) atau `log/kelompok3/` (Berita).

---

## 4. Perintah NPM yang Sering Dipakai

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Next.js di `http://localhost:3000` |
| `npm run build` | Memeriksa apakah aplikasi lolos kompilasi produksi (wajib sebelum PR) |
| `npm run start` | Menjalankan hasil build produksi secara lokal |
| `npm run lint` | Menjalankan pemeriksaan ESLint pada kode |

---

## 5. Troubleshooting Umum Saat Setup Lokal

- **Error `Cannot find module` setelah `git pull`**:
  Jalankan `npm ci` untuk menyinkronkan `node_modules` dengan `package-lock.json` terbaru.
- **Halaman tampil kosong atau data Supabase tidak muncul**:
  Periksa apakah `.env.local` sudah diletakkan di root proyek dan restart server (`Ctrl + C`, lalu `npm run dev` lagi — Next.js hanya membaca ulang `.env.local` setelah restart).
- **Port `3000` sudah terpakai**:
  Jalankan di port lain sementara dengan `npx next dev -p 3001`, atau tutup terminal Node.js lain yang masih berjalan.
- **Error `EPERM` / cache `.next` bermasalah di Windows**:
  Hentikan `npm run dev`, hapus folder `.next`, lalu jalankan `npm run dev` kembali.
