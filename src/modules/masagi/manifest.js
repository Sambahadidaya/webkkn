import { validateManifest } from '@/core/manifestContract';
import { ROLES } from '@/config/roles';

export const masagiManifest = validateManifest({
  id: 'masagi',
  name: 'MASAGI',
  description: 'Monitoring Pengelolaan Sampah Multi-RW, Sarpras, dan Mitra Jelantah',
  enabled: true,
  order: 3,
  surfaces: {
    public: true,
    admin: true,
  },
  requiredRoles: [ROLES.SUPERADMIN, ROLES.ADMIN_MASAGI],
  publicNav: {
    label: 'MASAGI',
    href: '/masagi',
    icon: 'Recycle',
  },
  adminNav: [
    { label: 'Dashboard', href: '/admin/masagi', icon: 'LayoutDashboard' },
    { label: 'Data Sampah', href: '/admin/masagi/sampah', icon: 'Trash2' },
    { label: 'Data Warga', href: '/admin/masagi/warga', icon: 'Users' },
    { label: 'Manajemen Lainnya', href: '/admin/masagi/lainnya', icon: 'FolderKanban' },
    { label: 'Edit / Create', href: '/admin/masagi/editor', icon: 'FileEdit' },
    { label: 'Audit Log', href: '/admin/masagi/log', icon: 'History' },
  ],
  homeWidgets: ['MasagiKpiWidget'],
});
