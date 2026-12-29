'use client';

import React from 'react';
import { motion } from 'motion/react';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { motionTokens } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

export interface BlurFadeProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function BlurFade({ children, delay = 0, className }: BlurFadeProps) {
  const { reduced } = useSafeMotion(motionTokens.distance.sm);

  return (
    <motion.div
      className={cn(className)}
      initial={
        reduced
          ? { opacity: 0 }
          : { opacity: 0, y: motionTokens.distance.sm, scale: 0.99 }
      }
      animate={
        reduced
          ? { opacity: 1 }
          : { opacity: 1, y: 0, scale: 1 }
      }
      transition={
        reduced
          ? { duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }
          : {
              duration: motionTokens.duration.normal,
              delay,
              ease: motionTokens.easing.smooth,
            }
      }
    >
      {children}
    </motion.div>
  );
}
