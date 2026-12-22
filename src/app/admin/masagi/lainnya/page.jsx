import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { ManajemenLainnyaPage } from '@/modules/masagi/admin/ManajemenLainnyaPage';

export const dynamic = 'force-dynamic';

export default async function AdminMasagiLainnyaRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'masagi')) notFound();
  return <ManajemenLainnyaPage />;
}
