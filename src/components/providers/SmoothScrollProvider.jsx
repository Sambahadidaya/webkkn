'use client';

import { useEffect } from 'react';

/**
 * Mengaktifkan Lenis Smooth Scroll + GSAP ScrollTrigger fail-safe HANYA pada desktop non-touch
 * (`pointer: fine`) dan menghormati `prefers-reduced-motion`.
 * Tidak pernah diaktifkan di perangkat mobile / touch / Capacitor.
 */
export function SmoothScrollProvider({ children }) {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const html = document.documentElement;

    if (prefersReduced) {
      html.classList.add('wm1-motion-reduced');
      return () => {
        html.classList.remove('wm1-motion-reduced');
      };
    }

    let lenisInstance = null;
    let rafCallback = null;
    let gsapRef = null;
    let ctx = null;

    (async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        gsap.registerPlugin(ScrollTrigger);
        gsapRef = gsap;
        html.classList.add('wm1-motion');

        if (isFinePointer) {
          const { default: Lenis } = await import('lenis');
          lenisInstance = new Lenis({
            duration: 1.05,
            wheelMultiplier: 0.95,
            smoothWheel: true,
            syncTouch: false,
            touchMultiplier: 0,
          });
          lenisInstance.on('scroll', ScrollTrigger.update);
          rafCallback = (time) => {
            lenisInstance?.raf(time * 1000);
          };
          gsap.ticker.add(rafCallback);
          gsap.ticker.lagSmoothing(0);
        }

        ctx = gsap.context(() => {
          const fadeEls = document.querySelectorAll('[data-anim="fade-up"]');
          fadeEls.forEach((el) => {
            gsap.fromTo(
              el,
              { opacity: 0, y: 24 },
              {
                opacity: 1,
                y: 0,
                duration: 0.65,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: el,
                  start: 'top 88%',
                  once: true,
                },
              }
            );
          });
        });
      } catch {
        // Fallback aman ke native scroll & konten tetap terlihat 100%
      }
    })();

    return () => {
      html.classList.remove('wm1-motion');
      ctx?.revert();
      if (gsapRef && rafCallback) {
        gsapRef.ticker.remove(rafCallback);
      }
      if (lenisInstance) lenisInstance.destroy();
    };
  }, []);

  return children;
}
