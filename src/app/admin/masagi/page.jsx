import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { MasagiDashboardPage } from '@/modules/masagi/admin/MasagiDashboardPage';

export const dynamic = 'force-dynamic';

export default async function AdminMasagiDashboardRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'masagi')) notFound();
  return <MasagiDashboardPage />;
}
