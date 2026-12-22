'use server';

import { actionWrapper, AppActionError } from '@/core/actionWrapper';
import { getServerEnv } from '@/config/env';
import { ROLE_DEFAULT_HOME } from '@/config/roles';
import { createSupabaseServerClient } from '@/db/supabaseServer';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { loginSchema, mfaVerifySchema } from '@/schema/authSchema';
import { checkRateLimit } from '@/security/rateLimit';
import { getHashedRequestIp, writeAuditLog } from '@/security/auditLogger';
import { getActiveAdminContext } from '@/security/authGuard';
import { touchLastLogin } from '@/services/authService';

/**
 * Login admin melalui stealth portal `/portal/[slug]`.
 * Mendukung alur MFA TOTP (AAL2) apabila akun telah mengaktifkan 2FA.
 */
export async function loginAdminAction(rawInput) {
  return actionWrapper(async () => {
    const input = loginSchema.parse(rawInput);
    const env = getServerEnv();

    if (input.portalSlug !== env.ADMIN_PORTAL_SLUG) {
      throw new AppActionError('Portal tidak ditemukan.', 'NOT_FOUND');
    }

    const ipHash = await getHashedRequestIp();
    const rate = checkRateLimit(`login:${ipHash}:${input.email.toLowerCase()}`, {
      maxAttempts: 5,
      windowMs: 120_000,
    });
    if (!rate.allowed) {
      throw new AppActionError(
        `Terlalu banyak percobaan login. Coba lagi dalam ${rate.retryAfterSec} detik.`,
        'RATE_LIMITED'
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      throw new AppActionError('Layanan otentikasi server belum terkonfigurasi.', 'CONFIG_ERROR');
    }

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });

    if (authError || !authData?.user) {
      await writeAuditLog({
        moduleId: 'core',
        actorEmail: input.email,
        actorRole: 'anonymous',
        action: 'LOGIN_FAILED',
        targetTable: 'auth.users',
        afterJson: { reason: 'invalid_credentials' },
      });
      throw new AppActionError('Email atau kata sandi salah.', 'UNAUTHORIZED');
    }

    let profile = null;
    const adminDb = getSupabaseAdminClient();

    if (adminDb) {
      const { data: adminProfile, error: adminProfileErr } = await adminDb
        .from('core_profiles')
        .select('id, full_name, email, role, is_active, mfa_enabled')
        .eq('id', authData.user.id)
        .maybeSingle();

      if (adminProfileErr) {
        console.error('[LoginAdmin] Gagal baca core_profiles via service role:', adminProfileErr.message);
      } else {
        profile = adminProfile;
      }
    }

    // Fallback ke session user (diizinkan oleh RLS policy id = auth.uid())
    if (!profile) {
      const { data: selfProfile, error: selfProfileErr } = await supabase
        .from('core_profiles')
        .select('id, full_name, email, role, is_active, mfa_enabled')
        .eq('id', authData.user.id)
        .maybeSingle();

      if (selfProfileErr) {
        console.error('[LoginAdmin] Gagal baca core_profiles via session:', selfProfileErr.message);
      } else {
        profile = selfProfile;
      }
    }

    if (!profile || !profile.is_active) {
      await supabase.auth.signOut();
      await writeAuditLog({
        moduleId: 'core',
        actorId: authData.user.id,
        actorEmail: input.email,
        actorRole: profile?.role || 'inactive',
        action: 'LOGIN_BLOCKED',
        targetTable: 'core_profiles',
        targetId: authData.user.id,
      });
      throw new AppActionError('Akun tidak memiliki akses admin aktif.', 'FORBIDDEN');
    }

    // Periksa apakah perlu verifikasi 2FA (AAL2)
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const verifiedTotp = (factors?.totp || []).find((f) => f.status === 'verified');
      if (verifiedTotp) {
        return {
          requiresMfa: true,
          factorId: verifiedTotp.id,
          redirectTo: ROLE_DEFAULT_HOME[profile.role] || '/admin',
        };
      }
    }

    await touchLastLogin(profile.id);
    await writeAuditLog({
      moduleId: 'core',
      actorId: profile.id,
      actorEmail: profile.email,
      actorRole: profile.role,
      action: 'LOGIN',
      targetTable: 'core_profiles',
      targetId: profile.id,
    });

    return {
      requiresMfa: false,
      redirectTo: ROLE_DEFAULT_HOME[profile.role] || '/admin',
    };
  });
}

/**
 * Verifikasi kode OTP 6 digit TOTP untuk melengkapi sesi ke AAL2.
 */
export async function verifyMfaAction(rawInput) {
  return actionWrapper(async () => {
    const input = mfaVerifySchema.parse(rawInput);
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      throw new AppActionError('Layanan otentikasi server belum terkonfigurasi.', 'CONFIG_ERROR');
    }

    const { data: challenge, error: challengeErr } = await supabase.auth.mfa.challenge({
      factorId: input.factorId,
    });

    if (challengeErr || !challenge?.id) {
      throw new AppActionError('Gagal memulai verifikasi 2FA.', 'MFA_ERROR');
    }

    const { error: verifyErr } = await supabase.auth.mfa.verify({
      factorId: input.factorId,
      challengeId: challenge.id,
      code: input.code,
    });

    if (verifyErr) {
      throw new AppActionError('Kode OTP 2FA tidak valid atau sudah kedaluwarsa.', 'INVALID_OTP');
    }

    const ctx = await getActiveAdminContext();
    if (ctx?.profile) {
      await touchLastLogin(ctx.profile.id);
      await writeAuditLog({
        moduleId: 'core',
        actorId: ctx.profile.id,
        actorEmail: ctx.profile.email,
        actorRole: ctx.profile.role,
        action: 'LOGIN_MFA_VERIFIED',
        targetTable: 'core_profiles',
        targetId: ctx.profile.id,
      });
    }

    return {
      verified: true,
      redirectTo: ROLE_DEFAULT_HOME[ctx?.profile?.role] || '/admin',
    };
  });
}

/**
 * Logout admin di sisi server.
 * Catatan: Client component pemanggil WAJIB juga menjalankan `resetLocalDb()`
 * untuk menghapus seluruh data WatermelonDB lokal di perangkat.
 */
export async function logoutAdminAction() {
  return actionWrapper(async () => {
    const ctx = await getActiveAdminContext();
    const supabase = await createSupabaseServerClient();

    if (ctx?.profile) {
      await writeAuditLog({
        moduleId: 'core',
        actorId: ctx.profile.id,
        actorEmail: ctx.profile.email,
        actorRole: ctx.profile.role,
        action: 'LOGOUT',
        targetTable: 'core_profiles',
        targetId: ctx.profile.id,
      });
    }

    if (supabase) {
      await supabase.auth.signOut();
    }

    return { loggedOut: true };
  });
}
