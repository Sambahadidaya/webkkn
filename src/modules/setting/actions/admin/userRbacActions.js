'use server';

import { revalidatePath } from 'next/cache';
import { actionWrapper, AppActionError } from '@/core/actionWrapper';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { refreshDashboardMaterializedView } from '@/db/materializedViews';
import { requireSuperadmin } from '@/security/rbac';
import { writeAuditLog } from '@/security/auditLogger';
import { sanitizePlainText } from '@/security/sanitize';
import {
  createAdminUserSchema,
  toggleAdminActiveSchema,
  updateAdminRoleSchema,
} from '@/modules/setting/schema/settingSchema';

export async function listAdminUsersAction() {
  return actionWrapper(async () => {
    await requireSuperadmin();
    const supabase = getSupabaseAdminClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from('core_profiles')
      .select('id, full_name, email, role, is_active, mfa_enabled, last_login_at, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppActionError('Gagal memuat daftar akun admin.', 'DB_ERROR');
    }
    return data || [];
  });
}

export async function createAdminUserAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireSuperadmin();
    const input = createAdminUserSchema.parse(rawInput);

    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      throw new AppActionError('Service role Supabase belum terkonfigurasi.', 'CONFIG_ERROR');
    }

    const cleanName = sanitizePlainText(input.fullName);
    const { data: createdAuth, error: authErr } = await supabase.auth.admin.createUser({
      email: input.email.toLowerCase(),
      password: input.password,
      email_confirm: true,
      user_metadata: { full_name: cleanName },
    });

    if (authErr || !createdAuth?.user) {
      throw new AppActionError('Gagal membuat akun admin baru. Email mungkin sudah terdaftar.', 'CREATE_USER_ERROR');
    }

    const { data: profile, error: profileErr } = await supabase
      .from('core_profiles')
      .insert({
        id: createdAuth.user.id,
        full_name: cleanName,
        email: input.email.toLowerCase(),
        role: input.role,
        is_active: true,
        mfa_enabled: false,
      })
      .select('id, full_name, email, role, is_active, mfa_enabled, created_at')
      .single();

    if (profileErr) {
      await supabase.auth.admin.deleteUser(createdAuth.user.id);
      throw new AppActionError('Gagal menyimpan profil RBAC admin.', 'DB_ERROR');
    }

    await writeAuditLog({
      moduleId: 'setting',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'CREATE',
      targetTable: 'core_profiles',
      targetId: profile.id,
      afterJson: { email: profile.email, role: profile.role, is_active: true },
    });

    await refreshDashboardMaterializedView('setting');
    revalidatePath('/admin/setting');
    revalidatePath('/admin/setting/users');

    return profile;
  });
}

export async function updateAdminRoleAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireSuperadmin();
    const input = updateAdminRoleSchema.parse(rawInput);

    if (input.userId === ctx.profile.id && input.role !== 'superadmin') {
      throw new AppActionError('Anda tidak dapat menurunkan role Superadmin milik sendiri.', 'FORBIDDEN');
    }

    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      throw new AppActionError('Service role Supabase belum terkonfigurasi.', 'CONFIG_ERROR');
    }

    const { data: before } = await supabase
      .from('core_profiles')
      .select('id, email, role, is_active')
      .eq('id', input.userId)
      .maybeSingle();

    if (!before) {
      throw new AppActionError('Akun admin tidak ditemukan.', 'NOT_FOUND');
    }

    const { data: updated, error } = await supabase
      .from('core_profiles')
      .update({ role: input.role })
      .eq('id', input.userId)
      .select('id, full_name, email, role, is_active, mfa_enabled')
      .single();

    if (error) {
      throw new AppActionError('Gagal memperbarui role akun admin.', 'DB_ERROR');
    }

    await writeAuditLog({
      moduleId: 'setting',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'ROLE_UPDATE',
      targetTable: 'core_profiles',
      targetId: input.userId,
      beforeJson: { role: before.role },
      afterJson: { role: updated.role },
    });

    await refreshDashboardMaterializedView('setting');
    revalidatePath('/admin/setting');
    revalidatePath('/admin/setting/users');

    return updated;
  });
}

export async function toggleAdminActiveAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireSuperadmin();
    const input = toggleAdminActiveSchema.parse(rawInput);

    if (input.userId === ctx.profile.id && !input.isActive) {
      throw new AppActionError('Anda tidak dapat menonaktifkan akun sendiri.', 'FORBIDDEN');
    }

    const supabase = getSupabaseAdminClient();
    if (!supabase) {
      throw new AppActionError('Service role Supabase belum terkonfigurasi.', 'CONFIG_ERROR');
    }

    const { data: before } = await supabase
      .from('core_profiles')
      .select('id, email, is_active')
      .eq('id', input.userId)
      .maybeSingle();

    if (!before) {
      throw new AppActionError('Akun admin tidak ditemukan.', 'NOT_FOUND');
    }

    const { data: updated, error } = await supabase
      .from('core_profiles')
      .update({ is_active: input.isActive })
      .eq('id', input.userId)
      .select('id, full_name, email, role, is_active, mfa_enabled')
      .single();

    if (error) {
      throw new AppActionError('Gagal mengubah status aktif akun admin.', 'DB_ERROR');
    }

    await writeAuditLog({
      moduleId: 'setting',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'UPDATE',
      targetTable: 'core_profiles',
      targetId: input.userId,
      beforeJson: { is_active: before.is_active },
      afterJson: { is_active: updated.is_active },
    });

    await refreshDashboardMaterializedView('setting');
    revalidatePath('/admin/setting');
    revalidatePath('/admin/setting/users');

    return updated;
  });
}
