import { cn } from '@/lib/cn';
import { globalTheme } from '@/ui/theme';

/**
 * Tabel standar seluruh halaman Admin & monitoring (gaya Monochrome Enterprise).
 * WAJIB: Di perangkat mobile tetap dipertahankan sebagai `<table>`
 * dengan horizontal scroll (`overflow-x-auto overscroll-x-contain`).
 *
 * @param {object} props
 * @param {Array<{ key: string, label: string, align?: 'left'|'right'|'center', className?: string, cellClassName?: string, render?: (row: any) => any }>} props.columns
 * @param {Array<any>} props.rows
 * @param {string} [props.emptyMessage]
 * @param {string} [props.rowKey]
 * @param {any} [props.footer]
 */
export function DataTable({
  columns = [],
  rows = [],
  emptyMessage = 'Belum ada data.',
  rowKey = 'id',
  footer,
  className,
}) {
  if (rows.length === 0) {
    return (
      <div
        className={cn(
          'rounded-md border border-dashed border-border-strong bg-surface-muted px-4 py-7 text-center text-xs text-text-muted',
          className
        )}
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'w-full overflow-x-auto overscroll-x-contain rounded-md border border-border-subtle bg-surface',
        className
      )}
    >
      <table className="min-w-max w-full border-collapse text-left text-xs tabular-nums">
        <thead className="border-b border-border-subtle bg-surface-muted text-text-secondary">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  'whitespace-nowrap px-3 py-2 font-semibold',
                  col.align === 'right' && 'text-right',
                  col.align === 'center' && 'text-center',
                  col.className
                )}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={cn('divide-y bg-surface', globalTheme.divider)}>
          {rows.map((row, idx) => (
            <tr
              key={row?.[rowKey] ?? idx}
              className="transition-colors hover:bg-surface-muted/70"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    'whitespace-nowrap px-3 py-2 align-middle text-text-primary',
                    col.align === 'right' && 'text-right font-mono',
                    col.align === 'center' && 'text-center',
                    col.cellClassName
                  )}
                >
                  {col.render ? col.render(row) : (row?.[col.key] ?? '-')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer ? (
          <tfoot className="border-t-2 border-border-strong bg-surface-muted font-semibold text-text-primary">
            {footer}
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}
