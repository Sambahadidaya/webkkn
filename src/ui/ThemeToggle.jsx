'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/cn';
import { globalTheme } from '@/ui/theme';

const emptySubscribe = () => () => {};

/**
 * Sliding Theme Switch kompak (standar webmoduler1: h-7 w-13).
 * Menggunakan useSyncExternalStore agar bebas hydration mismatch SSR vs client.
 */
export function ThemeToggle({ className }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted ? resolvedTheme === 'dark' : false;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        'relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full border border-border-strong bg-surface-muted p-0.5 transition-colors',
        globalTheme.ringFocus,
        className
      )}
    >
      <span className="sr-only">Ganti tema terang atau gelap</span>
      <span
        className={cn(
          'flex h-5.5 w-5.5 items-center justify-center rounded-full bg-surface text-text-primary shadow-xs transition-transform duration-200',
          isDark ? 'translate-x-6' : 'translate-x-0'
        )}
      >
        {isDark ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
      </span>
    </button>
  );
}
