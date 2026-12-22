'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  Home,
  Menu,
  Newspaper,
  Recycle,
  X,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { globalTheme } from '@/ui/theme';
import { ThemeToggle } from '@/ui/ThemeToggle';

const ICON_MAP = {
  Home,
  Newspaper,
  Recycle,
};

/**
 * Navbar publik dinamis (standar webmoduler1):
 * - Auto-hide saat scroll turun (>64px), muncul saat scroll naik atau berhenti 240ms
 * - Animasi underline kiri-ke-kanan pada desktop
 * - Mobile drawer slide dari kanan ke kiri (w-80, touch-friendly min-h-[44px])
 * KEBIJAKAN KEAMANAN: Dilarang keras menambahkan tautan/tombol login di komponen ini.
 */
export function PublicNavbar({ navItems = [], siteName = 'Kelurahan Sukaluyu' }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);
  const stopTimer = useRef(null);

  // Auto-hide on scroll
  useEffect(() => {
    function onScroll() {
      if (mobileOpen) return;
      const y = window.scrollY;
      const delta = y - lastScrollY.current;
      lastScrollY.current = y;

      if (stopTimer.current) clearTimeout(stopTimer.current);

      if (y <= 64 || delta < -4) {
        setHidden(false);
      } else if (y > 64 && delta > 8) {
        setHidden(true);
      }

      stopTimer.current = setTimeout(() => {
        setHidden(false);
      }, 240);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (stopTimer.current) clearTimeout(stopTimer.current);
    };
  }, [mobileOpen]);

  // Lock body scroll & Esc saat mobile drawer terbuka
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKey(e) {
      if (e.key === 'Escape') setMobileOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 border-b border-border-subtle bg-topbar-bg/92 backdrop-blur-md transition-transform duration-300 ease-out',
          hidden && !mobileOpen ? '-translate-y-full' : 'translate-y-0'
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand Kiri */}
          <Link href="/" className="flex items-center gap-3 text-text-primary">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-accent text-accent-contrast">
              <Building2 className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-extrabold tracking-tight">{siteName}</span>
              <span className="block text-[11px] font-medium text-text-muted">Kota Bandung</span>
            </span>
          </Link>

          {/* Navigasi Tengah (Desktop lg+) dengan underline animasi kiri-ke-kanan */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigasi utama">
            {navItems.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'relative py-2 text-xs font-semibold transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-highlight after:transition-transform after:duration-200',
                    isActive
                      ? 'text-text-primary after:scale-x-100'
                      : 'text-text-muted hover:text-text-primary after:scale-x-0 hover:after:scale-x-100'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Aksi Kanan */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/masagi"
              className="hidden h-9 items-center gap-1.5 rounded-md bg-highlight px-3.5 text-xs font-bold text-highlight-contrast transition-opacity hover:opacity-90 sm:inline-flex"
            >
              <span>Data MASAGI</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <ThemeToggle />

            <button
              type="button"
              className={cn(
                'inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-strong bg-surface text-text-primary transition-colors hover:bg-surface-muted lg:hidden',
                globalTheme.ringFocus
              )}
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Slide dari Kanan ke Kiri (w-80 max-w-[86vw]) */}
      <div
        className={cn(
          'fixed inset-0 z-50 lg:hidden transition-opacity duration-200',
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          onClick={() => setMobileOpen(false)}
        />
        <aside
          aria-label="Navigasi mobile"
          className={cn(
            'fixed inset-y-0 right-0 z-50 flex w-80 max-w-[86vw] flex-col border-l border-border-subtle bg-surface shadow-2xl transition-transform duration-200 ease-out',
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          )}
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-border-subtle px-4">
            <span className="text-sm font-extrabold tracking-tight text-text-primary">
              {siteName}
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-strong text-text-primary hover:bg-surface-muted"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4">
            {navItems.map((item) => {
              const Icon = ICON_MAP[item.icon] || Home;
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex min-h-[44px] items-center gap-3 border-l-2 px-3.5 py-2.5 text-sm font-semibold transition-colors',
                    isActive
                      ? 'border-highlight bg-surface-muted text-text-primary'
                      : 'border-transparent text-text-secondary hover:bg-surface-muted hover:text-text-primary'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-border-subtle p-4">
            <Link
              href="/masagi"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-highlight px-4 text-sm font-bold text-highlight-contrast transition-opacity hover:opacity-90"
            >
              <span>Pantau MASAGI</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Mode Tampilan</span>
              <ThemeToggle />
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
