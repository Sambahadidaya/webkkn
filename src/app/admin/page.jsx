import { redirect } from 'next/navigation';
import { ROLE_DEFAULT_HOME } from '@/config/roles';
import { getActiveAdminContext } from '@/security/authGuard';

export default async function AdminIndexPage() {
  const ctx = await getActiveAdminContext();
  if (!ctx) {
    redirect('/');
  }
  redirect(ROLE_DEFAULT_HOME[ctx.profile.role] || '/admin/profile');
}
