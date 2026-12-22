import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { BerandaEditorPage } from '@/modules/beranda/admin/BerandaEditorPage';

export const dynamic = 'force-dynamic';

export default async function AdminBerandaEditorRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'beranda')) notFound();
  return <BerandaEditorPage />;
}
