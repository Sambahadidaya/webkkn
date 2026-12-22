import { cn } from '@/lib/cn';

const FILL_BY_BAND = {
  canvas: 'var(--band-canvas)',
  soft: 'var(--band-soft)',
  ink: 'var(--band-ink)',
  highlight: 'var(--color-highlight)',
};

/**
 * Pembatas section SVG full-bleed (standar webmoduler1).
 * Warna fill otomatis mengikuti token band section di bawahnya (zero hex hardcode).
 */
export function SectionDivider({ variant = 'wave', to = 'soft', className }) {
  const fill = FILL_BY_BAND[to] || FILL_BY_BAND.soft;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={cn(
        'pointer-events-none absolute inset-x-0 -bottom-px z-0 block h-12 w-full sm:h-20 lg:h-24',
        className
      )}
    >
      {variant === 'slant' ? (
        <polygon points="0,120 1440,20 1440,120" fill={fill} />
      ) : variant === 'curve' ? (
        <path d="M0,120 C360,24 1080,24 1440,120 L1440,120 L0,120 Z" fill={fill} />
      ) : variant === 'steps' ? (
        <polygon points="0,120 0,88 480,88 480,54 960,54 960,20 1440,20 1440,120" fill={fill} />
      ) : (
        <path
          d="M0,64 C240,116 480,12 720,64 C960,116 1200,24 1440,72 L1440,120 L0,120 Z"
          fill={fill}
        />
      )}
    </svg>
  );
}
