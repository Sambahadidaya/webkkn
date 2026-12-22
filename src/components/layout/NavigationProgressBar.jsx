'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

/**
 * Indikator progres navigasi tipis di bagian paling atas layar.
 * Menggunakan manipulasi DOM ref langsung (zero React re-render) agar instan 60fps
 * dan bebas cascade effect saat perpindahan rute.
 */
export function NavigationProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const barRef = useRef(null);
  const trickleRef = useRef(null);
  const finishRef = useRef(null);
  const activeRef = useRef(false);
  const valueRef = useRef(0);

  // Selesaikan progress bar setiap kali rute selesai berpindah
  useEffect(() => {
    const bar = barRef.current;
    if (!activeRef.current || !bar) return;
    activeRef.current = false;
    if (trickleRef.current) clearInterval(trickleRef.current);

    valueRef.current = 100;
    bar.style.width = '100%';
    finishRef.current = setTimeout(() => {
      if (!barRef.current) return;
      barRef.current.style.opacity = '0';
      setTimeout(() => {
        if (!barRef.current || activeRef.current) return;
        barRef.current.style.width = '0%';
        valueRef.current = 0;
      }, 180);
    }, 180);

    return () => {
      if (finishRef.current) clearTimeout(finishRef.current);
    };
  }, [pathname, searchParams]);

  // Deteksi klik pada tautan internal (<a href="/...">)
  useEffect(() => {
    function handleClick(e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const anchor = e.target?.closest?.('a');
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.origin);
        if (nextUrl.origin !== window.location.origin) return;
        const currentFull = `${window.location.pathname}${window.location.search}`;
        const nextFull = `${nextUrl.pathname}${nextUrl.search}`;
        if (currentFull === nextFull) return;

        const bar = barRef.current;
        if (!bar) return;

        if (finishRef.current) clearTimeout(finishRef.current);
        if (trickleRef.current) clearInterval(trickleRef.current);

        activeRef.current = true;
        valueRef.current = 24;
        bar.style.opacity = '1';
        bar.style.width = '24%';

        trickleRef.current = setInterval(() => {
          if (!barRef.current || valueRef.current >= 88) return;
          const step = valueRef.current < 50 ? 12 : valueRef.current < 75 ? 6 : 2;
          valueRef.current = Math.min(88, valueRef.current + step);
          barRef.current.style.width = `${valueRef.current}%`;
        }, 160);
      } catch {
        // Abaikan URL tidak valid
      }
    }

    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      if (trickleRef.current) clearInterval(trickleRef.current);
      if (finishRef.current) clearTimeout(finishRef.current);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5 bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full bg-accent transition-[width,opacity] duration-200 ease-out"
        style={{ width: '0%', opacity: 0 }}
      />
    </div>
  );
}
