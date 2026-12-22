import { validateManifest } from '@/core/manifestContract';
import { ROLES } from '@/config/roles';

export const beritaManifest = validateManifest({
  id: 'berita',
  name: 'Berita',
  description: 'Portal Berita dan Pengumuman Resmi Kelurahan Sukaluyu',
  enabled: true,
  order: 2,
  surfaces: {
    public: true,
    admin: true,
  },
  requiredRoles: [ROLES.SUPERADMIN, ROLES.ADMIN_BERITA],
  publicNav: {
    label: 'Berita',
    href: '/berita',
    icon: 'Newspaper',
  },
  adminNav: [
    { label: 'Dashboard', href: '/admin/berita', icon: 'LayoutDashboard' },
    { label: 'Edit / Create', href: '/admin/berita/editor', icon: 'FileEdit' },
    { label: 'Audit Log', href: '/admin/berita/log', icon: 'History' },
  ],
  homeWidgets: ['LatestNewsWidget'],
});
