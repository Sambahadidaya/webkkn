'use server';

import { revalidatePath } from 'next/cache';
import { actionWrapper, AppActionError } from '@/core/actionWrapper';
import { createSupabaseServerClient } from '@/db/supabaseServer';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { refreshDashboardMaterializedView } from '@/db/materializedViews';
import { requireModuleRole } from '@/security/rbac';
import { writeAuditLog } from '@/security/auditLogger';
import { sanitizePlainText } from '@/security/sanitize';
import { generateQrDataUrl } from '@/services/qrService';
import { listUserMfaFactors } from '@/services/authService';
import {
  changePasswordSchema,
  disableTotpSchema,
  updateProfileNameSchema,
  verifyTotpSchema,
} from '@/modules/setting/schema/settingSchema';

/**
 * Mengambil profil & status faktor 2FA milik admin yang sedang login.
 */
export async function getMyProfileAction() {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('profile');
    const { totp } = await listUserMfaFactors();
    return {
      profile: ctx.profile,
      totpFactors: totp.map((f) => ({
        id: f.id,
        friendlyName: f.friendly_name || 'Authenticator App',
        status: f.status,
        createdAt: f.created_at,
      })),
    };
  });
}

/**
 * Memperbarui nama tampilan profil admin sendiri.
 */
export async function updateMyProfileNameAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('profile');
    const input = updateProfileNameSchema.parse(rawInput);
    const cleanName = sanitizePlainText(input.fullName);

    const db = getSupabaseAdminClient();
    if (!db) {
      throw new AppActionError('Konfigurasi server belum aktif.', 'CONFIG_ERROR');
    }

    const { error } = await db
      .from('core_profiles')
      .update({ full_name: cleanName })
      .eq('id', ctx.profile.id);

    if (error) {
      throw new AppActionError('Gagal memperbarui nama profil.', 'DB_ERROR');
    }

    await writeAuditLog({
      moduleId: 'profile',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'UPDATE',
      targetTable: 'core_profiles',
      targetId: ctx.profile.id,
      beforeJson: { full_name: ctx.profile.full_name },
      afterJson: { full_name: cleanName },
    });

    revalidatePath('/admin/profile');
    return { full_name: cleanName };
  });
}

/**
 * Ganti password WAJIB memverifikasi sandi lama via `signInWithPassword` terlebih dahulu.
 */
export async function changePasswordAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('profile');
    const input = changePasswordSchema.parse(rawInput);

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      throw new AppActionError('Layanan otentikasi server belum terkonfigurasi.', 'CONFIG_ERROR');
    }

    // Tahap Wajib: Verifikasi ulang kata sandi lama terhadap email sesi aktif
    const { error: verifyErr } = await supabase.auth.signInWithPassword({
      email: ctx.profile.email,
      password: input.currentPassword,
    });

    if (verifyErr) {
      await writeAuditLog({
        moduleId: 'profile',
        actorId: ctx.profile.id,
        actorEmail: ctx.profile.email,
        actorRole: ctx.profile.role,
        action: 'PASSWORD_CHANGE_FAILED',
        targetTable: 'auth.users',
        targetId: ctx.profile.id,
      });
      throw new AppActionError('Kata sandi lama tidak sesuai.', 'INVALID_PASSWORD');
    }

    const { error: updateErr } = await supabase.auth.updateUser({
      password: input.newPassword,
    });

    if (updateErr) {
      throw new AppActionError('Gagal memperbarui kata sandi.', 'AUTH_ERROR');
    }

    await writeAuditLog({
      moduleId: 'profile',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'PASSWORD_CHANGE',
      targetTable: 'auth.users',
      targetId: ctx.profile.id,
    });

    return { updated: true };
  });
}

/**
 * Memulai pendaftaran 2FA TOTP dan menghasilkan QR Code menggunakan package `qrcode`.
 */
export async function enrollTotpMfaAction() {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('profile');
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      throw new AppActionError('Layanan otentikasi server belum terkonfigurasi.', 'CONFIG_ERROR');
    }

    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: `Sukaluyu (${ctx.profile.email})`,
    });

    if (error || !data?.totp?.uri) {
      throw new AppActionError('Gagal memulai pendaftaran 2FA TOTP.', 'MFA_ENROLL_ERROR');
    }

    const qrDataUrl = await generateQrDataUrl(data.totp.uri, { width: 240 });

    return {
      factorId: data.id,
      secret: data.totp.secret,
      qrDataUrl,
    };
  });
}

/**
 * Memverifikasi kode 6 digit TOTP untuk mengaktifkan 2FA secara permanen.
 */
export async function verifyTotpEnrollmentAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('profile');
    const input = verifyTotpSchema.parse(rawInput);

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      throw new AppActionError('Layanan otentikasi server belum terkonfigurasi.', 'CONFIG_ERROR');
    }

    const { error } = await supabase.auth.mfa.challengeAndVerify({
      factorId: input.factorId,
      code: input.code,
    });

    if (error) {
      throw new AppActionError('Kode OTP 6 digit tidak valid.', 'INVALID_OTP');
    }

    const db = getSupabaseAdminClient();
    if (db) {
      await db.from('core_profiles').update({ mfa_enabled: true }).eq('id', ctx.profile.id);
    }

    await writeAuditLog({
      moduleId: 'profile',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'MFA_ENABLE',
      targetTable: 'core_profiles',
      targetId: ctx.profile.id,
    });

    await refreshDashboardMaterializedView('setting');
    revalidatePath('/admin/profile');
    revalidatePath('/admin/setting');

    return { enabled: true };
  });
}

/**
 * Menonaktifkan faktor 2FA TOTP yang terdaftar.
 */
export async function disableTotpMfaAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('profile');
    const input = disableTotpSchema.parse(rawInput);

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      throw new AppActionError('Layanan otentikasi server belum terkonfigurasi.', 'CONFIG_ERROR');
    }

    const { error } = await supabase.auth.mfa.unenroll({ factorId: input.factorId });
    if (error) {
      throw new AppActionError('Gagal menonaktifkan 2FA.', 'MFA_ERROR');
    }

    const { totp } = await listUserMfaFactors();
    const stillActive = totp.some((f) => f.status === 'verified');

    const db = getSupabaseAdminClient();
    if (db) {
      await db
        .from('core_profiles')
        .update({ mfa_enabled: stillActive })
        .eq('id', ctx.profile.id);
    }

    await writeAuditLog({
      moduleId: 'profile',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'MFA_DISABLE',
      targetTable: 'core_profiles',
      targetId: ctx.profile.id,
    });

    await refreshDashboardMaterializedView('setting');
    revalidatePath('/admin/profile');
    revalidatePath('/admin/setting');

    return { enabled: stillActive };
  });
}
