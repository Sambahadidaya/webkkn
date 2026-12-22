# 03 — PWA (Serwist) & Capacitor Android Build Runbook

Dokumen ini menjelaskan langkah build, pengujian offline, dan kompilasi aplikasi Android internal untuk petugas Kelurahan Sukaluyu.

---

## 1. Build & Verifikasi PWA (`@serwist/next`)

> **Catatan**: Service Worker (`sw.js`) hanya di-bundle penuh saat **production build** (`npm run build`), bukan saat `npm run dev`.

### Langkah Verifikasi Lokal
1. Pastikan `public/manifest.webmanifest` dan ikon PWA di `public/icons/` (`192x192` & `512x512`) tersedia.
2. Pastikan `src/app/sw.js` men-cache aset statis dan App Shell rute `/admin/*` (tanpa men-cache data sensitif publik/session cookie).
3. Jalankan build dan server produksi lokal:
   ```bash
   npm run build
   npm run start
   ```
4. Buka `http://localhost:3000` di Chrome -> tekan `F12` (**DevTools**) -> tab **Application**:
   - **Manifest**: Pastikan ikon dan nama aplikasi terdeteksi tanpa warning.
   - **Service Workers**: Pastikan `/sw.js` berstatus `activated and is running`.
   - **Uji Offline Admin**: Login ke `/admin/masagi`, centang kotak **Offline** di tab Network/Service Workers, lalu verifikasi halaman tetap dapat membaca/menulis ke WatermelonDB lokal.

---

## 2. Build Aplikasi Android Internal via Capacitor

Karena proyek mengandalkan **Next.js Server Actions** (bukan static HTML export), Capacitor Android dijalankan dengan mode **Remote Server URL** menuju domain produksi HTTPS, sementara ketahanan *offline* lapangan ditangani oleh **Serwist + WatermelonDB**.

### Prasyarat
- Android Studio terbaru + Android SDK & JDK 17 terpasang.
- Aplikasi Next.js sudah ter-deploy di domain HTTPS produksi yang valid.

### Langkah Build Android
1. Pastikan `capacitor.config.json` menunjuk `server.url` ke domain HTTPS produksi yang valid (jangan pakai `http://localhost` untuk APK rilis).
2. Sinkronkan proyek web & plugin native ke proyek Android:
   ```bash
   npx cap sync android
   npx cap open android
   ```
3. Di **Android Studio**, tunggu Gradle sync selesai -> pilih **Build -> Build Bundle(s) / APK(s) -> Build APK(s)** (atau **Generate Signed Bundle / APK** untuk rilis internal).
4. Distribusikan APK **khusus untuk petugas kelurahan** secara internal (tidak dipublikasikan ke Play Store publik).

### Checklist Pengujian Lapangan (QA Wajib)
- [ ] Login Admin berhasil (termasuk verifikasi 2FA TOTP jika aktif).
- [ ] Buka halaman Admin MASAGI -> tunggu sinkronisasi awal warga selesai.
- [ ] Aktifkan **Mode Pesawat (Offline)** -> input data pemilahan sampah baru -> pastikan data tersimpan lokal dan indikator *Pending Sync* bertambah.
- [ ] Matikan Mode Pesawat (**Online**) -> pastikan data otomatis tersinkron ke Supabase, indikator *Pending Sync* kembali ke `0`, dan `mv_masagi_dashboard` terbarui.
- [ ] Klik **Logout** -> pastikan cache WatermelonDB lokal terhapus otomatis (`resetLocalDb.js`).
