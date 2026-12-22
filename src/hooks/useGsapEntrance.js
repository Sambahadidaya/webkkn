'use client';

import { useEffect } from 'react';

/**
 * Animasi entrance ringan untuk halaman Admin Dashboard (standar webmoduler1).
 * Menghormati prefers-reduced-motion dan bersifat fail-safe.
 *
 * @param {import('react').RefObject<HTMLElement | null>} containerRef
 * @param {string} [selector='[data-admin-enter]']
 */
export function useGsapEntrance(containerRef, selector = '[data-admin-enter]') {
  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef?.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ctx;
    (async () => {
      try {
        const { default: gsap } = await import('gsap');
        const targets = containerRef.current?.querySelectorAll(selector);
        if (!targets || targets.length === 0) return;

        ctx = gsap.context(() => {
          gsap.fromTo(
            targets,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.32,
              stagger: 0.04,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            }
          );
        }, containerRef);
      } catch {
        // Fallback aman: elemen tetap terlihat penuh
      }
    })();

    return () => {
      ctx?.revert();
    };
  }, [containerRef, selector]);
}
