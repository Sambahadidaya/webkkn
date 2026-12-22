import { validateManifest } from '@/core/manifestContract';
import { ROLES } from '@/config/roles';

export const berandaManifest = validateManifest({
  id: 'beranda',
  name: 'Beranda',
  description: 'Halaman Utama Kelurahan Sukaluyu, Hero Slider, Profil, dan Agregator Widget',
  enabled: true,
  order: 1,
  surfaces: {
    public: true,
    admin: true,
  },
  requiredRoles: [ROLES.SUPERADMIN, ROLES.ADMIN_BERANDA],
  publicNav: {
    label: 'Beranda',
    href: '/',
    icon: 'Home',
  },
  adminNav: [
    { label: 'Dashboard', href: '/admin/beranda', icon: 'LayoutDashboard' },
    { label: 'Edit / Create', href: '/admin/beranda/editor', icon: 'FileEdit' },
    { label: 'Audit Log', href: '/admin/beranda/log', icon: 'History' },
  ],
  homeWidgets: [],
});
