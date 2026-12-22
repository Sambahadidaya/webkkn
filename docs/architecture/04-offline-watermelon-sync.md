# 04 — Offline-First Admin (WatermelonDB, PWA & Capacitor)

## 1. Batas Ruang Lingkup (Strict Separation)
- **Public Pages (`/`, `/berita`, `/masagi`)**: **ZERO WatermelonDB**. Murni Server Components / SSR agar bundle JS sekecil mungkin, cepat di HP warga dengan sinyal lemah, dan optimal untuk SEO.
- **Admin Pages (`/admin/*`)**: Menggunakan **WatermelonDB** pada PWA (`@serwist/next`) dan aplikasi Android internal (`@capacitor/android`) agar petugas lapangan (khususnya **Kelompok 2 — MASAGI**) tetap dapat membuka data rumah/RW dan mencatat pemilahan sampah meskipun berada di area tanpa sinyal.

---

## 2. Arsitektur Sinkronisasi Tanpa REST API

```text
[Admin UI / Petugas Lapangan]
        │  Baca & Tulis Lokal (Instan, jalan meski Offline)
        ▼
[WatermelonDB (LokiJSAdapter / IndexedDB)]
        │  Dipantau oleh useNetworkStatus.js (@capacitor/network / navigator.onLine)
        ▼  Saat kembali ONLINE -> src/watermelon/sync.js
[Next.js Server Actions: src/actions/syncActions.js]
   ├── pullSyncChanges(lastPulledAt)  -> Tarik delta perubahan dari Supabase
   └── pushSyncChanges(changes)       -> Validasi Zod + RBAC + tulis ke Supabase
                                      -> writeAuditLog('SYNC')
                                      -> refresh_dashboard_views('masagi')
```

### Langkah Kerja Detail
1. **App Shell Precache**: `src/app/sw.js` (Serwist) men-cache shell halaman `/admin/*` dan bundel JS/CSS agar rute admin tetap terbuka saat offline.
2. **Local Read/Write**: UI manajemen warga & input lapangan membaca/menulis ke WatermelonDB lokal.
3. **Network Watcher**: `src/hooks/useNetworkStatus.js` mendeteksi perubahan status *online/offline* dan menampilkan indikator *Pending Sync* pada `AdminTopbar`.
4. **Pull/Push Sync**: Ketika koneksi kembali tersedia, `src/watermelon/sync.js` menjalankan `synchronize()` melalui Server Actions (tetap mematuhi prinsip *Zero REST API* dan *Zero `NEXT_PUBLIC_*`*).
5. **Post-Sync Refresh**: Setelah `pushSyncChanges` sukses, server mencatat audit log (`SYNC`) dan memicu refresh `mv_masagi_dashboard`.

---

## 3. Batasan Kapasitas, Konflik & Privasi Data Perangkat

- **Data Window (60–90 Hari)**: Hanya tarik data operasional aktif 60–90 hari terakhir ke WatermelonDB agar tidak melampaui kuota penyimpanan WebView Android.
- **Resolusi Konflik**:
  - Profil rumah (`masagi_households`): *Server Last-Write-Wins* berdasarkan `updated_at`.
  - Log monitoring sampah: pola *append-only* dengan ID unik (`nanoid`) sehingga minim bentrok antar petugas.
- **Auto-Wipe saat Logout**: Ketika admin keluar atau sesi berakhir, `src/watermelon/resetLocalDb.js` **wajib** memanggil `database.unsafeResetDatabase()` agar tidak ada data warga yang tertinggal di perangkat bersama.
- **Larangan Impor di Public**: Jangan pernah mengimpor file dari `@/watermelon/*` di dalam folder `public/` modul mana pun.
