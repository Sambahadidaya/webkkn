# 03 — RBAC, Supabase RLS & Kebijakan Audit Log

## 1. Matriks Peran RBAC (`src/config/roles.js`)

| Role | Beranda Admin (Kel. 1) | MASAGI Admin (Kel. 2) | Berita Admin (Kel. 3) | Setting (Users & Global Log) | Profile (Password & 2FA) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `superadmin` | Penuh | Penuh | Penuh | Penuh | Penuh |
| `admin_beranda` | Penuh | Tidak | Tidak | Tidak | Penuh |
| `admin_masagi` | Tidak | Penuh | Tidak | Tidak | Penuh |
| `admin_berita` | Tidak | Tidak | Penuh | Tidak | Penuh |

---

## 2. Pertahanan Ganda (Server Actions + Database RLS)

### A. Layer Aplikasi (Server Actions & Route Wrappers)
Setiap fungsi di `src/modules/<modul>/actions/admin/*` **wajib** memanggil `requireModuleRole('<modul>')` di baris paling atas sebelum membaca atau menulis data:

```js
'use server';
import { actionWrapper } from '@/core/actionWrapper';
import { requireModuleRole } from '@/security/rbac';
import { writeAuditLog } from '@/security/auditLogger';

export async function contohMutasiAdmin(rawInput) {
  return actionWrapper(async () => {
    // 1. Cek RBAC (lempar FORBIDDEN otomatis jika role tidak cocok)
    const ctx = await requireModuleRole('berita');
    // 2. Validasi Zod -> 3. Mutasi DB -> 4. Audit Log -> 5. Refresh MV
    await writeAuditLog({
      moduleId: 'berita',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'CREATE',
      targetTable: 'berita_articles',
      targetId: 'brt_xxx',
      afterJson: { title: '...' },
    });
  });
}
```

### B. Layer Database (Supabase Row Level Security)
- Seluruh tabel di Supabase **wajib** mengaktifkan `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`.
- Policy untuk role `anon` hanya mengizinkan `SELECT` pada data publik yang aman (`is_active = true`, `status = 'published'`).
- **Privasi Warga MASAGI (Kelompok 2)**: Query publik `getMasagiPublic.js` **dilarang keras** mengembalikan data sensitif pribadi warga (nama lengkap, NIK, jumlah KK/jiwa, alamat detail, atau nama petugas lapangan). Hanya tampilkan agregasi statistik per RW/RT atau status yang telah di-masking.

---

## 3. Kebijakan Global Audit Log (`core_audit_logs`)

- **Aksi yang Wajib Dicatat**: `CREATE`, `UPDATE`, `DELETE`, `LOGIN`, `PASSWORD_CHANGE`, `MFA_ENABLE`, `ROLE_UPDATE`, `SYNC`.
- **Kolom Standar**: `id`, `module_id`, `actor_id`, `actor_email`, `actor_role`, `action`, `target_table`, `target_id`, `before_json`, `after_json`, `ip_hash`, `created_at`.
- **Sifat Append-Only (Anti-Tamper)**: Policy RLS pada `core_audit_logs` melarang `UPDATE` dan `DELETE` bagi seluruh peran — termasuk `superadmin` — demi integritas forensik.
- **Visibilitas Log**:
  - Setiap modul admin memiliki halaman `/admin/<modul>/log` yang memfilter `eq('module_id', '<modul>')`.
  - `superadmin` dapat melihat seluruh log lintas modul di `/admin/setting/audit-log`.
