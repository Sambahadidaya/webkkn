import { createSupabaseServerClient } from '@/db/supabaseServer';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';

/**
 * Mengambil daftar faktor TOTP aktif untuk user yang sedang login.
 */
export async function listUserMfaFactors() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { totp: [] };

  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error || !data) return { totp: [] };
  return { totp: data.totp || [] };
}

/**
 * Memperbarui timestamp `last_login_at` pada `core_profiles`.
 */
export async function touchLastLogin(userId) {
  if (!userId) return;
  const db = getSupabaseAdminClient();
  if (!db) return;
  await db
    .from('core_profiles')
    .update({ last_login_at: new Date().toISOString() })
    .eq('id', userId);
}
