import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { getServerEnv, isSupabaseConfigured } from '@/config/env';

/**
 * Membuat Supabase Server Client berbasis HTTP-only cookies (Next.js 16).
 * Hanya berjalan di Server Components & Server Actions.
 * Mengembalikan `null` jika env Supabase belum terkonfigurasi.
 */
export async function createSupabaseServerClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const env = getServerEnv();
  const cookieStore = await cookies();

  return createServerClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Aman diabaikan saat dipanggil dari Server Component read-only
        }
      },
    },
  });
}
