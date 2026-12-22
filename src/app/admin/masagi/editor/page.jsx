import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { hasModuleAccess } from '@/security/rbac';
import { MasagiEditorPage } from '@/modules/masagi/admin/MasagiEditorPage';

export const dynamic = 'force-dynamic';

export default async function AdminMasagiEditorRoute() {
  const ctx = await getActiveAdminContext();
  if (!ctx || !hasModuleAccess(ctx.profile.role, 'masagi')) notFound();
  return <MasagiEditorPage />;
}
