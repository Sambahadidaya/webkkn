import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { MasagiLogPage } from '@/modules/masagi/admin/MasagiLogPage';

export const dynamic = 'force-dynamic';

export default async function AdminMasagiLogRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'masagi')) notFound();
  return <MasagiLogPage />;
}
