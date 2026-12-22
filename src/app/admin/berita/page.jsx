import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { BeritaDashboardPage } from '@/modules/berita/admin/BeritaDashboardPage';

export const dynamic = 'force-dynamic';

export default async function AdminBeritaDashboardRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'berita')) notFound();
  return <BeritaDashboardPage />;
}
