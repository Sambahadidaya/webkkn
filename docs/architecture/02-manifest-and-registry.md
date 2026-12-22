# 02 — Manifest & Registry Contract

## 1. Tujuan Arsitektur Manifest & Registry
Sistem `manifest.js` di setiap modul yang dikumpulkan oleh `src/core/registry.js` menyelesaikan tiga masalah utama dalam pengembangan paralel:
- **Navigasi Otomatis**: `PublicNavbar` dan `AdminSidebar` dirender otomatis berdasarkan modul yang `enabled: true` dan sesuai role user aktif.
- **Kill-Switch Aman**: Sebuah modul dapat dinonaktifkan sementara (`enabled: false`) tanpa merusak *build*, navigasi, atau halaman Beranda.
- **Zero Cross-Module Import**: Beranda dapat menampilkan cuplikan Berita terbaru dan KPI MASAGI tanpa pernah mengimpor file internal dari `src/modules/berita/` atau `src/modules/masagi/`.

---

## 2. Struktur Wajib `manifest.js`

Setiap modul di `src/modules/<id>/manifest.js` wajib membungkus objek manifest dengan `validateManifest()` dari `@/core/manifestContract` (divalidasi menggunakan Zod) serta memakai konstanta `ROLES` dari `@/config/roles`:

```js
import { validateManifest } from '@/core/manifestContract';
import { ROLES } from '@/config/roles';

export const beritaManifest = validateManifest({
  id: 'berita',                    // unik: 'beranda' | 'berita' | 'masagi' | 'setting'
  name: 'Berita',
  description: 'Portal Berita dan Pengumuman Resmi Kelurahan Sukaluyu',
  enabled: true,
  order: 2,                        // urutan tetap pada navbar & sidebar
  surfaces: {
    public: true,                  // false untuk modul setting
    admin: true,
  },
  requiredRoles: [ROLES.SUPERADMIN, ROLES.ADMIN_BERITA],
  publicNav: {
    label: 'Berita',
    href: '/berita',
    icon: 'Newspaper',             // nama ikon lucide-react
  },
  adminNav: [
    { label: 'Dashboard', href: '/admin/berita', icon: 'LayoutDashboard' },
    { label: 'Edit / Create', href: '/admin/berita/editor', icon: 'FileEdit' },
    { label: 'Audit Log', href: '/admin/berita/log', icon: 'History' },
  ],
  homeWidgets: ['LatestNewsWidget'],
});
```

---

## 3. API yang Disediakan `src/core/registry.js`

| Fungsi | Konsumen | Perilaku |
| :--- | :--- | :--- |
| `getEnabledModules()` | Internal Core | Mengembalikan seluruh manifest dengan `enabled: true`, diurutkan berdasarkan `order` |
| `getPublicNavItems()` | `PublicNavbar.jsx` | Mengembalikan item navigasi untuk modul aktif yang memiliki `surfaces.public === true` |
| `getAdminModulesForRole(role)` | `AdminSidebar.jsx` | Menyaring modul admin aktif sesuai `requiredRoles.includes(role)` |
| `getActiveHomeWidgets()` | `WidgetSlots.jsx` (Beranda) | Mengembalikan daftar `{ id, moduleId, name, Component }` untuk widget dari modul publik yang aktif |

---

## 4. Alur Integrasi Exported Public Widget ke Beranda

```text
berita/manifest.js (homeWidgets: ['LatestNewsWidget'])
masagi/manifest.js (homeWidgets: ['MasagiKpiWidget'])
        │
        ▼  didaftarkan oleh Tech Lead
src/core/registry.js  (HOME_WIDGET_COMPONENTS)
        │
        ▼  dipanggil oleh Kelompok 1
src/modules/beranda/public/components/WidgetSlots.jsx
        │  membungkus tiap widget dengan <Suspense> + band warna bergantian
        ▼
Halaman Beranda (/)
```

### Aturan Penulisan Widget
1. Widget harus berupa **Server Component mandiri** (mengambil datanya sendiri lewat action publik modulnya) dan disimpan di `src/modules/<modul>/public/widgets/<NamaWidget>.jsx`.
2. Widget tidak boleh bergantung pada props khusus dari Beranda.
3. Jika sebuah modul dimatikan (`enabled: false`), `getActiveHomeWidgets()` otomatis tidak menyertakan widgetnya (*graceful fallback*).
4. **Anti-Pattern (Dilarang)**: Jangan pernah menulis `import { LatestNewsWidget } from '@/modules/berita/...'` di dalam `src/modules/beranda/`.
