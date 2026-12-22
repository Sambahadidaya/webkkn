# 04 — Upload Pipeline, Sanitasi XSS, Ganti Password & 2FA

## 1. Pipeline Upload Gambar Aman (`src/security/uploadGuard.js` & `src/services/storageService.js`)

Seluruh unggahan gambar (Hero Slider Beranda, Cover Berita, Peta & Galeri MASAGI) **wajib** melalui `uploadModuleImage(...)` di `@/services/storageService` yang menjalankan 5 tahap keamanan berurutan di server:

1. **Cek Ukuran File**: Menolak file di atas batas aman (maks 5 MB untuk gambar, 10 MB untuk dokumen).
2. **Verifikasi Magic Bytes (`file-type`)**: Membaca header biner asli file via `fileTypeFromBuffer`. Sistem **tidak pernah** memercayai ekstensi nama file (`.jpg`/`.png`) atau header `Content-Type` dari browser.
3. **Re-Encode & Strip EXIF (`sharp`)**: Mengonversi gambar menjadi **WebP** terkompresi (dengan batas `maxWidth` mis. `1920` untuk hero, `1600` untuk cover berita). Langkah ini otomatis menghapus metadata EXIF/lokasi GPS dan menetralkan payload *polyglot*.
4. **Rename Acak (`nanoid`)**: Mengganti nama file secara acak sebelum diunggah ke bucket Supabase Storage masing-masing modul (`beranda/`, `berita/`, `masagi/`).
5. **Rollback & Pembersihan Aset Lama (`deleteModuleAsset`)**:
   - Jika insert/update database gagal setelah upload sukses, Server Action **wajib** menghapus file yang baru terunggah agar tidak menjadi *orphan file*.
   - Saat konten dihapus atau gambar diganti, hapus pula file lama di Storage menggunakan `deleteModuleAsset(moduleId, storagePath)`.

---

## 2. Sanitasi Konten & Anti-XSS (`src/security/sanitize.js`)

- **Teks Biasa (`sanitizePlainText`)**: Gunakan untuk judul, subjudul, excerpt, alamat, label, dan input teks pendek sebelum masuk database.
- **Konten Markdown Berita (`sanitizeContent`)**: Gunakan `xss` di sisi server sebelum menyimpan `content_md` dan `content_html_sanitized` ke tabel `berita_articles`.
- **Render Aman di Frontend (`BeritaDetailPage.jsx`)**:
  ```jsx
  <ReactMarkdown skipHtml>
    {article.content_html_sanitized || article.content_md || ''}
  </ReactMarkdown>
  ```
  Properti `skipHtml` mencegah eksekusi tag HTML mentah berbahaya di browser pembaca.

---

## 3. Halaman Profile Admin: Ganti Password & 2FA TOTP

### A. Ganti Password Wajib Verifikasi Sandi Lama
Server Action `changePasswordAction` di `src/modules/setting/actions/admin/profileActions.js`:
1. Memverifikasi ulang sandi lama dengan `signInWithPassword` terhadap email sesi aktif.
2. Jika sandi lama salah, tolak permintaan dan catat percobaan gagal di `core_audit_logs`.
3. Jika valid, perbarui sandi baru yang lolos validasi Zod lalu catat `PASSWORD_CHANGE` di audit log.

### B. Aktivasi 2FA (TOTP)
1. Admin membuka `/admin/profile` dan memilih **Aktifkan 2FA**.
2. Server memanggil `supabase.auth.mfa.enroll({ factorType: 'totp' })` lalu merender QR Code lewat `src/services/qrService.js` (`qrcode`).
3. Admin memindai QR Code dengan Google Authenticator / Authy lalu memasukkan kode 6 digit untuk verifikasi (`mfa.challengeAndVerify`).
4. Setelah aktif, seluruh sesi login berikutnya wajib menyelesaikan verifikasi AAL2 sebelum dapat mengakses `/admin/*`.
