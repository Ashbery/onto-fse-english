'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import {
  CompassIcon,
  LayersIcon,
  MicIcon,
  SparklesIcon,
} from '@/components/icons/AnimatedIcons';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

export interface BeginnerCoachTourProps {
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
  onGo: (hash: string) => void;
}

interface TourStep {
  id: string;
  badge: string;
  title: string;
  description: string;
  pills: string[];
  actionLabel?: string;
  actionHash?: string;
  tone: 'accent' | 'warm' | 'ok';
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'phonics',
    badge: 'Step 1 / 3 · 自然拼讀',
    title: '美式自然拼讀 Lab',
    description:
      '不背繁雜音標，直接透過 Sound Wall 嘴型圖、Elkonin 音素積木、CLOVER 六大音節切分與 Heart Words 心字記憶法，看到工程英文就能自然開口唸。',
    pills: ['Sound Wall 嘴型牆', 'Elkonin 音素積木', 'CLOVER 六大音節', 'Heart Words 心字'],
    actionLabel: '立即體驗拼讀 Lab',
    actionHash: '#/phonics',
    tone: 'accent',
  },
  {
    id: 'ktv',
    badge: 'Step 2 / 3 · 真人跟讀',
    title: 'KTV 逐字跟讀 & 6 位真人聲線',
    description:
      '播放時即時逐字高亮掃描，點任意單字立刻跳聽；遇到卡住的長句可開啟 A–B 片段循環與 0.75x 慢速模式，並由 6 位美式/英式真人聲線陪練。',
    pills: ['逐字高亮掃描', '點單字即跳聽', 'A–B 片段循環', '0.75x / 0.9x / 1.0x'],
    tone: 'warm',
  },
  {
    id: 'scenes',
    badge: 'Step 3 / 3 · 圖像與記憶',
    title: '5 大 3D 場景圖 & 左右滑動閃卡',
    description:
      '在無塵室、量測機台、面板維修等 5 大 3D 場景中點擊 30 個互動熱點看圖認字，再搭配 SM-2 間隔重複閃卡，左右滑動就把高頻字彙記牢。',
    pills: ['5 大 3D 場景圖', '30 個互動熱點', 'SM-2 記憶曲線', '左右滑動閃卡'],
    tone: 'ok',
  },
];

export function BeginnerCoachTour({
  open,
  onClose,
  onComplete,
  onGo,
}: BeginnerCoachTourProps) {
  const { reduced } = useSafeMotion(motionTokens.distance.md);
  const [stepIdx, setStepIdx] = useState(0);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setStepIdx(0);
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const frame = window.requestAnimationFrame(() => {
      dialogRef.current?.focus();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const container = dialogRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (focusables.length === 0) {
          e.preventDefault();
          container.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey) {
          if (!active || active === first || active === container || !container.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || active === container || !container.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const current = TOUR_STEPS[stepIdx] ?? TOUR_STEPS[0];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  const renderStepIcon = (stepId: string) => {
    if (stepId === 'phonics') return <SparklesIcon size={22} active />;
    if (stepId === 'ktv') return <MicIcon size={22} active />;
    return <CompassIcon size={22} active />;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="coach-tour-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, y: motionTokens.distance.md, scale: motionTokens.scale.subtle }
            }
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={
              reduced
                ? { opacity: 0, transition: { duration: motionTokens.duration.instant } }
                : {
                    opacity: 0,
                    y: motionTokens.distance.sm,
                    scale: motionTokens.scale.subtle,
                    transition: {
                      duration: motionTokens.duration.fast,
                      ease: motionTokens.easing.sharp,
                    },
                  }
            }
            transition={reduced ? { duration: motionTokens.duration.fast } : springs.gentle}
            className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--ink)] outline-none"
          >
            {/* Header Row */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-xl border',
                    current.tone === 'warm'
                      ? 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm)]'
                      : current.tone === 'ok'
                        ? 'border-[var(--ok-border)] bg-[var(--ok-soft)] text-[var(--ok)]'
                        : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  )}
                >
                  {renderStepIcon(current.id)}
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold leading-tight text-[var(--ink-2)]">
                    {current.badge}
                  </span>
                  <h2
                    id={titleId}
                    className="text-lg font-bold leading-snug text-[var(--ink)]"
                  >
                    {current.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                aria-label="關閉導覽"
                onClick={onClose}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.96] motion-reduce:transition-none"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Step Progress Pills */}
            <div className="mt-4 flex items-center gap-2" role="tablist" aria-label="導覽步驟">
              {TOUR_STEPS.map((step, idx) => {
                const active = idx === stepIdx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStepIdx(idx)}
                    className={cn(
                      'inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums cursor-pointer transition-colors duration-150',
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--surface-tint)] text-[var(--ink-2)]'
                    )}
                  >
                    {idx + 1}/3
                  </button>
                );
              })}
            </div>

            {/* Step Body */}
            <div className="mt-4 rounded-[14px] bg-[var(--surface-tint)]/75 p-4">
              <p className="text-[15px] leading-relaxed text-[var(--ink)]">
                {current.description}
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2">
                {current.pills.map((pill) => (
                  <span
                    key={pill}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold leading-tight',
                      current.tone === 'warm'
                        ? 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm)]'
                        : current.tone === 'ok'
                          ? 'border-[var(--ok-border)] bg-[var(--ok-soft)] text-[var(--ok)]'
                          : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    )}
                  >
                    <LayersIcon size={13} />
                    <span>{pill}</span>
                  </span>
                ))}
              </div>

              {current.actionLabel && current.actionHash && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      const target = current.actionHash!;
                      onComplete();
                      onGo(target);
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--accent)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none"
                  >
                    <SparklesIcon size={16} active />
                    <span>{current.actionLabel}</span>
                    <ArrowRight className="size-4 shrink-0" />
                  </button>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink-2)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none"
              >
                略過
              </button>

              <div className="flex items-center gap-2">
                {!isFirst && (
                  <button
                    type="button"
                    onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none"
                  >
                    <ArrowLeft className="size-4 shrink-0" />
                    <span>上一步</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (isLast) {
                      onComplete();
                    } else {
                      setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
                    }
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none"
                >
                  <span>{isLast ? '開始學習' : '下一步'}</span>
                  {!isLast && <ArrowRight className="size-4 shrink-0" />}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
