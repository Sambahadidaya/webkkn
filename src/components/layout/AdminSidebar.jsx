'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  ChevronDown,
  ChevronRight,
  FileEdit,
  FolderKanban,
  History,
  LayoutDashboard,
  Newspaper,
  Recycle,
  Settings,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/cn';

const ICON_MAP = {
  LayoutDashboard,
  FileEdit,
  History,
  Users,
  ShieldCheck,
  Settings,
  Newspaper,
  Recycle,
  Trash2,
  FolderKanban,
  UserCog,
};

const MODULE_ICON_MAP = {
  beranda: LayoutDashboard,
  berita: Newspaper,
  masagi: Recycle,
  setting: Settings,
};

const GROUPS_STORAGE_KEY = 'sukaluyu_admin_nav_groups';
const GROUPS_EVENT = 'sukaluyu:nav-groups-change';

function subscribeGroups(callback) {
  window.addEventListener(GROUPS_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(GROUPS_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

function getGroupsRawSnapshot() {
  try {
    return window.localStorage.getItem(GROUPS_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

/**
 * Menghitung rute aktif dengan Longest-Prefix Match agar hanya 1 tautan menyala.
 */
function findActiveHref(pathname, modules) {
  const allHrefs = ['/admin/profile'];
  for (const mod of modules) {
    for (const item of mod.adminNav || []) {
      allHrefs.push(item.href);
    }
  }

  let best = '';
  for (const href of allHrefs) {
    const exact = pathname === href;
    const prefix = href !== '/' && pathname.startsWith(`${href}/`);
    if ((exact || prefix) && href.length > best.length) {
      best = href;
    }
  }
  return best;
}

export function AdminSidebar({
  modules = [],
  isOpen = true,
  mobileOpen = false,
  onCloseMobile,
}) {
  const pathname = usePathname();
  const activeHref = useMemo(() => findActiveHref(pathname, modules), [pathname, modules]);

  const groupsRaw = useSyncExternalStore(subscribeGroups, getGroupsRawSnapshot, () => '');

  const openGroups = useMemo(() => {
    const base = {};
    for (const mod of modules) {
      base[mod.id] = true;
    }
    if (!groupsRaw) return base;
    try {
      const parsed = JSON.parse(groupsRaw);
      if (parsed && typeof parsed === 'object') {
        return { ...base, ...parsed };
      }
    } catch {
      // Abaikan JSON tidak valid
    }
    return base;
  }, [modules, groupsRaw]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseMobile?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  function toggleGroup(id) {
    const next = { ...openGroups, [id]: openGroups[id] === false };
    try {
      window.localStorage.setItem(GROUPS_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(GROUPS_EVENT));
    } catch {
      // Abaikan error storage
    }
  }

  function renderNavContent({ collapsed = false, isMobile = false }) {
    return (
      <div className="flex h-full flex-col bg-sidebar-bg text-sidebar-text">
        {/* Header Brand — tinggi h-14 sejajar persis dengan AdminTopbar */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-sidebar-border px-3">
          <Link
            href="/admin"
            onClick={isMobile ? onCloseMobile : undefined}
            className={cn(
              'flex min-w-0 items-center gap-2.5',
              collapsed && 'mx-auto justify-center'
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-sidebar-border bg-accent text-accent-contrast">
              <Building2 className="h-4 w-4" />
            </span>
            {!collapsed ? (
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-xs font-semibold text-sidebar-text">
                  Panel Sukaluyu
                </span>
                <span className="block truncate text-[10px] text-sidebar-muted">
                  Kelurahan Kota Bandung
                </span>
              </span>
            ) : null}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup navigasi"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-sidebar-muted hover:bg-sidebar-surface hover:text-sidebar-text"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {/* Daftar Menu Scroll Terisolasi */}
        <nav
          className="flex-1 space-y-1.5 overflow-y-auto overscroll-contain px-2 py-3"
          aria-label="Menu Admin"
        >
          {modules.map((mod) => {
            const ModIcon = MODULE_ICON_MAP[mod.id] || LayoutDashboard;
            const groupOpen = openGroups[mod.id] !== false;
            const hasActiveChild = (mod.adminNav || []).some((it) => it.href === activeHref);

            if (collapsed) {
              return (
                <div key={mod.id} className="group relative">
                  <button
                    type="button"
                    aria-label={mod.name}
                    className={cn(
                      'flex h-9 w-full items-center justify-center rounded-md transition-colors',
                      hasActiveChild
                        ? 'border-l-2 border-accent bg-sidebar-surface text-sidebar-text'
                        : 'text-sidebar-muted hover:bg-sidebar-surface hover:text-sidebar-text'
                    )}
                  >
                    <ModIcon className="h-4 w-4" />
                  </button>

                  {/* Flyout Panel saat hover/focus di mode Icon-Rail */}
                  <div className="pointer-events-none invisible absolute top-0 left-full z-50 ml-1.5 w-52 rounded-md border border-border-strong bg-elevated p-1.5 opacity-0 shadow-md transition-opacity group-focus-within:pointer-events-auto group-focus-within:visible group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:visible group-hover:opacity-100">
                    <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                      {mod.name}
                    </p>
                    <div className="mt-0.5 space-y-0.5">
                      {(mod.adminNav || []).map((item) => {
                        const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                        const isActive = activeHref === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                              'flex items-center gap-2 rounded px-2 py-1.5 text-xs transition-colors',
                              isActive
                                ? 'border-l-2 border-accent bg-surface-muted font-semibold text-text-primary'
                                : 'text-text-secondary hover:bg-surface-muted hover:text-text-primary'
                            )}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={mod.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleGroup(mod.id)}
                  aria-expanded={groupOpen}
                  className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted transition-colors hover:bg-sidebar-surface hover:text-sidebar-text"
                >
                  <span className="flex items-center gap-2 truncate">
                    <ModIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{mod.name}</span>
                  </span>
                  {groupOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  )}
                </button>

                {groupOpen ? (
                  <div className="ml-4 space-y-0.5 border-l border-sidebar-border pl-2">
                    {(mod.adminNav || []).map((item) => {
                      const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                      const isActive = activeHref === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={isMobile ? onCloseMobile : undefined}
                          className={cn(
                            'flex items-center gap-2 rounded px-2.5 py-1.5 text-xs transition-colors',
                            isActive
                              ? 'border-l-2 border-accent bg-sidebar-surface font-semibold text-sidebar-text'
                              : 'text-sidebar-muted hover:bg-sidebar-surface hover:text-sidebar-text'
                          )}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}

          {/* Menu Akun & Keamanan tersedia untuk SEMUA role admin aktif */}
          <div className="mt-3 border-t border-sidebar-border pt-3">
            {!collapsed ? (
              <p className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-sidebar-muted">
                Akun Saya
              </p>
            ) : null}
            <Link
              href="/admin/profile"
              onClick={isMobile ? onCloseMobile : undefined}
              title={collapsed ? 'Profil, Sandi & 2FA' : undefined}
              className={cn(
                'flex items-center rounded-md text-xs transition-colors',
                collapsed ? 'h-9 justify-center' : 'gap-2 px-2.5 py-1.5',
                activeHref === '/admin/profile'
                  ? 'border-l-2 border-accent bg-sidebar-surface font-semibold text-sidebar-text'
                  : 'text-sidebar-muted hover:bg-sidebar-surface hover:text-sidebar-text'
              )}
            >
              <UserCog className="h-3.5 w-3.5 shrink-0" />
              {!collapsed ? <span className="truncate">Profil, Sandi &amp; 2FA</span> : null}
            </Link>
          </div>
        </nav>

        {/* Footer Sidebar */}
        <div className="shrink-0 border-t border-sidebar-border px-3 py-2.5">
          {collapsed ? (
            <p className="text-center font-mono text-[10px] text-sidebar-muted">v1</p>
          ) : (
            <div className="flex items-center justify-between text-[11px] text-sidebar-muted">
              <span>Sukaluyu Admin</span>
              <span className="font-mono">v1.0.0</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Sidebar Desktop Kolapsibel (w-60 <-> lg:w-16) */}
      <aside
        className={cn(
          'hidden h-dvh shrink-0 border-r border-sidebar-border transition-[width] duration-200 lg:block',
          isOpen ? 'w-60' : 'lg:w-16'
        )}
      >
        {renderNavContent({ collapsed: !isOpen, isMobile: false })}
      </aside>

      {/* Drawer Mobile (<1024px) Slide dari Kiri */}
      <div
        className={cn(
          'fixed inset-0 z-40 lg:hidden transition-opacity duration-200',
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          className="fixed inset-0 z-30 bg-text-primary/35 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        />
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-40 w-64 max-w-[85vw] border-r border-sidebar-border shadow-xl transition-transform duration-200 ease-out',
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {renderNavContent({ collapsed: false, isMobile: true })}
        </aside>
      </div>
    </>
  );
}
