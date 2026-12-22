import { ExternalLink, MapPin, QrCode } from 'lucide-react';
import { Card, CardBody } from '@/ui/Card';

/**
 * Daftar Mitra Penampung Minyak Jelantah dengan QR Code yang di-auto-generate
 * di server dari `map_url` menggunakan package `qrcode`.
 */
export function MitraJelantahGrid({ mitraList = [] }) {
  if (mitraList.length === 0) {
    return (
      <Card>
        <CardBody className="py-10 text-center text-sm text-[var(--muted)]">
          Belum ada data mitra jelantah terdaftar.
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {mitraList.map((mitra) => (
        <Card key={mitra.id}>
          <CardBody className="flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-[var(--text)]">{mitra.name}</h3>
              {mitra.address ? (
                <p className="flex items-start gap-1.5 text-xs text-[var(--muted)]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
                  <span>{mitra.address}</span>
                </p>
              ) : null}
              {mitra.operating_hours ? (
                <p className="text-xs text-[var(--muted)]">Jam layanan: {mitra.operating_hours}</p>
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
              {mitra.qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={mitra.qrDataUrl}
                  alt={`QR Lokasi ${mitra.name}`}
                  className="h-20 w-20 rounded bg-[var(--surface)] p-1"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded border border-[var(--border)] text-[var(--muted)]">
                  <QrCode className="h-6 w-6" />
                </div>
              )}
              <div className="space-y-2 text-right">
                <p className="text-[11px] text-[var(--muted)]">Pindai QR untuk rute Google Maps</p>
                <a
                  href={mitra.map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  Buka Peta <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
