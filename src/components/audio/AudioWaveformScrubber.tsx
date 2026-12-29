'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/utils';

export interface AudioWaveformScrubberProps {
  progress: number;
  duration: number;
  loopRange?: { start: number; end: number } | null;
  tone?: 'accent' | 'warm';
  active: boolean;
  onSeek: (sec: number) => void;
  className?: string;
}

const WAVEFORM_BARS = [
  0.34, 0.52, 0.74, 0.46, 0.88, 0.64, 0.94, 0.58, 0.78, 0.42,
  0.86, 0.96, 0.68, 0.48, 0.82, 0.92, 0.60, 0.76, 0.44, 0.88,
  0.70, 0.54, 0.90, 0.62, 0.48, 0.72, 0.50, 0.36,
] as const;

function formatTimeLabel(sec: number, totalDur: number): string {
  const safe = Number.isFinite(sec) && sec > 0 ? sec : 0;
  if (totalDur < 10) {
    return `${safe.toFixed(1)}s`;
  }
  const whole = Math.floor(safe);
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function AudioWaveformScrubber({
  progress,
  duration,
  loopRange,
  tone = 'accent',
  active,
  onSeek,
  className,
}: AudioWaveformScrubberProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const fillLayerRef = useRef<HTMLDivElement | null>(null);
  const hairlineRef = useRef<HTMLDivElement | null>(null);
  const timeRef = useRef<HTMLSpanElement | null>(null);
  const lastAriaSecRef = useRef<number>(-1);

  const safeDuration = Number.isFinite(duration) && duration > 0.2 ? duration : 1;
  const clampedInitial = Math.max(0, Math.min(safeDuration, Number.isFinite(progress) ? progress : 0));

  const syncDom = useCallback(
    (curSec: number, durSec: number) => {
      const ratio = durSec > 0 ? Math.max(0, Math.min(1, curSec / durSec)) : 0;
      const pctStr = `${(ratio * 100).toFixed(2)}%`;
      if (fillLayerRef.current) {
        fillLayerRef.current.style.setProperty('--scrub-pct', pctStr);
      }
      if (hairlineRef.current) {
        hairlineRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (timeRef.current) {
        timeRef.current.textContent = `${formatTimeLabel(curSec, durSec)} / ${formatTimeLabel(durSec, durSec)}`;
      }
      const ariaBucket = durSec < 10 ? Math.floor(curSec * 2) : Math.floor(curSec);
      if (trackRef.current && ariaBucket !== lastAriaSecRef.current) {
        lastAriaSecRef.current = ariaBucket;
        trackRef.current.setAttribute('aria-valuenow', String(Number(curSec.toFixed(1))));
        trackRef.current.setAttribute(
          'aria-valuetext',
          `${formatTimeLabel(curSec, durSec)} / ${formatTimeLabel(durSec, durSec)}`
        );
      }
    },
    []
  );

  useEffect(() => {
    lastAriaSecRef.current = -1;
    syncDom(clampedInitial, safeDuration);
  }, [clampedInitial, safeDuration, syncDom]);

  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    const tick = () => {
      const snap = audioEngine.getSnapshot();
      const dur = audioEngine.getDuration() > 0 ? audioEngine.getDuration() : safeDuration;
      const cur = snap.isPlaying || snap.activeId ? audioEngine.getTime() : clampedInitial;
      syncDom(Math.max(0, Math.min(dur, cur)), dur);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, clampedInitial, safeDuration, syncDom]);

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const dur = active && audioEngine.getDuration() > 0 ? audioEngine.getDuration() : safeDuration;
      const target = Number((ratio * dur).toFixed(2));
      syncDom(target, dur);
      onSeek(target);
    },
    [active, onSeek, safeDuration, syncDom]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    seekFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    seekFromClientX(e.clientX);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const dur = active && audioEngine.getDuration() > 0 ? audioEngine.getDuration() : safeDuration;
    const cur = active ? audioEngine.getTime() : clampedInitial;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onSeek(Math.max(0, Number((cur - 1).toFixed(2))));
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onSeek(Math.min(dur, Number((cur + 1).toFixed(2))));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onSeek(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      onSeek(dur);
    }
  };

  const isWarm = tone === 'warm';
  const abLeftPct = loopRange
    ? Math.max(0, Math.min(100, (loopRange.start / safeDuration) * 100))
    : 0;
  const abRightPct = loopRange
    ? Math.max(abLeftPct + 2, Math.min(100, (loopRange.end / safeDuration) * 100))
    : 0;

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="語音進度條"
        aria-valuemin={0}
        aria-valuemax={Number(safeDuration.toFixed(1))}
        aria-valuenow={Number(clampedInitial.toFixed(1))}
        aria-valuetext={`${formatTimeLabel(clampedInitial, safeDuration)} / ${formatTimeLabel(safeDuration, safeDuration)}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onKeyDown={handleKeyDown}
        className="relative flex min-h-[44px] flex-1 cursor-pointer items-center rounded-xl border border-[var(--border)] bg-[var(--surface-tint)] px-2.5 py-2 select-none touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        {loopRange && (
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-y-1 rounded-md border-x-2 opacity-80',
              isWarm
                ? 'border-[var(--warm)] bg-[var(--warm-soft)]'
                : 'border-[var(--accent)] bg-[var(--accent-soft)]'
            )}
            style={{
              left: `${abLeftPct.toFixed(2)}%`,
              width: `${(abRightPct - abLeftPct).toFixed(2)}%`,
            }}
          >
            <span
              className={cn(
                'absolute -top-0.5 left-1 rounded px-1 text-[11px] font-bold leading-tight',
                isWarm ? 'bg-[var(--warm)] text-[var(--warm-ink)]' : 'bg-[var(--accent)] text-[var(--accent-ink)]'
              )}
            >
              A
            </span>
            <span
              className={cn(
                'absolute -top-0.5 right-1 rounded px-1 text-[11px] font-bold leading-tight',
                isWarm ? 'bg-[var(--warm)] text-[var(--warm-ink)]' : 'bg-[var(--accent)] text-[var(--accent-ink)]'
              )}
            >
              B
            </span>
          </div>
        )}

        <div className="relative z-10 flex h-6 w-full items-center justify-between gap-[3px]" aria-hidden="true">
          {WAVEFORM_BARS.map((h, i) => (
            <span
              key={i}
              className="w-[3px] flex-1 rounded-full bg-[var(--border)] opacity-90"
              style={{ height: `${Math.round(h * 100)}%` }}
            />
          ))}

          <div
            ref={fillLayerRef}
            className="pointer-events-none absolute inset-0 flex items-center justify-between gap-[3px]"
            style={{
              clipPath: 'inset(0 calc(100% - var(--scrub-pct, 0%)) 0 0)',
            }}
          >
            {WAVEFORM_BARS.map((h, i) => (
              <span
                key={i}
                className={cn(
                  'w-[3px] flex-1 rounded-full',
                  isWarm ? 'bg-[var(--warm)]' : 'bg-[var(--accent)]'
                )}
                style={{ height: `${Math.round(h * 100)}%` }}
              />
            ))}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 bottom-1 left-2.5 h-[2px] overflow-hidden rounded-full bg-[var(--border)]/60"
        >
          <div
            ref={hairlineRef}
            className={cn(
              'h-full w-full origin-left',
              isWarm ? 'bg-[var(--warm)]' : 'bg-[var(--accent)]'
            )}
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      <span
        ref={timeRef}
        className="shrink-0 font-mono text-[12px] font-medium leading-tight tabular-nums text-[var(--ink-2)]"
      >
        {formatTimeLabel(clampedInitial, safeDuration)} / {formatTimeLabel(safeDuration, safeDuration)}
      </span>
    </div>
  );
}
