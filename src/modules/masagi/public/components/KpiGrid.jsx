import { Building2, Droplets, Home, Leaf, Percent } from 'lucide-react';
import { formatNumber, formatPercent } from '@/lib/formatters';
import { Card, CardBody } from '@/ui/Card';

/**
 * 5 Kartu KPI Dinamis MASAGI (gaya Editorial + tabular-nums).
 * WAJIB: Di mobile tampil 2 kolom (`grid-cols-2`), bukan 1 kolom memanjang.
 */
export function KpiGrid({ kpis }) {
  const items = [
    {
      label: 'Cakupan RW',
      value: formatNumber(kpis?.totalRw || 0),
      unit: 'RW terpantau',
      icon: Building2,
    },
    {
      label: 'Rumah Memilah',
      value: formatNumber(kpis?.sortingHouseholds || 0),
      unit: 'Rumah aktif',
      icon: Home,
    },
    {
      label: 'Rasio Pemilahan',
      value: formatPercent(kpis?.sortingPercentage || 0),
      unit: 'Dari rumah terdata',
      icon: Percent,
    },
    {
      label: 'Sampah Organik',
      value: formatNumber(kpis?.totalOrganicKg || 0, 1),
      unit: 'kg terkelola',
      icon: Leaf,
    },
    {
      label: 'Minyak Jelantah',
      value: formatNumber(kpis?.totalJelantahLiter || 0, 1),
      unit: 'liter terkumpul',
      icon: Droplets,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <Card
            key={item.label}
            className={idx === 4 ? 'col-span-2 lg:col-span-1' : undefined}
          >
            <CardBody className="space-y-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="h-1 w-8 rounded-full bg-highlight" aria-hidden="true" />
                <Icon className="h-4 w-4 shrink-0 text-accent" />
              </div>
              <p className="font-mono text-2xl font-black tracking-tight tabular-nums text-text-primary sm:text-3xl">
                {item.value}
              </p>
              <div>
                <p className="text-xs font-semibold text-text-primary">{item.label}</p>
                <p className="text-[11px] text-text-muted">{item.unit}</p>
              </div>
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
}
