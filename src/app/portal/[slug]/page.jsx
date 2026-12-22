import { notFound, redirect } from 'next/navigation';
import { getServerEnv } from '@/config/env';
import { ROLE_DEFAULT_HOME } from '@/config/roles';
import { getActiveAdminContext } from '@/security/authGuard';
import { PortalLoginForm } from '@/components/auth/PortalLoginForm';

export const metadata = {
  title: 'Akses Internal',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function StealthPortalPage({ params }) {
  const { slug } = await params;
  const env = getServerEnv();

  // Stealth 404: jika slug tidak cocok persis dengan ADMIN_PORTAL_SLUG, tampilkan 404 biasa
  if (!slug || slug !== env.ADMIN_PORTAL_SLUG) {
    notFound();
  }

  // Jika sudah login penuh (termasuk lulus AAL2 bila MFA aktif), arahkan ke dashboard role
  const ctx = await getActiveAdminContext();
  if (ctx && !ctx.requiresMfaChallenge) {
    redirect(ROLE_DEFAULT_HOME[ctx.profile.role] || '/admin');
  }

  return <PortalLoginForm portalSlug={slug} />;
}
