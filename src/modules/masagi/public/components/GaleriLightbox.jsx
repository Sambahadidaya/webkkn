'use client';

import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { Card, CardBody } from '@/ui/Card';
import { Modal } from '@/ui/Modal';

export function GaleriLightbox({ items = [] }) {
  const [selected, setSelected] = useState(null);

  if (items.length === 0) {
    return (
      <Card>
        <CardBody className="py-10 text-center text-sm text-[var(--muted)]">
          Belum ada dokumentasi galeri MASAGI.
        </CardBody>
      </Card>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            className="group overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] text-left transition-shadow hover:shadow-md"
          >
            {item.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.image_url}
                alt={item.title}
                className="h-36 w-full object-cover transition-transform group-hover:scale-105"
              />
            ) : (
              <div className="flex h-36 items-center justify-center bg-[var(--surface-elevated)] text-[var(--muted)]">
                <ImageIcon className="h-6 w-6" />
              </div>
            )}
            <div className="p-2.5">
              <p className="truncate text-xs font-semibold text-[var(--text)]">{item.title}</p>
            </div>
          </button>
        ))}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || 'Dokumentasi MASAGI'}
        maxWidthClass="max-w-3xl"
      >
        {selected ? (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selected.image_url}
              alt={selected.title}
              className="max-h-[65vh] w-full rounded-lg object-contain bg-[var(--surface-elevated)]"
            />
            {selected.caption ? (
              <p className="text-sm text-[var(--muted)]">{selected.caption}</p>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </>
  );
}
