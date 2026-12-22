import { cn } from '@/lib/cn';
import { globalTheme } from '@/ui/theme';

export function Input({ label, id, error, hint, rightElement, className, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <label htmlFor={id} className="text-xs font-medium text-text-secondary">
          {label}
        </label>
      ) : null}
      <div className="relative">
        <input
          id={id}
          className={cn(
            globalTheme.input,
            error && 'border-danger focus:border-danger',
            rightElement && 'pr-10',
            className
          )}
          {...props}
        />
        {rightElement ? (
          <div className="absolute inset-y-0 right-1.5 flex items-center">{rightElement}</div>
        ) : null}
      </div>
      {error ? (
        <p className="text-[11px] font-medium text-danger">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Textarea({ label, id, error, hint, className, rows = 4, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <label htmlFor={id} className="text-xs font-medium text-text-secondary">
          {label}
        </label>
      ) : null}
      <textarea
        id={id}
        rows={rows}
        className={cn(
          globalTheme.textarea,
          error && 'border-danger focus:border-danger',
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-[11px] font-medium text-danger">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Select({ label, id, error, hint, className, children, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <label htmlFor={id} className="text-xs font-medium text-text-secondary">
          {label}
        </label>
      ) : null}
      <select
        id={id}
        className={cn(
          globalTheme.input,
          error && 'border-danger focus:border-danger',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p className="text-[11px] font-medium text-danger">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
