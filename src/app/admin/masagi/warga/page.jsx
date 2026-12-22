import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { ManajemenWargaPage } from '@/modules/masagi/admin/ManajemenWargaPage';

export const dynamic = 'force-dynamic';

export default async function AdminMasagiWargaRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'masagi')) notFound();
  return <ManajemenWargaPage />;
}
