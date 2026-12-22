'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  UserCog,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { APP_CONFIG } from '@/config/appConfig';
import { ROLE_LABELS } from '@/config/roles';
import { globalTheme } from '@/ui/theme';
import { ThemeToggle } from '@/ui/ThemeToggle';
import { Badge } from '@/ui/Badge';
import { useAdminOfflineContext } from '@/components/providers/AdminOfflineProvider';
import { logoutAdminAction } from '@/actions/authActions';

function getInitials(name, email) {
  const source = (name || email || 'AD').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AdminTopbar({
  profile,
  isSidebarOpen = true,
  onToggleDesktop,
  onOpenMobile,
  showSyncControls = false,
}) {
  const router = useRouter();
  const { isOnline, isSyncing, triggerSync } = useAdminOfflineContext();
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      // WAJIB: Auto-wipe database lokal WatermelonDB saat admin logout
      const { resetLocalDb } = await import('@/watermelon/resetLocalDb');
      await resetLocalDb();
    } catch {
      // Tetap lanjut logout server meski browser tidak mendukung IndexedDB
    }
    await logoutAdminAction();
    router.replace('/');
    router.refresh();
  }

  const displayName = profile?.full_name || profile?.email || 'Administrator';
  const roleLabel = ROLE_LABELS[profile?.role] || profile?.role || 'Admin';
  const initials = getInitials(profile?.full_name, profile?.email);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle bg-topbar-bg px-3 sm:px-4 lg:px-6">
      {/* Sisi Kiri: Toggle Sidebar & Nama Instansi */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Buka navigasi admin"
          className={cn(
            'inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-strong bg-surface text-text-primary transition-colors hover:bg-surface-muted lg:hidden',
            globalTheme.ringFocus
          )}
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleDesktop}
          aria-label={isSidebarOpen ? 'Ciutkan sidebar' : 'Lebarkan sidebar'}
          className={cn(
            'hidden h-8 w-8 items-center justify-center rounded-md border border-border-strong bg-surface text-text-primary transition-colors hover:bg-surface-muted lg:inline-flex',
            globalTheme.ringFocus
          )}
        >
          {isSidebarOpen ? (
            <PanelLeftClose className="h-4 w-4" />
          ) : (
            <PanelLeftOpen className="h-4 w-4" />
          )}
        </button>

        <span className="hidden text-xs font-semibold text-text-primary md:block">
          {APP_CONFIG.siteName}
        </span>
      </div>

      {/* Sisi Kanan: Sync Indicator, Theme Switch, Profile Pill Dropdown */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <Badge variant={isOnline ? 'success' : 'warning'} showDot={false}>
          {isOnline ? <Wifi className="h-3 w-3 text-emerald-500" /> : <WifiOff className="h-3 w-3 text-amber-500" />}
          <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
        </Badge>

        {showSyncControls ? (
          <button
            type="button"
            onClick={() => triggerSync()}
            disabled={!isOnline || isSyncing}
            title="Sinkronkan data lokal"
            className={cn(
              'inline-flex h-7 items-center gap-1.5 rounded-md border border-border-strong bg-surface px-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-muted disabled:opacity-50',
              globalTheme.ringFocus
            )}
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isSyncing && 'animate-spin')} />
            <span className="hidden md:inline">{isSyncing ? 'Sync...' : 'Sync'}</span>
          </button>
        ) : null}

        <ThemeToggle />

        {/* Profile Pill & Dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className={cn(
              'inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface py-1 pr-2.5 pl-1 transition-colors hover:bg-surface-muted',
              globalTheme.ringFocus
            )}
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-contrast">
              {initials}
            </span>
            <span className="max-w-[90px] truncate text-xs font-medium text-text-primary sm:max-w-[140px]">
              {displayName}
            </span>
            <Badge variant="primary" className="hidden lg:inline-flex">
              {roleLabel}
            </Badge>
            <ChevronDown className="h-3.5 w-3.5 text-text-muted" />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              className="absolute right-0 z-50 mt-1.5 w-60 rounded-md border border-border-strong bg-elevated p-1.5 shadow-lg"
            >
              <div className="border-b border-border-subtle px-2.5 py-2">
                <p className="truncate text-xs font-semibold text-text-primary">{displayName}</p>
                <p className="truncate text-[11px] text-text-muted">
                  {profile?.email || roleLabel}
                </p>
              </div>
              <div className="mt-1 space-y-0.5">
                <Link
                  href="/admin/profile"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded px-2.5 py-1.5 text-xs text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary"
                >
                  <UserCog className="h-3.5 w-3.5" />
                  <span>Profil, Sandi &amp; 2FA</span>
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left text-xs font-medium text-danger transition-colors hover:bg-surface-muted disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{loggingOut ? 'Mengeluarkan sesi...' : 'Keluar'}</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
