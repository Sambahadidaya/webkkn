'use client';

import { useState } from 'react';
import { BarChart3, Info } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ComparisonCharts } from '@/modules/masagi/public/components/ComparisonCharts';
import { AllRwMonitoringTable } from '@/modules/masagi/public/components/AllRwMonitoringTable';
import { SarprasStatusGrid } from '@/modules/masagi/public/components/SarprasStatusGrid';
import { PetaWilayahCard } from '@/modules/masagi/public/components/PetaWilayahCard';
import { MitraJelantahGrid } from '@/modules/masagi/public/components/MitraJelantahGrid';
import { GaleriLightbox } from '@/modules/masagi/public/components/GaleriLightbox';

export function WasteDataTabs({
  rwList = [],
  monthlyMetrics = [],
  initialHouseholds,
  sarpras = [],
  mitraJelantah = [],
  gallery = [],
  featuredMap = null,
}) {
  const [activeTab, setActiveTab] = useState('utama');

  return (
    <div className="space-y-8">
      <div className="inline-flex rounded-md border border-border-strong bg-surface-muted p-1">
        <button
          type="button"
          onClick={() => setActiveTab('utama')}
          className={cn(
            'inline-flex h-9 items-center gap-2 rounded px-4 text-xs font-semibold transition-colors',
            activeTab === 'utama'
              ? 'bg-text-primary text-text-inverse'
              : 'text-text-secondary hover:text-text-primary'
          )}
        >
          <BarChart3 className="h-3.5 w-3.5" />
          Data Utama
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tambahan')}
          className={cn(
            'inline-flex h-9 items-center gap-2 rounded px-4 text-xs font-semibold transition-colors',
            activeTab === 'tambahan'
              ? 'bg-text-primary text-text-inverse'
              : 'text-text-secondary hover:text-text-primary'
          )}
        >
          <Info className="h-3.5 w-3.5" />
          Informasi Tambahan
        </button>
      </div>

      {activeTab === 'utama' ? (
        <div className="space-y-10">
          <ComparisonCharts monthlyMetrics={monthlyMetrics} />

          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-text-primary">
                Monitoring Pemilahan Rumah (Semua RW)
              </h2>
              <p className="text-xs text-text-muted">
                Data identitas warga disamarkan otomatis demi privasi publik.
              </p>
            </div>
            <AllRwMonitoringTable rwList={rwList} initialData={initialHouseholds} />
          </section>
        </div>
      ) : (
        <div className="space-y-10">
          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-text-primary">
              Kondisi Sarpras Semua RW
            </h2>
            <SarprasStatusGrid rwList={rwList} sarpras={sarpras} />
          </section>

          <PetaWilayahCard featuredMap={featuredMap} />

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-text-primary">
              Mitra Penampung Minyak Jelantah (QR Lokasi)
            </h2>
            <MitraJelantahGrid mitraList={mitraJelantah} />
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-text-primary">
              Galeri Kegiatan MASAGI
            </h2>
            <GaleriLightbox items={gallery} />
          </section>
        </div>
      )}
    </div>
  );
}
