import { Map } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/ui/Card';

export function PetaWilayahCard({ featuredMap }) {
  return (
    <Card>
      <CardHeader>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
          <Map className="h-4 w-4 text-[var(--primary)]" />
          Peta Wilayah Kelurahan Sukaluyu
        </h3>
      </CardHeader>
      <CardBody>
        {featuredMap?.image_url ? (
          <div className="space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={featuredMap.image_url}
              alt={featuredMap.title || 'Peta Wilayah Kelurahan Sukaluyu'}
              className="max-h-[460px] w-full rounded-lg border border-[var(--border)] object-contain bg-[var(--surface-elevated)]"
            />
            {featuredMap.caption ? (
              <p className="text-xs text-[var(--muted)]">{featuredMap.caption}</p>
            ) : null}
          </div>
        ) : (
          <div className="flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-center text-sm text-[var(--muted)]">
            <Map className="mb-2 h-8 w-8 opacity-40" />
            Peta wilayah dinamis belum diunggah oleh admin MASAGI.
          </div>
        )}
      </CardBody>
    </Card>
  );
}
