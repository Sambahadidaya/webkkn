import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { SettingDashboardPage } from '@/modules/setting/admin/SettingDashboardPage';

export const dynamic = 'force-dynamic';

export default async function AdminSettingDashboardRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'setting')) notFound();
  return <SettingDashboardPage />;
}
