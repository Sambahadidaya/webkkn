# 03 — Panduan Lengkap Git, Branching Strategy & Pull Request

Dokumen ini menjadi panduan praktis penggunaan **Git & GitHub** untuk **Tech Lead** dan seluruh anggota **Kelompok 1 (Beranda)**, **Kelompok 2 (MASAGI)**, dan **Kelompok 3 (Berita)** agar kolaborasi tetap rapi, aman, dan bebas konflik.

---

## 1. Struktur Branch Proyek

```text
main (produksi stabil — hanya Tech Lead yang merge dari dev)
 └── dev (integrasi utama seluruh modul — target semua Pull Request)
      ├── feat/core-lead      (Tech Lead: core, app, ui, security, setting)
      ├── feat/mod-beranda    (Kelompok 1: src/modules/beranda/**)
      ├── feat/mod-masagi     (Kelompok 2: src/modules/masagi/**)
      └── feat/mod-berita     (Kelompok 3: src/modules/berita/**)
```

### Aturan Branch
- **`main`**: Branch produksi yang selalu siap deploy. **Dilarang keras** push langsung ke `main`. Hanya Tech Lead yang melakukan *merge* dari `dev` setelah seluruh pengujian lulus.
- **`dev`**: Branch integrasi utama tempat semua modul bertemu. Semua Pull Request (PR) dari kelompok diarahkan ke `dev`.
- **Branch Kelompok (`feat/mod-<modul>`)**:
  - Kelompok 1 (Beranda): `feat/mod-beranda`
  - Kelompok 2 (MASAGI): `feat/mod-masagi`
  - Kelompok 3 (Berita): `feat/mod-berita`
- **Sub-branch Fitur (Opsional jika 1 kelompok berisi banyak orang)**:
  Jika beberapa anggota di kelompok yang sama mengerjakan fitur berbeda secara bersamaan, buat sub-branch dari branch kelompok:
  - Contoh: `feat/mod-beranda-hero`, `feat/mod-beranda-editor`, `feat/mod-berita-detail`.

---

## 2. Konfigurasi Awal Git (Cukup Sekali per Laptop)

Sebelum mulai bekerja, pastikan identitas Git sudah diatur agar riwayat commit jelas:

```bash
git config --global user.name "Nama Lengkap Anda"
git config --global user.email "email-github-anda@example.com"
git config --global init.defaultBranch main
```

Untuk pengguna **Windows**, atur line-ending agar tidak menimbulkan diff palsu dengan pengguna macOS/Linux:
```bash
git config --global core.autocrlf true
```

Untuk pengguna **macOS / Linux**:
```bash
git config --global core.autocrlf input
```

---

## 3. Cara Clone & Membuat Branch Pertama Kali

### A. Clone Repositori
```bash
git clone <URL-REPOSITORI-GITHUB>
cd web-kelurahan-sukaluyu
npm ci
```

### B. Membuat Branch Baru dari `dev`
Jika branch kelompok **belum ada** di remote GitHub:
```bash
git fetch origin
git checkout -b feat/mod-beranda origin/dev
git push -u origin feat/mod-beranda
```
*(Ganti `feat/mod-beranda` dengan `feat/mod-masagi` untuk Kelompok 2 atau `feat/mod-berita` untuk Kelompok 3.)*

Jika branch kelompok **sudah ada** di remote GitHub (misalnya sudah dibuat oleh ketua kelompok):
```bash
git fetch origin
git checkout -b feat/mod-beranda origin/feat/mod-beranda
```

Jika Anda ingin membuat **sub-branch fitur** dari branch kelompok:
```bash
git checkout feat/mod-beranda
git pull origin feat/mod-beranda
git checkout -b feat/mod-beranda-hero
```

### C. Mengecek Branch yang Sedang Aktif
```bash
git branch        # melihat branch lokal (tanda * = branch aktif)
git branch -a     # melihat seluruh branch lokal + remote
```

---

## 4. Alur Kerja Harian (Rutinitas Wajib)

### Langkah 1: Selalu Sinkronisasi Sebelum Mulai Ngoding
Setiap kali membuka proyek di hari baru, tarik pembaruan terbaru dari `dev` (dan branch kelompok) agar kode Anda tidak tertinggal:
```bash
git fetch origin
git pull origin feat/mod-beranda
git merge origin/dev
```
> Jika muncul konflik saat `git merge origin/dev`, lihat **Bagian 7: Cara Menangani Konflik Merge**.

### Langkah 2: Cek Perubahan Sebelum Commit
Pastikan **hanya file di dalam folder modul Anda** yang berubah:
```bash
git status
git diff --stat
```
> **Peringatan**: Jika `git status` menampilkan file di luar folder kelompok (misalnya `package-lock.json`, `src/app/...`, atau modul kelompok lain), batalkan perubahan file tersebut dengan `git restore <nama-file>`.

### Langkah 3: Staging (`git add`) & Commit (`git commit`)
Biasakan hanya men-stage folder modul sendiri (hindari `git add .` secara membabi buta agar file sensitif/tak sengaja tidak ikut ter-commit):
```bash
git add src/modules/beranda/
git commit -m "feat(beranda): implementasi hero slider dan profil kelurahan"
```

### Langkah 4: Push ke GitHub (`git push`)
```bash
git push origin feat/mod-beranda
```
*(Jika ini adalah push pertama untuk branch baru, tambahkan `-u`: `git push -u origin nama-branch`.)*

---

## 5. Standar Format Pesan Commit

Gunakan format **Conventional Commits** yang ringkas dan jelas:
```text
<tipe>(<modul>): <ringkasan singkat dalam bahasa Indonesia atau Inggris>
```

| Tipe | Kapan Digunakan | Contoh |
| :--- | :--- | :--- |
| `feat` | Menambah fitur atau halaman baru | `feat(beranda): tambah editor hero slider dengan crop 16:9` |
| `fix` | Memperbaiki bug / error | `fix(berita): sanitasi markdown xss di server action publish` |
| `refactor` | Merapikan struktur kode tanpa ubah perilaku | `refactor(masagi): pisah komponen kartu statistik rw` |
| `style` | Perbaikan styling, dark mode, responsif | `style(berita): perbaiki kontras badge kategori di dark mode` |
| `docs` | Pembaruan dokumentasi | `docs(codebase): lengkapi panduan git branching dan merge` |
| `chore` | Tugas rutin, konfigurasi, migrasi | `chore(core): tambah index unik pada mv_masagi_dashboard` |

---

## 6. Cara Menyatukan Branch (Merge & Pull Request)

### A. Menyatukan Sub-branch Anggota ke Branch Kelompok (Lokal)
Misal anggota A selesai mengerjakan `feat/mod-beranda-hero` dan ingin menyatukannya ke `feat/mod-beranda`:
```bash
# 1. Pindah ke branch tujuan (branch kelompok)
git checkout feat/mod-beranda

# 2. Pastikan branch kelompok paling baru
git pull origin feat/mod-beranda

# 3. Gabungkan (merge) sub-branch ke branch kelompok
git merge feat/mod-beranda-hero

# 4. Push hasil gabungan ke GitHub
git push origin feat/mod-beranda

# 5. (Opsional) Hapus sub-branch lokal yang sudah selesai
git branch -d feat/mod-beranda-hero
```

### B. Menyatukan Branch Kelompok ke `dev` (Via Pull Request di GitHub)
**Jangan merge langsung ke `dev` secara lokal dan push tanpa review.** Gunakan Pull Request:
1. Pastikan branch Anda sudah terbaru terhadap `origin/dev` (`git fetch origin && git merge origin/dev`) dan sudah di-push ke GitHub.
2. Buka repositori di GitHub -> klik tab **Pull Requests** -> klik **New pull request**.
3. Pilih:
   - **base**: `dev`
   - **compare**: `feat/mod-<modul>`
4. Isi judul PR (contoh: `[Kelompok 1] Setup Modul Beranda Public & Admin`) dan deskripsi singkat:
   - Ringkasan fitur yang dibuat/diubah.
   - Daftar rute yang sudah diuji.
   - Screenshot tampilan Light Mode & Dark Mode (jika ada perubahan UI).
5. Assign **Tech Lead** sebagai *Reviewer*.
6. Setelah disetujui Tech Lead, lakukan **Merge Pull Request** (disarankan *Squash and merge* atau *Create a merge commit* sesuai arahan Lead).

### C. Menyatukan `dev` ke `main` (Khusus Tech Lead)
```bash
git checkout main
git pull origin main
git merge --no-ff dev -m "chore(release): rilis integrasi modul ke main"
git push origin main
```

---

## 7. Cara Menangani Konflik Merge (Merge Conflict)

Konflik terjadi ketika dua branch mengubah baris yang sama pada file yang sama. Jangan panik — ikuti langkah ini:

1. Jalankan `git status` untuk melihat file mana saja yang berstatus `both modified`.
2. Buka file yang konflik di editor (VS Code / Cursor). Anda akan melihat blok seperti ini:
   ```js
   <<<<<<< HEAD
   // Kode dari branch Anda saat ini
   const title = 'Portal Resmi Kelurahan Sukaluyu';
   =======
   // Kode yang datang dari branch lain (mis. origin/dev)
   const title = 'Website Resmi Kelurahan Sukaluyu';
   >>>>>>> origin/dev
   ```
3. Pilih versi yang benar (atau gabungkan keduanya), lalu **hapus** seluruh penanda `<<<<<<<`, `=======`, dan `>>>>>>>`.
4. Simpan file, lalu tandai konflik selesai dan selesaikan merge:
   ```bash
   git add <file-yang-sudah-diperbaiki>
   git commit -m "chore(beranda): selesaikan konflik merge dengan dev"
   ```
5. Jika Anda ingin **membatalkan proses merge** dan kembali ke keadaan sebelum merge:
   ```bash
   git merge --abort
   ```

---

## 8. Perintah Git Penyelamat (Situasi Sehari-hari)

| Situasi | Perintah |
| :--- | :--- |
| Ingin pindah branch tapi kerjaan belum siap commit | `git stash push -m "wip editor"` -> pindah branch -> balik lagi -> `git stash pop` |
| Ingin membatalkan editan pada 1 file (belum `git add`) | `git restore path/ke/file.jsx` |
| File telanjur di-`git add`, ingin dikeluarkan dari staging | `git restore --staged path/ke/file.jsx` |
| Typo di pesan commit terakhir (belum di-push) | `git commit --amend -m "pesan baru yang benar"` |
| Membatalkan commit yang **sudah di-push** secara aman | `git revert <commit-hash>` lalu `git push` |
| Melihat riwayat commit beserta grafik branch | `git log --oneline --graph --all -n 15` |
| Menghapus branch lokal yang sudah tidak dipakai | `git branch -d nama-branch` |

> **LARANGAN KERAS**: Jangan pernah menjalankan `git push --force` (`-f`) atau `git reset --hard` pada branch bersama (`main`, `dev`, atau branch kelompok yang dipakai bersama) karena dapat menghapus riwayat kerja anggota lain.

---

## 9. Checklist Wajib Sebelum Merge PR ke `dev`

Sebelum meminta review Tech Lead, jalankan pemeriksaan berikut di terminal:

1. **Cek Batas Folder**:
   ```bash
   git diff --name-only origin/dev
   ```
   Pastikan hanya file di dalam `src/modules/<modul-anda>/` yang terdaftar.
2. **Cek Lint & Build Produksi**:
   ```bash
   npm run lint
   npm run build
   ```
   Keduanya wajib lulus tanpa error.
3. **Cek Zero `NEXT_PUBLIC_*`**:
   - PowerShell (Windows):
     ```powershell
     Get-ChildItem -Path src -Recurse -File | Select-String -Pattern "NEXT_PUBLIC_"
     ```
   - Git Bash / macOS / Linux:
     ```bash
     grep -rn "NEXT_PUBLIC_" src/
     ```
   Hasil wajib **kosong (0 kecocokan)**.
4. **Cek UI & Tema**: Semua halaman baru mendukung **Light Mode & Dark Mode** tanpa hardcode warna hex/rgb, memakai `lucide-react` untuk ikon UI dan `@/ui/SocialIcon` untuk media sosial.
5. **Cek Keamanan Admin**: Semua Server Action di `actions/admin/*` telah dibungkus `actionWrapper`, memanggil `requireModuleRole('<modul>')`, memvalidasi input dengan **Zod**, mencatat `writeAuditLog`, dan me-refresh Materialized View jika mengubah data metrik dashboard.
