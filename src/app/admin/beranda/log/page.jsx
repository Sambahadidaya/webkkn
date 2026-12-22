import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { BerandaLogPage } from '@/modules/beranda/admin/BerandaLogPage';

export const dynamic = 'force-dynamic';

export default async function AdminBerandaLogRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'beranda')) notFound();
  return <BerandaLogPage />;
}
