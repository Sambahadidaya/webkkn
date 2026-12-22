import { CheckCircle2, Wrench } from 'lucide-react';
import { Badge } from '@/ui/Badge';
import { Card, CardBody, CardHeader } from '@/ui/Card';
import { cn } from '@/lib/cn';
import { masagiTheme } from '@/modules/masagi/theme/theme';

export function SarprasStatusGrid({ rwList = [], sarpras = [] }) {
  const byRw = new Map();
  for (const item of sarpras) {
    const list = byRw.get(item.rw_id) || [];
    list.push(item);
    byRw.set(item.rw_id, list);
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rwList.map((rw) => {
        const items = byRw.get(rw.id) || [];
        const layakCount = items.filter((i) => i.condition_status === 'layak').length;
        return (
          <Card key={rw.id}>
            <CardHeader className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text)]">{rw.rw_name}</h3>
              {rw.is_piloting ? (
                <span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-semibold', masagiTheme.pilotingBadge)}>
                  RW Piloting
                </span>
              ) : null}
            </CardHeader>
            <CardBody className="space-y-2.5 text-xs">
              {items.length === 0 ? (
                <p className="text-[var(--muted)]">Belum ada data sarpras tercatat untuk {rw.rw_name}.</p>
              ) : (
                <>
                  <div className="flex items-center justify-between text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                      Layak: {layakCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Wrench className="h-3.5 w-3.5 text-[var(--warning)]" />
                      Total: {items.length}
                    </span>
                  </div>
                  <ul className="space-y-1.5 pt-1">
                    {items.slice(0, 4).map((s) => (
                      <li key={s.id} className="flex items-center justify-between gap-2">
                        <span className="truncate text-[var(--text)]">
                          {s.item_name} ({s.quantity})
                        </span>
                        <Badge
                          variant={
                            s.condition_status === 'layak'
                              ? 'success'
                              : s.condition_status === 'rusak'
                              ? 'danger'
                              : 'warning'
                          }
                        >
                          {s.condition_status}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
}
