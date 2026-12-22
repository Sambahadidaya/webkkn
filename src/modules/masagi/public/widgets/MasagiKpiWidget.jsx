import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getMasagiPublicOverview } from '@/modules/masagi/actions/public/getMasagiPublic';
import { KpiGrid } from '@/modules/masagi/public/components/KpiGrid';

/**
 * Exported Public Widget untuk halaman Beranda (didaftarkan di `masagi/manifest.js` & `registry.js`).
 */
export async function MasagiKpiWidget() {
  const { kpis } = await getMasagiPublicOverview();

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="h-0.5 w-8 bg-highlight" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Program Lingkungan
            </span>
          </div>
          <h2 className="text-3xl font-black tracking-tight text-text-primary sm:text-4xl">
            Ringkasan MASAGI Sukaluyu
          </h2>
        </div>

        <Link
          href="/masagi"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent hover:underline"
        >
          <span>Buka Monitoring</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <KpiGrid kpis={kpis} />
    </section>
  );
}
