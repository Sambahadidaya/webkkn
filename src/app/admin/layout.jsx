import { notFound } from 'next/navigation';
import { getActiveAdminContext } from '@/security/authGuard';
import { getAdminModulesForRole } from '@/core/registry';
import { AdminShellClient } from '@/components/layout/AdminShellClient';

export const metadata = {
  title: 'Panel Admin',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }) {
  const ctx = await getActiveAdminContext();

  // Defense in depth: jika proxy terlewati atau sesi kedaluwarsa, tetap tampilkan 404 stealth
  if (!ctx || ctx.requiresMfaChallenge) {
    notFound();
  }

  const modules = getAdminModulesForRole(ctx.profile.role);

  return (
    <AdminShellClient profile={ctx.profile} modules={modules}>
      {children}
    </AdminShellClient>
  );
}
