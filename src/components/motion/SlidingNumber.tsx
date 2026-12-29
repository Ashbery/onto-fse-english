'use client';

import { useEffect } from 'react';
import { motion, useSpring, useTransform } from 'motion/react';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { springs } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

function DigitColumn({ digit }: { digit: number }) {
  const spring = useSpring(digit, springs.odometer);
  const y = useTransform(spring, (latest) => `-${latest * 1.2}em`);

  useEffect(() => {
    spring.set(digit);
  }, [digit, spring]);

  return (
    <span
      className="relative inline-flex items-start h-[1.2em] overflow-y-clip leading-[1.2em] tabular-nums"
      aria-hidden="true"
    >
      <motion.span style={{ y }} className="flex flex-col h-[12em] leading-[1.2em]">
        {DIGITS.map((d) => (
          <span
            key={d}
            className="inline-flex shrink-0 h-[1.2em] items-center justify-center leading-[1.2em] tabular-nums"
          >
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export interface SlidingNumberProps {
  value: number;
  padStart?: boolean;
  className?: string;
}

export function SlidingNumber({ value, padStart = false, className }: SlidingNumberProps) {
  const { reduced } = useSafeMotion();
  const safeValue = Number.isFinite(value) ? Math.round(value) : 0;
  const isNegative = safeValue < 0;
  const absStr = String(Math.abs(safeValue));
  const padded = padStart ? absStr.padStart(2, '0') : absStr;
  const formatted = `${isNegative ? '-' : ''}${padded}`;

  if (reduced) {
    return <span className={cn('tabular-nums', className)}>{formatted}</span>;
  }

  const chars = formatted.split('');

  return (
    <span
      className={cn('inline-flex items-center tabular-nums leading-[1.2em]', className)}
      aria-label={formatted}
    >
      <span className="sr-only">{formatted}</span>
      {chars.map((ch, idx) => {
        const placeKey = `pos-${chars.length - 1 - idx}`;
        const num = Number(ch);
        if (ch >= '0' && ch <= '9' && Number.isInteger(num)) {
          return <DigitColumn key={placeKey} digit={num} />;
        }
        return (
          <span key={placeKey} aria-hidden="true" className="inline-flex h-[1.2em] items-center leading-[1.2em]">
            {ch}
          </span>
        );
      })}
    </span>
  );
}
