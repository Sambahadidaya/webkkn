import Link from 'next/link';
import { FolderKanban, Trash2, Users } from 'lucide-react';
import { Card, CardBody } from '@/ui/Card';

export function MasagiEditorPage() {
  const shortcuts = [
    {
      href: '/admin/masagi/sampah',
      title: 'Input / Import Data Sampah',
      desc: 'Kelola metrik bulanan sampah organik, anorganik, residu, dan jelantah lintas RW.',
      icon: Trash2,
    },
    {
      href: '/admin/masagi/warga',
      title: 'Input Data Warga (Offline-First)',
      desc: 'Pencatatan pemilahan rumah warga dengan WatermelonDB untuk PWA & Android.',
      icon: Users,
    },
    {
      href: '/admin/masagi/lainnya',
      title: 'Sarpras, Mitra Jelantah & Galeri',
      desc: 'Pembaruan sarana prasarana semua RW, QR mitra jelantah, peta, dan dokumentasi.',
      icon: FolderKanban,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Edit / Create MASAGI</h1>
        <p className="text-xs text-text-muted">
          Pilih kategori data MASAGI yang ingin ditambah atau diperbarui.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {shortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="block">
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardBody className="space-y-2.5">
                  <Icon className="h-6 w-6 text-[var(--primary)]" />
                  <h2 className="text-base font-semibold text-[var(--text)]">{item.title}</h2>
                  <p className="text-xs leading-relaxed text-[var(--muted)]">{item.desc}</p>
                </CardBody>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
