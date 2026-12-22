# 02 — Stealth Admin Login & Konfigurasi `src/proxy.js`

## 1. Prinsip Stealth 404
Tujuan *Stealth Admin* adalah menghilangkan jejak keberadaan panel admin dari pengunjung publik, bot pemindai otomatis, dan mesin pencari, sambil tetap menjadikan otentikasi Supabase + RBAC + 2FA sebagai pertahanan utama (*Defense in Depth*).

> **Catatan Next.js 16**: Proyek ini menggunakan **`src/proxy.js`** (bukan `middleware.js`). Jangan pernah membuat file `middleware.js`.

---

## 2. Mekanisme Kerja `src/proxy.js` & Portal Login

```text
Request ke /admin/*
   ├── Tidak punya sesi valid / bukan admin aktif?
   │      └── NextResponse.rewrite('/not-found')  -> Status 404 (TANPA redirect 302!)
   └── Sesi valid + role admin aktif?
          └── Lanjut ke route /admin/* + Header X-Robots-Tag: noindex, nofollow

Request ke /portal/[slug]
   ├── slug !== process.env.ADMIN_PORTAL_SLUG?
   │      └── notFound() -> Status 404 biasa
   └── slug === process.env.ADMIN_PORTAL_SLUG?
          └── Tampilkan halaman login admin + Header anti-indeks
```

---

## 3. Aturan Wajib Implementasi

1. **Rute Login Rahasia**: Halaman login berada di `src/app/portal/[slug]/page.jsx`. Jika parameter `slug` tidak sama persis dengan `process.env.ADMIN_PORTAL_SLUG`, halaman wajib langsung memanggil `notFound()`.
2. **Blokir `/admin/*` Tanpa Redirect**: `src/proxy.js` menolak akses tak sah dengan `NextResponse.rewrite(new URL('/not-found', request.url))` sehingga penyerang tidak tahu apakah rute `/admin` eksis (bukan `302 Redirect` ke login dan bukan `403 Forbidden`).
3. **Pengecekan Ganda di Route & Server Action**: Selain `src/proxy.js`, setiap route di `src/app/admin/**/page.jsx` tetap mengecek `getActiveAdminContext()` + `hasModuleAccess(ctx.profile.role, '<modul>')`, dan setiap Server Action admin mengecek `requireModuleRole('<modul>')`.
4. **Header Anti-Indeks & Keamanan**:
   - `X-Robots-Tag: noindex, nofollow` pada seluruh respons `/admin/*` dan `/portal/*`.
   - `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
5. **Larangan Mutlak di Halaman Publik (Kelompok 1, 2, 3)**:
   - Jangan pernah menambahkan tombol, tautan, ikon tersembunyi, atau komentar HTML bertuliskan *"Login Admin"*, *"Admin Panel"*, atau *"Login Kelurahan"* di halaman publik mana pun (`/`, `/berita`, `/masagi`, navbar, maupun footer).
   - Jangan pernah menuliskan path `/portal/*` atau `/admin/*` di `robots.txt` atau `sitemap.xml`.

---

## 4. Lapisan Tambahan Produksi & Rotasi Darurat
- **Rekomendasi Produksi**: Pasang **Cloudflare Access (Zero Trust)** di depan path `/portal/*` agar hanya email resmi petugas Kelurahan Sukaluyu yang dapat mengakses formulir login.
- **Jika URL Portal Bocor**: Segera ubah `ADMIN_PORTAL_SLUG` di environment hosting lalu redeploy. URL lama otomatis mengembalikan `404 Not Found` (lihat `docs/runbooks/04-incident-and-rollback.md`).
