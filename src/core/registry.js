import { berandaManifest } from '@/modules/beranda/manifest';
import { beritaManifest } from '@/modules/berita/manifest';
import { masagiManifest } from '@/modules/masagi/manifest';
import { settingManifest } from '@/modules/setting/manifest';
import { LatestNewsWidget } from '@/modules/berita/public/widgets/LatestNewsWidget';
import { MasagiKpiWidget } from '@/modules/masagi/public/widgets/MasagiKpiWidget';

const ALL_MANIFESTS = [
  berandaManifest,
  beritaManifest,
  masagiManifest,
  settingManifest,
].sort((a, b) => a.order - b.order);

const HOME_WIDGET_COMPONENTS = {
  LatestNewsWidget,
  MasagiKpiWidget,
};

/**
 * Mengembalikan seluruh modul yang berstatus `enabled: true`.
 */
export function getEnabledModules() {
  return ALL_MANIFESTS.filter((mod) => mod.enabled);
}

/**
 * Mengembalikan daftar navigasi untuk PublicNavbar berdasarkan modul aktif
 * yang memiliki `surfaces.public === true`.
 */
export function getPublicNavItems() {
  return getEnabledModules()
    .filter((mod) => mod.surfaces.public && mod.publicNav)
    .map((mod) => ({
      moduleId: mod.id,
      ...mod.publicNav,
    }));
}

/**
 * Mengembalikan daftar modul admin untuk AdminSidebar berdasarkan role user aktif.
 * @param {string} role
 */
export function getAdminModulesForRole(role) {
  if (!role) return [];
  return getEnabledModules().filter(
    (mod) => mod.surfaces.admin && mod.requiredRoles.includes(role)
  );
}

/**
 * Mengembalikan daftar Exported Public Widgets untuk Beranda.
 * Jika salah satu modul (Berita atau MASAGI) di-set `enabled: false`,
 * widgetnya otomatis tidak muncul tanpa menimbulkan error (graceful fallback).
 */
export function getActiveHomeWidgets() {
  const widgets = [];
  for (const mod of getEnabledModules()) {
    if (!mod.surfaces.public) continue;
    for (const widgetName of mod.homeWidgets || []) {
      const Component = HOME_WIDGET_COMPONENTS[widgetName];
      if (Component) {
        widgets.push({
          id: `${mod.id}:${widgetName}`,
          moduleId: mod.id,
          name: widgetName,
          Component,
        });
      }
    }
  }
  return widgets;
}
