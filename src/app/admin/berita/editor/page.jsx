import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { BeritaEditorPage } from '@/modules/berita/admin/BeritaEditorPage';

export const dynamic = 'force-dynamic';

export default async function AdminBeritaEditorRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'berita')) notFound();
  return <BeritaEditorPage />;
}
