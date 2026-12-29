import { motionTokens } from './motion-tokens';

/**
 * ECC motion-foundations: SSR-safe runtime capability & reduced-motion gates.
 */
export const motionConfig = {
  isLowEnd(): boolean {
    return typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 8) <= 2;
  },

  prefersReduced(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  },

  shouldAnimate({ essential = false }: { essential?: boolean } = {}): boolean {
    if (this.prefersReduced()) return false;
    if (!essential && this.isLowEnd()) return false;
    return true;
  },

  duration(kind: keyof typeof motionTokens.duration = 'normal'): number {
    if (this.prefersReduced()) return motionTokens.duration.instant;
    return motionTokens.duration[kind];
  },
};
