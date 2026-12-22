import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { GlobalAuditLogPage } from '@/modules/setting/admin/GlobalAuditLogPage';

export const dynamic = 'force-dynamic';

export default async function AdminSettingAuditLogRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'setting')) notFound();
  return <GlobalAuditLogPage />;
}
