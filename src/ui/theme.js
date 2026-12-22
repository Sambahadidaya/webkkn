export const PWA_THEME_COLOR = '#0f766e';

/**
 * Lapis 1 — Global Theme Tokens (Zero Color Hardcode).
 * Disinkronkan 100% dengan @theme inline di src/app/globals.css (standar webmoduler1).
 */
export const globalTheme = {
  page: 'bg-canvas text-text-primary',
  surface: 'bg-surface text-text-primary border border-border-subtle',
  surfaceMuted: 'bg-surface-muted text-text-primary border border-border-subtle',
  surfaceElevated: 'bg-elevated text-text-primary border border-border-strong',
  textPrimary: 'text-text-primary',
  textSecondary: 'text-text-secondary',
  textMuted: 'text-text-muted',
  border: 'border-border-subtle',
  borderStrong: 'border-border-strong',
  divider: 'divide-border-subtle',
  ringFocus:
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',

  button: {
    primary:
      'bg-accent text-accent-contrast hover:bg-accent-hover border border-accent',
    secondary:
      'bg-surface text-text-primary hover:bg-surface-muted border border-border-strong',
    ghost:
      'bg-transparent text-text-secondary hover:bg-surface-muted hover:text-text-primary border border-transparent',
    danger:
      'bg-surface text-danger hover:bg-surface-muted border border-border-strong',
    highlight:
      'bg-highlight text-highlight-contrast hover:opacity-90 border border-highlight font-semibold',
  },

  badge: {
    base: 'inline-flex items-center gap-1.5 rounded border border-border-subtle bg-surface px-2 py-0.5 text-[11px] font-medium tracking-tight text-text-secondary whitespace-nowrap',
    dangerText: 'text-danger border-danger/30',
    dot: {
      neutral: 'bg-text-muted',
      primary: 'bg-accent',
      success: 'bg-emerald-500',
      warning: 'bg-amber-500',
      info: 'bg-sky-500',
      danger: 'bg-danger',
    },
  },

  input:
    'h-9 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-60',

  textarea:
    'w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-60',

  overlay: 'bg-[var(--overlay)]',
};
