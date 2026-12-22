import { AppActionError } from '@/core/actionWrapper';
import { ROLES, roleCanAccessModule } from '@/config/roles';
import { getActiveAdminContext } from '@/security/authGuard';

/**
 * Defense-in-depth RBAC guard untuk seluruh Server Actions di `actions/admin/*`.
 * Memastikan:
 * 1. Sesi Supabase sah & akun aktif di `core_profiles`
 * 2. Jika 2FA aktif, sesi sudah lulus AAL2
 * 3. Role memiliki izin pada `moduleId`
 *
 * @param {'beranda'|'berita'|'masagi'|'setting'|'profile'} moduleId
 */
export async function requireModuleRole(moduleId) {
  const ctx = await getActiveAdminContext();

  if (!ctx) {
    throw new AppActionError('Sesi tidak valid atau akun tidak aktif.', 'UNAUTHORIZED');
  }

  if (ctx.requiresMfaChallenge) {
    throw new AppActionError('Verifikasi 2FA (AAL2) diperlukan sebelum melanjutkan.', 'MFA_REQUIRED');
  }

  if (!roleCanAccessModule(ctx.profile.role, moduleId)) {
    throw new AppActionError('Anda tidak memiliki izin untuk mengakses modul ini.', 'FORBIDDEN');
  }

  return ctx;
}

/**
 * Shortcut khusus aksi yang hanya boleh dijalankan Superadmin.
 */
export async function requireSuperadmin() {
  const ctx = await requireModuleRole('setting');
  if (ctx.profile.role !== ROLES.SUPERADMIN) {
    throw new AppActionError('Hanya Superadmin yang diizinkan melakukan aksi ini.', 'FORBIDDEN');
  }
  return ctx;
}

export function hasModuleAccess(role, moduleId) {
  return roleCanAccessModule(role, moduleId);
}
