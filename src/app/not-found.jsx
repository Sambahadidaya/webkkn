import Link from 'next/link';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import { globalTheme } from '@/ui/theme';
import { cn } from '@/lib/cn';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
      <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-border-subtle bg-surface-muted text-accent">
          <FileQuestion className="h-6 w-6" />
        </div>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Error 404
        </p>
        <h1 className="mt-1.5 text-xl font-black tracking-tight text-text-primary">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-text-muted sm:text-sm">
          Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
        </p>
        <Link
          href="/"
          className={cn(
            'mt-6 inline-flex h-10 items-center gap-2 rounded-md px-5 text-xs font-semibold transition-colors',
            globalTheme.button.primary
          )}
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
