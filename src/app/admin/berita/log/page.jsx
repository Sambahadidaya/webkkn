import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { BeritaLogPage } from '@/modules/berita/admin/BeritaLogPage';

export const dynamic = 'force-dynamic';

export default async function AdminBeritaLogRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'berita')) notFound();
  return <BeritaLogPage />;
}
