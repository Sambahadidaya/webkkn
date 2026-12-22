import { cn } from '@/lib/cn';
import { globalTheme } from '@/ui/theme';

export function Card({ children, className, elevated = false }) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-md',
        elevated ? globalTheme.surfaceElevated : globalTheme.surface,
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-b px-3 py-2.5 sm:px-4 sm:py-3',
        globalTheme.border,
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardBody({ children, className }) {
  return <div className={cn('p-3 sm:p-4', className)}>{children}</div>;
}
