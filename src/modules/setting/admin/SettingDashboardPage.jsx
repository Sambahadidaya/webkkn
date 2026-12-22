import { Suspense } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  History,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { getSettingDashboardSummary } from '@/modules/setting/actions/admin/settingDashboard';
import { formatDateTime, formatNumber } from '@/lib/formatters';
import { Card, CardBody, CardHeader } from '@/ui/Card';
import { Badge } from '@/ui/Badge';
import { SkeletonCard, SkeletonStatGrid } from '@/ui/Skeleton';
import { cn } from '@/lib/cn';
import { settingTheme } from '@/modules/setting/theme/theme';

async function SettingSummarySection() {
  const res = await getSettingDashboardSummary();
  const stats = res.data || {};
  const mfaRatio =
    stats.active_admins > 0
      ? Math.round((stats.mfa_enabled_admins / stats.active_admins) * 100)
      : 0;

  const kpiCards = [
    {
      label: 'Total Akun Admin',
      value: formatNumber(stats.total_admins),
      sub: `${formatNumber(stats.active_admins)} aktif`,
      icon: Users,
    },
    {
      label: 'Adopsi 2FA (TOTP)',
      value: `${mfaRatio}%`,
      sub: `${formatNumber(stats.mfa_enabled_admins)} akun aktif`,
      icon: ShieldCheck,
    },
    {
      label: 'Audit Log 24 Jam',
      value: formatNumber(stats.audit_logs_24h),
      sub: `Total ${formatNumber(stats.total_audit_logs)} log`,
      icon: Activity,
    },
    {
      label: 'Akun Nonaktif',
      value: formatNumber(stats.inactive_admins),
      sub: `${formatNumber(stats.superadmin_count)} Superadmin`,
      icon: UserCheck,
    },
  ];

  return (
    <div className="wm1-reveal space-y-5">
      <div className="space-y-3">
        <div className="flex justify-end">
          <Badge variant="info">
            Pembaruan: {stats.refreshed_at ? formatDateTime(stats.refreshed_at) : 'Belum ada data'}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
          {kpiCards.map((item) => {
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

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className={cn('lg:col-span-5', settingTheme.securityCard)}>
          <CardHeader>
            <h2 className="text-sm font-semibold text-text-primary">Distribusi Peran Aktif</h2>
          </CardHeader>
          <CardBody className="divide-y divide-border-subtle py-1 text-xs">
            {[
              { label: 'Superadmin', value: stats.superadmin_count, variant: 'primary' },
              { label: 'Admin Beranda', value: stats.admin_beranda_count, variant: 'neutral' },
              { label: 'Admin Berita', value: stats.admin_berita_count, variant: 'neutral' },
              { label: 'Admin MASAGI', value: stats.admin_masagi_count, variant: 'neutral' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between py-2.5">
                <span className="text-text-secondary">{row.label}</span>
                <Badge variant={row.variant}>{formatNumber(row.value)}</Badge>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <h2 className="text-sm font-semibold text-text-primary">Aksi Cepat Superadmin</h2>
          </CardHeader>
          <CardBody className="flex flex-col gap-2.5">
            <Link
              href="/admin/setting/users"
              className="flex items-center justify-between rounded-md border border-border-subtle bg-surface px-3.5 py-3 text-xs font-medium text-text-primary transition-colors hover:bg-surface-muted"
            >
              <span className="flex items-center gap-2.5">
                <Users className="h-4 w-4 text-accent" />
                Kelola Akun Admin &amp; RBAC
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-text-muted" />
            </Link>
            <Link
              href="/admin/setting/audit-log"
              className="flex items-center justify-between rounded-md border border-border-subtle bg-surface px-3.5 py-3 text-xs font-medium text-text-primary transition-colors hover:bg-surface-muted"
            >
              <span className="flex items-center gap-2.5">
                <History className="h-4 w-4 text-accent" />
                Pantau Global Audit Log
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-text-muted" />
            </Link>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export function SettingDashboardPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Dashboard Setting</h1>
        <p className="text-xs text-text-muted">
          Ringkasan keamanan, RBAC, dan audit sistem dari{' '}
          <code className="font-mono text-[11px]">mv_setting_dashboard</code>.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-5">
            <SkeletonStatGrid count={4} />
            <div className="grid gap-4 lg:grid-cols-12">
              <SkeletonCard lines={4} className="lg:col-span-5" delayMs={100} />
              <SkeletonCard lines={3} className="lg:col-span-7" delayMs={180} />
            </div>
          </div>
        }
      >
        <SettingSummarySection />
      </Suspense>
    </div>
  );
}
