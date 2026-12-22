import { cn } from '@/lib/cn';
import { globalTheme } from '@/ui/theme';

export function Badge({ children, variant = 'neutral', showDot = true, className }) {
  const dotClass = globalTheme.badge.dot[variant] || globalTheme.badge.dot.neutral;

  return (
    <span
      className={cn(
        globalTheme.badge.base,
        variant === 'danger' && globalTheme.badge.dangerText,
        className
      )}
    >
      {showDot ? <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dotClass)} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
