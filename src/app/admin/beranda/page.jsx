import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { BerandaDashboardPage } from '@/modules/beranda/admin/BerandaDashboardPage';

export const dynamic = 'force-dynamic';

export default async function AdminBerandaDashboardRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'beranda')) notFound();
  return <BerandaDashboardPage />;
}
