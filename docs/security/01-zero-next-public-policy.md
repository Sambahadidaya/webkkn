# 01 — Kebijakan Zero `NEXT_PUBLIC_*`

## 1. Aturan Mutlak
Repositori ini menerapkan kebijakan **ZERO `NEXT_PUBLIC_*`**. Tidak satu pun variabel lingkungan di `.env.local`, `.env.example`, kode `src/`, maupun konfigurasi hosting (Vercel/server) boleh menggunakan awalan `NEXT_PUBLIC_`.

---

## 2. Mengapa Kebijakan Ini Diterapkan?
- Next.js menyisipkan seluruh variabel `NEXT_PUBLIC_*` secara *plaintext* ke dalam *bundle* JavaScript yang dapat dibaca siapa saja di Chrome DevTools.
- Dengan memindahkan 100% akses database, auth, dan storage ke **Server Components** dan **Server Actions** (`'use server'`), URL Supabase, `anon key`, `service_role key`, dan struktur kueri tabel tidak pernah terekspos ke browser.

---

## 3. Pola Implementasi yang Benar vs Salah

### Salah (Dilarang)
```js
// ❌ JANGAN pernah lakukan ini di komponen client!
'use client';
import { createClient } from '@supabase/supabase-js';
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);
```

### Benar (Wajib)
```js
// ✅ Ambil data di Server Action / Server Component lewat src/db/supabaseServer.js
'use server';
import { createSupabaseServerClient } from '@/db/supabaseServer';

export async function getPublicItems() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase.from('berita_articles').select('id, title, slug');
  return data || [];
}
```

- **Validasi Env Server**: Seluruh variabel lingkungan server (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PORTAL_SLUG`, dll.) divalidasi terpusat di `src/config/env.js` menggunakan Zod.
- **Data Konfigurasi Non-Rahasia ke Client**: Jika komponen `'use client'` butuh teks statis (misalnya nama kelurahan atau batas MB file), kirimkan melalui **props** dari Server Component induknya.

---

## 4. Audit Rutin Sebelum Pull Request

Jalankan perintah berikut — **hasil wajib 0 kecocokan**:

- **Windows PowerShell**:
  ```powershell
  Get-ChildItem -Path src -Recurse -File | Select-String -Pattern "NEXT_PUBLIC_"
  ```
- **Git Bash / macOS / Linux**:
  ```bash
  grep -rn "NEXT_PUBLIC_" src/
  ```
