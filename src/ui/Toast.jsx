'use client';

import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '@/lib/cn';

const VARIANT_META = {
  success: { icon: CheckCircle2, colorClass: 'text-emerald-600 dark:text-emerald-400' },
  danger: { icon: AlertCircle, colorClass: 'text-danger' },
  info: { icon: Info, colorClass: 'text-accent' },
};

export function Toast({ open, message, variant = 'info', duration = 5000, onClose }) {
  useEffect(() => {
    if (!open || !duration) return undefined;
    const timer = setTimeout(() => {
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [open, duration, onClose]);

  if (!open || !message) return null;

  const meta = VARIANT_META[variant] || VARIANT_META.info;
  const Icon = meta.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm items-start gap-3 rounded-md border border-border-strong bg-elevated p-4 text-xs text-text-primary shadow-lg"
    >
      <span
        className={cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted',
          meta.colorClass
        )}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      <p className="flex-1 pt-0.5 leading-relaxed">{message}</p>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="rounded p-0.5 text-text-muted hover:bg-surface-muted hover:text-text-primary"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}
