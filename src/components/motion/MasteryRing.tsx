'use client';

import { motion } from 'motion/react';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { springs } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

export interface MasteryRingProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  tone?: 'accent' | 'warm' | 'ok' | 'danger';
  className?: string;
}

const TONE_STROKE: Record<NonNullable<MasteryRingProps['tone']>, string> = {
  accent: 'var(--accent)',
  warm: 'var(--warm)',
  ok: 'var(--ok)',
  danger: 'var(--danger)',
};

export function MasteryRing({
  value,
  max = 100,
  size = 96,
  strokeWidth = 9,
  label,
  sublabel,
  tone = 'accent',
  className,
}: MasteryRingProps) {
  const { reduced } = useSafeMotion();
  const safeMax = max > 0 ? max : 100;
  const pct = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));
  const radius = Math.max(4, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - pct / 100);
  const center = size / 2;

  return (
    <div
      className={cn('relative inline-flex items-center justify-center shrink-0', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={sublabel ? `${sublabel} ${label ?? `${pct}%`}` : label ?? `${pct}%`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--surface-tint)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={TONE_STROKE[tone]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: reduced ? targetOffset : circumference }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={reduced ? { duration: 0 } : springs.gentle}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-1.5">
        <span
          className={cn(
            'font-mono tabular-nums font-semibold leading-tight text-[var(--ink)]',
            size >= 92 ? 'text-[18px]' : 'text-[14px]'
          )}
        >
          {label ?? `${pct}%`}
        </span>
        {sublabel && (
          <span className="mt-0.5 text-[11px] font-medium leading-tight text-[var(--ink-2)] truncate max-w-full">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
