/**
 * Definisi peran RBAC dan matriks akses modul.
 */
export const ROLES = {
  SUPERADMIN: 'superadmin',
  ADMIN_BERANDA: 'admin_beranda',
  ADMIN_BERITA: 'admin_berita',
  ADMIN_MASAGI: 'admin_masagi',
};

export const ALL_ADMIN_ROLES = [
  ROLES.SUPERADMIN,
  ROLES.ADMIN_BERANDA,
  ROLES.ADMIN_BERITA,
  ROLES.ADMIN_MASAGI,
];

export const ROLE_LABELS = {
  [ROLES.SUPERADMIN]: 'Superadmin',
  [ROLES.ADMIN_BERANDA]: 'Admin Beranda',
  [ROLES.ADMIN_BERITA]: 'Admin Berita',
  [ROLES.ADMIN_MASAGI]: 'Admin MASAGI',
};

/**
 * Matriks akses modul per role.
 * Semua admin aktif selalu dapat mengakses modul 'profile' (ganti password & 2FA).
 */
export const ROLE_MODULE_MATRIX = {
  [ROLES.SUPERADMIN]: ['beranda', 'berita', 'masagi', 'setting', 'profile'],
  [ROLES.ADMIN_BERANDA]: ['beranda', 'profile'],
  [ROLES.ADMIN_BERITA]: ['berita', 'profile'],
  [ROLES.ADMIN_MASAGI]: ['masagi', 'profile'],
};

/**
 * Rute default admin setelah login sesuai role.
 */
export const ROLE_DEFAULT_HOME = {
  [ROLES.SUPERADMIN]: '/admin/setting',
  [ROLES.ADMIN_BERANDA]: '/admin/beranda',
  [ROLES.ADMIN_BERITA]: '/admin/berita',
  [ROLES.ADMIN_MASAGI]: '/admin/masagi',
};

/**
 * Mengecek apakah role memiliki izin ke moduleId tertentu.
 * @param {string} role
 * @param {string} moduleId
 * @returns {boolean}
 */
export function roleCanAccessModule(role, moduleId) {
  if (!role || !moduleId) return false;
  const allowed = ROLE_MODULE_MATRIX[role] || [];
  return allowed.includes(moduleId);
}
