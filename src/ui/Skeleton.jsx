import { cn } from '@/lib/cn';

/**
 * Elemen Skeleton dasar dengan shimmer glare adaptif Light/Dark Mode.
 * Mendukung `delayMs` berjenjang agar transisi terasa hidup.
 */
export function Skeleton({ className, delayMs = 0 }) {
  return (
    <div
      className={cn('wm1-skeleton rounded-md', className)}
      style={delayMs ? { '--skeleton-delay': `${delayMs}ms` } : undefined}
      aria-hidden="true"
    />
  );
}

/* ============================================================================
 * Preset Admin Dashboard (Monochrome Enterprise)
 * ============================================================================ */
export function SkeletonHeader() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-2">
        <Skeleton className="h-5 w-44" delayMs={0} />
        <Skeleton className="h-3.5 w-64" delayMs={60} />
      </div>
      <Skeleton className="h-7 w-32" delayMs={120} />
    </div>
  );
}

export function SkeletonFilterBar() {
  return (
    <div className="grid gap-2.5 sm:grid-cols-3">
      <Skeleton className="h-8 sm:col-span-2" delayMs={40} />
      <Skeleton className="h-8" delayMs={100} />
    </div>
  );
}

export function SkeletonStatGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="space-y-2.5 rounded-md border border-border-subtle bg-surface p-3 sm:p-4"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-20" delayMs={i * 70} />
            <Skeleton className="h-4 w-4 rounded" delayMs={i * 70 + 30} />
          </div>
          <Skeleton className="h-6 w-24" delayMs={i * 70 + 60} />
          <Skeleton className="h-3 w-28" delayMs={i * 70 + 90} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonCard({ lines = 3, className, delayMs = 0 }) {
  return (
    <div
      className={cn(
        'space-y-3 rounded-md border border-border-subtle bg-surface p-4',
        className
      )}
    >
      <Skeleton className="h-4 w-36" delayMs={delayMs} />
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, idx) => (
          <Skeleton
            key={idx}
            className={cn('h-3.5', idx === lines - 1 ? 'w-2/3' : 'w-full')}
            delayMs={delayMs + (idx + 1) * 50}
          />
        ))}
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 6 }) {
  return (
    <div className="overflow-hidden rounded-md border border-border-subtle bg-surface">
      <div className="flex items-center gap-4 border-b border-border-subtle bg-surface-muted px-3 py-2.5">
        <Skeleton className="h-3 w-24" delayMs={0} />
        <Skeleton className="h-3 w-40" delayMs={40} />
        <Skeleton className="h-3 w-20" delayMs={80} />
        <Skeleton className="ml-auto h-3 w-16" delayMs={120} />
      </div>
      <div className="divide-y divide-border-subtle">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-3 py-2.5">
            <Skeleton className="h-3.5 w-24 shrink-0" delayMs={i * 55} />
            <Skeleton className="h-3.5 flex-1" delayMs={i * 55 + 30} />
            <Skeleton className="h-3.5 w-20 shrink-0" delayMs={i * 55 + 60} />
            <Skeleton className="h-6 w-16 shrink-0" delayMs={i * 55 + 90} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageDashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Memuat dashboard">
      <SkeletonHeader />
      <SkeletonStatGrid count={4} />
      <div className="grid gap-3 sm:grid-cols-2">
        <SkeletonCard lines={2} delayMs={140} />
        <SkeletonCard lines={2} delayMs={210} />
      </div>
    </div>
  );
}

export function PageTableSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Memuat tabel data">
      <SkeletonHeader />
      <SkeletonFilterBar />
      <SkeletonTable rows={7} />
    </div>
  );
}

export function PageEditorSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Memuat editor">
      <SkeletonHeader />
      <div className="grid gap-4 lg:grid-cols-2">
        <SkeletonCard lines={4} delayMs={60} />
        <SkeletonCard lines={4} delayMs={140} />
      </div>
      <SkeletonTable rows={4} />
    </div>
  );
}

/* ============================================================================
 * Preset Public Website (Editorial Storytelling)
 * ============================================================================ */
export function PublicHeroAndProfilSkeleton() {
  return (
    <div>
      {/* Hero Band Skeleton */}
      <section className="band-canvas pt-10 pb-20 sm:pt-16 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="flex items-center gap-3">
                <Skeleton className="h-1 w-8" delayMs={0} />
                <Skeleton className="h-3.5 w-48" delayMs={40} />
              </div>
              <Skeleton className="h-12 w-full sm:h-14" delayMs={80} />
              <Skeleton className="h-12 w-4/5 sm:h-14" delayMs={120} />
              <Skeleton className="h-4 w-full max-w-xl" delayMs={160} />
              <Skeleton className="h-4 w-3/4 max-w-lg" delayMs={200} />
              <div className="flex gap-3 pt-2">
                <Skeleton className="h-11 w-44" delayMs={240} />
                <Skeleton className="h-11 w-40" delayMs={280} />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
                <Skeleton className="aspect-[16/10] w-full rounded-none" delayMs={100} />
                <div className="flex items-center justify-between p-4">
                  <Skeleton className="h-3.5 w-44" delayMs={180} />
                  <Skeleton className="h-5 w-14" delayMs={220} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Profil Band Skeleton */}
      <section className="band-soft py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-4 lg:col-span-7">
              <Skeleton className="h-3.5 w-36" delayMs={40} />
              <Skeleton className="h-9 w-72" delayMs={90} />
              <Skeleton className="h-4 w-full" delayMs={140} />
              <Skeleton className="h-4 w-11/12" delayMs={180} />
              <Skeleton className="h-4 w-4/5" delayMs={220} />
            </div>
            <div className="lg:col-span-5">
              <SkeletonCard lines={4} className="rounded-xl p-6" delayMs={120} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function PublicWidgetSkeleton({ cards = 3 }) {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2.5">
          <Skeleton className="h-3.5 w-36" delayMs={0} />
          <Skeleton className="h-9 w-64" delayMs={60} />
        </div>
        <Skeleton className="h-4 w-28" delayMs={100} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-xl border border-border-subtle bg-surface"
          >
            <Skeleton className="h-40 w-full rounded-none" delayMs={i * 80} />
            <div className="space-y-2.5 p-4">
              <Skeleton className="h-3.5 w-24" delayMs={i * 80 + 40} />
              <Skeleton className="h-5 w-full" delayMs={i * 80 + 80} />
              <Skeleton className="h-3.5 w-4/5" delayMs={i * 80 + 120} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PublicBerandaSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat beranda">
      <PublicHeroAndProfilSkeleton />
      <div className="band-ink py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PublicWidgetSkeleton cards={3} />
        </div>
      </div>
    </div>
  );
}

export function PublicBeritaContentSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-12" aria-busy="true">
      <div className="order-1 space-y-4 lg:order-2 lg:col-span-4">
        <SkeletonCard lines={2} delayMs={40} />
        <SkeletonCard lines={4} delayMs={120} />
      </div>
      <div className="order-2 lg:order-1 lg:col-span-8">
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-border-subtle bg-surface"
            >
              <Skeleton className="h-44 w-full rounded-none" delayMs={i * 75} />
              <div className="space-y-2.5 p-4">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-20" delayMs={i * 75 + 30} />
                  <Skeleton className="h-4 w-24" delayMs={i * 75 + 60} />
                </div>
                <Skeleton className="h-5 w-full" delayMs={i * 75 + 90} />
                <Skeleton className="h-3.5 w-5/6" delayMs={i * 75 + 120} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PublicBeritaListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat portal berita">
      <section className="band-soft pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="mx-auto max-w-7xl space-y-3 px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-3.5 w-44" delayMs={0} />
          <Skeleton className="h-10 w-72 sm:h-12" delayMs={60} />
          <Skeleton className="h-4 w-full max-w-xl" delayMs={120} />
        </div>
      </section>
      <section className="band-canvas py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PublicBeritaContentSkeleton />
        </div>
      </section>
    </div>
  );
}

export function PublicBeritaDetailSkeleton() {
  return (
    <div className="band-canvas py-10 sm:py-14" aria-busy="true" aria-label="Memuat artikel berita">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <Skeleton className="h-4 w-44" delayMs={0} />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="order-1 space-y-4 lg:order-2 lg:col-span-4">
            <SkeletonCard lines={2} delayMs={60} />
            <SkeletonCard lines={4} delayMs={140} />
          </div>
          <div className="order-2 overflow-hidden rounded-xl border border-border-subtle bg-surface lg:order-1 lg:col-span-8">
            <Skeleton className="h-72 w-full rounded-none" delayMs={40} />
            <div className="space-y-4 p-6 sm:p-8">
              <div className="flex gap-3">
                <Skeleton className="h-5 w-20" delayMs={80} />
                <Skeleton className="h-5 w-28" delayMs={120} />
              </div>
              <Skeleton className="h-8 w-full" delayMs={160} />
              <Skeleton className="h-8 w-3/4" delayMs={200} />
              <div className="space-y-2.5 pt-2">
                <Skeleton className="h-4 w-full" delayMs={240} />
                <Skeleton className="h-4 w-full" delayMs={280} />
                <Skeleton className="h-4 w-11/12" delayMs={320} />
                <Skeleton className="h-4 w-4/5" delayMs={360} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PublicMasagiKpiSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5" aria-busy="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'space-y-2.5 rounded-md border border-border-subtle bg-surface p-4',
            i === 4 && 'col-span-2 lg:col-span-1'
          )}
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-1 w-8 rounded-full" delayMs={i * 65} />
            <Skeleton className="h-4 w-4" delayMs={i * 65 + 25} />
          </div>
          <Skeleton className="h-8 w-20" delayMs={i * 65 + 50} />
          <Skeleton className="h-3.5 w-24" delayMs={i * 65 + 80} />
        </div>
      ))}
    </div>
  );
}

export function PublicMasagiTabsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <Skeleton className="h-11 w-64" delayMs={0} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 w-full rounded-md" delayMs={80} />
        <Skeleton className="h-72 w-full rounded-md" delayMs={160} />
      </div>
      <SkeletonTable rows={6} />
    </div>
  );
}

export function PublicMasagiSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat monitoring MASAGI">
      <section className="band-soft pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="space-y-3">
            <Skeleton className="h-3.5 w-56" delayMs={0} />
            <Skeleton className="h-10 w-80 sm:h-12" delayMs={60} />
            <Skeleton className="h-4 w-full max-w-2xl" delayMs={120} />
          </div>
          <PublicMasagiKpiSkeleton />
        </div>
      </section>
      <section className="band-canvas py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PublicMasagiTabsSkeleton />
        </div>
      </section>
    </div>
  );
}
