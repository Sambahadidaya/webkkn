import { createSupabaseServerClient } from '@/db/supabaseServer';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';

/**
 * Mengambil user aktif, profil RBAC dari `core_profiles`, dan status MFA AAL2.
 * Mengembalikan `null` jika belum login atau akun tidak aktif.
 */
export async function getActiveAdminContext() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return null;

  let profile = null;
  const adminDb = getSupabaseAdminClient();

  if (adminDb) {
    const { data: adminProfile, error: adminErr } = await adminDb
      .from('core_profiles')
      .select('id, full_name, email, role, is_active, mfa_enabled, avatar_url, last_login_at, created_at')
      .eq('id', user.id)
      .maybeSingle();

    if (adminErr) {
      console.error('[AuthGuard] Gagal baca core_profiles via service role:', adminErr.message);
    } else {
      profile = adminProfile;
    }
  }

  if (!profile) {
    const { data: selfProfile, error: selfErr } = await supabase
      .from('core_profiles')
      .select('id, full_name, email, role, is_active, mfa_enabled, avatar_url, last_login_at, created_at')
      .eq('id', user.id)
      .maybeSingle();

    if (selfErr) {
      console.error('[AuthGuard] Gagal baca core_profiles via session:', selfErr.message);
    } else {
      profile = selfProfile;
    }
  }

  if (!profile || !profile.is_active) {
    return null;
  }

  // Periksa tingkat otentikasi MFA (AAL1 vs AAL2)
  let currentLevel = 'aal1';
  let nextLevel = 'aal1';
  try {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal) {
      currentLevel = aal.currentLevel || 'aal1';
      nextLevel = aal.nextLevel || 'aal1';
    }
  } catch {
    // Fallback aman jika MFA API belum aktif
  }

  const requiresMfaChallenge = nextLevel === 'aal2' && currentLevel !== 'aal2';

  return {
    user,
    profile,
    currentLevel,
    nextLevel,
    requiresMfaChallenge,
  };
}
