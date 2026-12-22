import { z } from 'zod';

/**
 * Validasi environment variables khusus SERVER.
 * Kebijakan wajib: seluruh env hanya dibaca di server dan tidak boleh diekspos ke klien.
 */
const serverEnvSchema = z.object({
  SUPABASE_URL: z.string().url().optional().default(''),
  SUPABASE_ANON_KEY: z.string().min(1).optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional().default(''),
  ADMIN_PORTAL_SLUG: z.string().min(6).optional().default('portal-kelurahan-sukaluyu'),
  AUDIT_IP_SALT: z.string().min(8).optional().default('sukaluyu-audit-salt-dev'),
  APP_URL: z.string().url().optional().default('http://localhost:3000'),
  NODE_ENV: z.enum(['development', 'test', 'production']).optional().default('development'),
});

let cachedEnv = null;

/**
 * Mengambil environment server yang sudah divalidasi Zod.
 * Tidak pernah boleh dipanggil di Client Component.
 */
export function getServerEnv() {
  if (typeof window !== 'undefined') {
    throw new Error('getServerEnv() hanya boleh dipanggil di sisi server.');
  }

  if (cachedEnv) return cachedEnv;

  const parsed = serverEnvSchema.safeParse({
    SUPABASE_URL: process.env.SUPABASE_URL || undefined,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || undefined,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || undefined,
    ADMIN_PORTAL_SLUG: process.env.ADMIN_PORTAL_SLUG || undefined,
    AUDIT_IP_SALT: process.env.AUDIT_IP_SALT || undefined,
    APP_URL: process.env.APP_URL || undefined,
    NODE_ENV: process.env.NODE_ENV || 'development',
  });

  if (!parsed.success) {
    cachedEnv = {
      SUPABASE_URL: process.env.SUPABASE_URL || '',
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || '',
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
      ADMIN_PORTAL_SLUG: process.env.ADMIN_PORTAL_SLUG || 'portal-kelurahan-sukaluyu',
      AUDIT_IP_SALT: process.env.AUDIT_IP_SALT || 'sukaluyu-audit-salt-dev',
      APP_URL: process.env.APP_URL || 'http://localhost:3000',
      NODE_ENV: process.env.NODE_ENV || 'development',
    };
    return cachedEnv;
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

/**
 * Mengecek apakah kredensial dasar Supabase sudah terkonfigurasi.
 */
export function isSupabaseConfigured() {
  const env = getServerEnv();
  return Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY);
}

/**
 * Mengecek apakah Service Role Key Supabase sudah terkonfigurasi.
 */
export function isSupabaseAdminConfigured() {
  const env = getServerEnv();
  return Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}
