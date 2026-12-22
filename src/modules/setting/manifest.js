import { validateManifest } from '@/core/manifestContract';
import { ROLES } from '@/config/roles';

export const settingManifest = validateManifest({
  id: 'setting',
  name: 'Setting',
  description: 'Manajemen Akun Admin, RBAC, Global Audit Log, dan Profil Keamanan',
  enabled: true,
  order: 4,
  surfaces: {
    public: false,
    admin: true,
  },
  requiredRoles: [ROLES.SUPERADMIN],
  publicNav: null,
  adminNav: [
    { label: 'Dashboard', href: '/admin/setting', icon: 'LayoutDashboard' },
    { label: 'Akun & RBAC', href: '/admin/setting/users', icon: 'Users' },
    { label: 'Global Audit Log', href: '/admin/setting/audit-log', icon: 'History' },
  ],
  homeWidgets: [],
});
