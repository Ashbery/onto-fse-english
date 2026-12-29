'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { motionTokens } from '@/lib/motion-tokens';

/**
 * ECC motion-foundations: Returns reduced-motion-safe entrance/exit variants.
 * Under `prefers-reduced-motion: reduce`, all positional transforms collapse to 0
 * and opacity fades stay <= 0.18s.
 */
export function useSafeMotion(fullY: number = motionTokens.distance.sm) {
  const reduced = Boolean(useReducedMotion());
  return {
    reduced,
    initial: { opacity: 0, y: reduced ? 0 : fullY },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: reduced ? 0 : -Math.round(fullY * 0.5) },
    transition: reduced
      ? { duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }
      : { duration: motionTokens.duration.normal, ease: motionTokens.easing.smooth },
  };
}

/**
 * ECC motion-advanced: Pauses infinite/ambient animations whenever the browser tab
 * is hidden or the user prefers reduced motion.
 */
export function useVisibilityPause(): boolean {
  const reduced = Boolean(useReducedMotion());
  const [hidden, setHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVis = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return reduced || hidden;
}
