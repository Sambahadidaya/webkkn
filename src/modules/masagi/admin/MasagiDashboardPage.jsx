import { Suspense } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Droplets,
  FolderKanban,
  History,
  Home,
  Leaf,
  Trash2,
  Users,
} from 'lucide-react';
import { getMasagiDashboardSummary } from '@/modules/masagi/actions/admin/masagiDashboard';
import { formatDateTime, formatNumber, formatPercent } from '@/lib/formatters';
import { Badge } from '@/ui/Badge';
import { Card, CardBody } from '@/ui/Card';
import { SkeletonStatGrid } from '@/ui/Skeleton';

async function MasagiKpiSection() {
  const res = await getMasagiDashboardSummary();
  const stats = res.data || {};

  const kpis = [
    {
      label: 'Total RW',
      value: formatNumber(stats.total_rw),
      sub: `${formatNumber(stats.piloting_rw_count)} RW piloting`,
      icon: Building2,
    },
    {
      label: 'Rumah Memilah',
      value: formatNumber(stats.sorting_households),
      sub: formatPercent(stats.sorting_percentage),
      icon: Home,
    },
    {
      label: 'Sampah Organik',
      value: `${formatNumber(stats.total_organic_kg, 1)} kg`,
      sub: `Anorganik ${formatNumber(stats.total_inorganic_kg, 1)} kg`,
      icon: Leaf,
    },
    {
      label: 'Minyak Jelantah',
      value: `${formatNumber(stats.total_jelantah_liter, 1)} L`,
      sub: `${formatNumber(stats.active_mitra_jelantah)} mitra aktif`,
      icon: Droplets,
    },
  ];

  return (
    <div className="wm1-reveal space-y-3">
      <div className="flex justify-end">
        <Badge variant="info">
          Refresh: {stats.refreshed_at ? formatDateTime(stats.refreshed_at) : 'Belum ada data'}
        </Badge>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label}>
              <CardBody className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-text-muted">{item.label}</span>
                  <Icon className="h-4 w-4 shrink-0 text-accent" />
                </div>
                <p className="font-mono text-lg font-semibold tabular-nums text-text-primary">
                  {item.value}
                </p>
                <p className="text-[11px] text-text-muted">{item.sub}</p>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function MasagiDashboardPage() {
  const quickLinks = [
    { href: '/admin/masagi/sampah', label: 'Manajemen Data Sampah', icon: Trash2 },
    { href: '/admin/masagi/warga', label: 'Data Warga (Offline Sync)', icon: Users },
    { href: '/admin/masagi/lainnya', label: 'Sarpras, Mitra & Galeri', icon: FolderKanban },
    { href: '/admin/masagi/log', label: 'Audit Log MASAGI', icon: History },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Dashboard MASAGI</h1>
        <p className="text-xs text-text-muted">
          Ringkasan operasional dari <code className="font-mono text-[11px]">mv_masagi_dashboard</code>.
        </p>
      </div>

      <Suspense fallback={<SkeletonStatGrid count={4} />}>
        <MasagiKpiSection />
      </Suspense>

      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {quickLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center justify-between rounded-md border border-border-subtle bg-surface px-3.5 py-3 text-xs font-medium text-text-primary transition-colors hover:bg-surface-muted"
            >
              <span className="flex items-center gap-2">
                <Icon className="h-4 w-4 shrink-0 text-accent" />
                <span className="truncate">{link.label}</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-text-muted" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
