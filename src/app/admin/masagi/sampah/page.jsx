import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { ManajemenSampahPage } from '@/modules/masagi/admin/ManajemenSampahPage';

export const dynamic = 'force-dynamic';

export default async function AdminMasagiSampahRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'masagi')) notFound();
  return <ManajemenSampahPage />;
}
