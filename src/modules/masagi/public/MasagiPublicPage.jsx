import { Suspense } from 'react';
import {
  getMasagiPublicOverview,
  getPublicHouseholdsMasked,
} from '@/modules/masagi/actions/public/getMasagiPublic';
import { KpiGrid } from '@/modules/masagi/public/components/KpiGrid';
import { WasteDataTabs } from '@/modules/masagi/public/components/WasteDataTabs';
import { SectionDivider } from '@/ui/SectionDivider';
import { PublicMasagiKpiSkeleton, PublicMasagiTabsSkeleton } from '@/ui/Skeleton';

async function MasagiKpiSection() {
  const overview = await getMasagiPublicOverview();
  return (
    <div className="wm1-reveal">
      <KpiGrid kpis={overview.kpis} />
    </div>
  );
}

async function MasagiTabsSection() {
  const [overview, initialHouseholds] = await Promise.all([
    getMasagiPublicOverview(),
    getPublicHouseholdsMasked({ page: 1, pageSize: 10 }),
  ]);

  return (
    <div className="wm1-reveal">
      <WasteDataTabs
        rwList={overview.rwList}
        monthlyMetrics={overview.monthlyMetrics}
        initialHouseholds={initialHouseholds}
        sarpras={overview.sarpras}
        mitraJelantah={overview.mitraJelantah}
        gallery={overview.gallery}
        featuredMap={overview.featuredMap}
      />
    </div>
  );
}

/**
 * Halaman publik `/masagi` dengan streaming Suspense bertahap:
 * Header tampil instan -> KPI menyusul -> Grafik & Tabel menyusul.
 * KEBIJAKAN WAJIB: ZERO tombol login kelurahan & ZERO WatermelonDB.
 */
export function MasagiPublicPage() {
  return (
    <div>
      {/* Editorial Header Band */}
      <section className="band-soft relative pt-10 pb-20 sm:pt-14 sm:pb-24">
        <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-8 bg-highlight" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                Program Pengelolaan Sampah Berkelanjutan
              </span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-text-primary sm:text-4xl lg:text-5xl">
              Monitoring MASAGI Kelurahan Sukaluyu
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
              Transparansi capaian pemilahan sampah rumah tangga lintas RW, sarana prasarana lingkungan,
              dan titik mitra pengumpulan minyak jelantah.
            </p>
          </div>

          <Suspense fallback={<PublicMasagiKpiSkeleton />}>
            <MasagiKpiSection />
          </Suspense>
        </div>
        <SectionDivider variant="slant" to="canvas" />
      </section>

      {/* Data Tabs Band */}
      <section className="band-canvas py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense fallback={<PublicMasagiTabsSkeleton />}>
            <MasagiTabsSection />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
