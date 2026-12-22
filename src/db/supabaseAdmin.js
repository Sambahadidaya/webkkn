import { createClient } from '@supabase/supabase-js';
import { getServerEnv, isSupabaseAdminConfigured } from '@/config/env';

let adminClient = null;

/**
 * Membuat Supabase Admin Client (Service Role) khusus operasi server-side
 * terotorisasi (manajemen akun admin, penulisan audit log, upload storage).
 * Jangan pernah diekspos ke Client Component.
 */
export function getSupabaseAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('getSupabaseAdminClient() hanya boleh dijalankan di sisi server.');
  }

  if (!isSupabaseAdminConfigured()) {
    return null;
  }

  if (adminClient) return adminClient;

  const env = getServerEnv();
  adminClient = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return adminClient;
}
