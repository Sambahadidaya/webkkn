import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { UsersRbacPage } from '@/modules/setting/admin/UsersRbacPage';

export const dynamic = 'force-dynamic';

export default async function AdminSettingUsersRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'setting')) notFound();
  return <UsersRbacPage />;
}
