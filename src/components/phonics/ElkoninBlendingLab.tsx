'use client';

import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'motion/react';
import { cn } from '@/lib/utils';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { audioEngine } from '@/lib/audio';
import { Button, Card, useAudioState } from '@/components/ui/primitives';
import { CheckIcon, PlayIcon, SparklesIcon, VolumeIcon } from '@/components/icons/AnimatedIcons';
import type { ElkoninBox, ElkoninWord } from '@/lib/types';

function getBoxStyle(box: ElkoninBox) {
  if (box.type === 'silent' || box.silent) {
    return {
      bg: 'var(--clover-schwa-soft)',
      border: 'var(--clover-schwa-border)',
      ink: 'var(--clover-schwa-ink)',
      tag: '靜音',
      dashed: true,
    };
  }
  switch (box.type) {
    case 'vowel':
      return {
        bg: 'var(--clover-open-soft)',
        border: 'var(--clover-open-border)',
        ink: 'var(--clover-open-ink)',
        tag: '母音',
        dashed: false,
      };
    case 'digraph':
      return {
        bg: 'var(--clover-vowel-soft)',
        border: 'var(--clover-vowel-border)',
        ink: 'var(--clover-vowel-ink)',
        tag: '雙字母',
        dashed: false,
      };
    case 'bossy_r':
      return {
        bg: 'var(--clover-bossyr-soft)',
        border: 'var(--clover-bossyr-border)',
        ink: 'var(--clover-bossyr-ink)',
        tag: 'R控',
        dashed: false,
      };
    default:
      return {
        bg: 'var(--clover-closed-soft)',
        border: 'var(--clover-closed-border)',
        ink: 'var(--clover-closed-ink)',
        tag: '子音',
        dashed: false,
      };
  }
}

export function ElkoninBlendingLab({ words }: { words: ElkoninWord[] }) {
  const { reduced } = useSafeMotion();
  const snap = useAudioState();
  const [selectedWordId, setSelectedWordId] = useState(words[0]?.id ?? '');
  const [activeBoxIdx, setActiveBoxIdx] = useState<number | null>(0);
  const [litIdx, setLitIdx] = useState<number>(-1);
  const [blendSuccess, setBlendSuccess] = useState(false);
  const [isAutoBlending, setIsAutoBlending] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const triggeredThisDragRef = useRef(false);
  const autoTimersRef = useRef<number[]>([]);

  const word = words.find((w) => w.id === selectedWordId) ?? words[0];

  const clearAutoTimers = () => {
    autoTimersRef.current.forEach((t) => window.clearTimeout(t));
    autoTimersRef.current = [];
  };

  useEffect(() => {
    clearAutoTimers();
    x.set(0);
    setLitIdx(-1);
    setBlendSuccess(false);
    setIsAutoBlending(false);
    setActiveBoxIdx(0);
    triggeredThisDragRef.current = false;
    return () => clearAutoTimers();
  }, [selectedWordId, x]);

  if (!word) return null;

  const isPlaying = snap.activeId === word.audioId;

  const getMaxTravel = () => {
    const el = trackRef.current;
    if (!el) return 220;
    return Math.max(120, el.clientWidth - 56);
  };

  const handleTapBox = (idx: number) => {
    setActiveBoxIdx(idx);
    setLitIdx(idx);
  };

  const triggerBlendWin = () => {
    setBlendSuccess(true);
    setLitIdx(word.boxes.length - 1);
    audioEngine.play(word.audioId, word.word, false);
  };

  const handleDrag = () => {
    const maxTravel = getMaxTravel();
    const progress = Math.max(0, Math.min(1, x.get() / maxTravel));
    const count = word.boxes.length;
    const currentLit = Math.min(count - 1, Math.floor(progress * count));
    setLitIdx(progress > 0.04 ? currentLit : -1);

    if (progress >= 0.85 && !triggeredThisDragRef.current) {
      triggeredThisDragRef.current = true;
      triggerBlendWin();
    }
  };

  const handleDragEnd = () => {
    triggeredThisDragRef.current = false;
    if (reduced) {
      x.set(0);
      return;
    }
    animate(x, 0, {
      ...springs.release,
      onComplete: () => {
        if (!isAutoBlending) {
          setLitIdx(-1);
        }
      },
    });
  };

  const handleAutoBlend = () => {
    if (isAutoBlending) return;
    clearAutoTimers();
    setIsAutoBlending(true);
    setBlendSuccess(false);
    setActiveBoxIdx(null);

    const maxTravel = getMaxTravel();
    const count = word.boxes.length;

    if (reduced) {
      word.boxes.forEach((_, idx) => {
        const t = window.setTimeout(() => setLitIdx(idx), idx * 140);
        autoTimersRef.current.push(t);
      });
      const finishT = window.setTimeout(() => {
        triggerBlendWin();
        setIsAutoBlending(false);
      }, count * 140 + 80);
      autoTimersRef.current.push(finishT);
      return;
    }

    x.set(0);
    const controls = animate(x, maxTravel, {
      duration: Math.max(0.85, count * 0.24),
      ease: motionTokens.easing.smooth,
      onUpdate: (latest) => {
        const p = Math.max(0, Math.min(1, latest / maxTravel));
        setLitIdx(Math.min(count - 1, Math.floor(p * count)));
      },
      onComplete: () => {
        triggerBlendWin();
        animate(x, 0, {
          ...springs.release,
          onComplete: () => {
            setIsAutoBlending(false);
          },
        });
      },
    });

    return () => controls.stop();
  };

  const activeBox =
    activeBoxIdx !== null ? word.boxes[activeBoxIdx] : undefined;

  const handlePuckKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const count = word.boxes.length;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIdx = Math.min(count - 1, litIdx + 1);
      setActiveBoxIdx(nextIdx);
      setLitIdx(nextIdx);
      const maxTravel = getMaxTravel();
      const targetX = count > 0 ? ((nextIdx + 1) / count) * maxTravel : maxTravel;
      if (!reduced) {
        animate(x, targetX, springs.snappy);
      }
      if (nextIdx >= count - 1) {
        triggerBlendWin();
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIdx = Math.max(-1, litIdx - 1);
      setLitIdx(prevIdx);
      setActiveBoxIdx(prevIdx >= 0 ? prevIdx : 0);
      setBlendSuccess(false);
      const maxTravel = getMaxTravel();
      const targetX = prevIdx >= 0 ? ((prevIdx + 1) / count) * maxTravel : 0;
      if (!reduced) {
        animate(x, targetX, springs.snappy);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAutoBlend();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 16 Word Selector Chips */}
      <div
        role="listbox"
        aria-label="選擇推音格練習單字"
        className="flex gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {words.map((w) => {
          const active = w.id === word.id;
          return (
            <button
              key={w.id}
              type="button"
              role="option"
              aria-selected={active}
              onClick={() => setSelectedWordId(w.id)}
              className={cn(
                'min-h-[44px] shrink-0 rounded-xl border px-3 py-2 text-[14px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 active:scale-[0.97]',
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
              )}
            >
              {w.word}
            </button>
          );
        })}
      </div>

      {/* Main Elkonin Card */}
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="m-0 font-mono text-[22px] font-bold text-[var(--ink)] leading-snug">
              {word.word}
            </h2>
            <span className="text-[14px] font-medium text-[var(--ink-2)] leading-snug">
              {word.zh}
            </span>
          </div>

          <Button
            type="button"
            variant={isPlaying ? 'primary' : 'soft'}
            size="sm"
            onClick={() => audioEngine.play(word.audioId, word.word, false)}
          >
            <VolumeIcon size={16} active={isPlaying} />
            <span>聽全字發音</span>
          </Button>
        </div>

        {/* N Elkonin Sound Boxes */}
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${word.boxes.length}, minmax(0, 1fr))`,
          }}
        >
          {word.boxes.map((box, idx) => {
            const style = getBoxStyle(box);
            const isTapped = activeBoxIdx === idx;
            const isLit = litIdx >= idx || blendSuccess;

            return (
              <motion.button
                key={`${word.id}-box-${idx}`}
                type="button"
                onClick={() => handleTapBox(idx)}
                animate={
                  (isTapped || isLit) && !reduced
                    ? { y: -5, scale: motionTokens.scale.pop }
                    : { y: 0, scale: 1 }
                }
                whileTap={reduced ? undefined : { scale: motionTokens.scale.press }}
                transition={reduced ? { duration: motionTokens.duration.fast } : springs.bouncy}
                aria-pressed={isTapped}
                className={cn(
                  'flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-2 cursor-pointer transition-opacity duration-150',
                  style.dashed ? 'border-dashed opacity-75' : '',
                  isLit ? 'ring-2 ring-[var(--accent)] ring-offset-1' : ''
                )}
                style={{
                  backgroundColor: style.bg,
                  borderColor: isLit ? 'var(--accent)' : style.border,
                  color: style.ink,
                }}
              >
                <span className="font-mono text-[22px] font-bold leading-tight">
                  {box.letters}
                </span>
                <span className="rounded-md bg-[var(--surface)]/80 px-1.5 py-0.5 text-[11px] font-bold leading-tight">
                  {style.tag}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Sound Cue Card for Tapped Box */}
        {activeBox && (
          <div className="flex items-center gap-2 rounded-[12px] bg-[var(--surface-tint)] px-3.5 py-2.5 text-[14px] text-[var(--ink)] leading-snug">
            <span className="rounded-md bg-[var(--surface)] px-2 py-0.5 font-mono font-bold text-[var(--accent)]">
              {activeBox.letters}
            </span>
            <span>{activeBox.soundCueZh}</span>
          </div>
        )}

        {/* Continuous Finger-Slide Blending Track */}
        <div className="flex flex-col gap-2.5 rounded-[14px] bg-[var(--surface-tint)] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[var(--ink-2)] leading-snug">
              手指往右滑動推音，或點一鍵自動拼讀
            </span>
            {blendSuccess && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ok-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--ok)] leading-snug">
                <CheckIcon size={14} active />
                <span>拼讀完成！</span>
              </span>
            )}
          </div>

          <div
            ref={trackRef}
            style={{ touchAction: 'pan-y' }}
            className="relative flex h-14 w-full items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 select-none"
          >
            {/* Background guide text */}
            <div className="pointer-events-none flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[var(--ink-3)]">
              <span>按住滑塊往右推 → 串聯全字發音</span>
            </div>

            {/* Draggable Puck */}
            <motion.div
              data-elkonin-puck
              drag="x"
              dragConstraints={trackRef}
              dragElastic={0.04}
              dragMomentum={false}
              style={{ x }}
              onDrag={handleDrag}
              onDragEnd={handleDragEnd}
              onKeyDown={handlePuckKeyDown}
              whileDrag={reduced ? undefined : { scale: motionTokens.scale.pop }}
              role="slider"
              aria-label="往右滑動推音完成單字拼讀"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={blendSuccess ? 100 : Math.max(0, Math.round(((litIdx + 1) / word.boxes.length) * 100))}
              tabIndex={0}
              className="absolute left-1 top-1 z-10 flex size-12 min-h-[44px] min-w-[44px] cursor-grab items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] active:cursor-grabbing"
            >
              <SparklesIcon size={18} active={blendSuccess || litIdx >= 0} />
            </motion.div>
          </div>

          {/* WCAG 2.2 Single-Pointer Auto-Blend Button */}
          <Button
            type="button"
            data-elkonin-autoblend
            variant={isAutoBlending ? 'primary' : 'soft'}
            size="default"
            onClick={handleAutoBlend}
            disabled={isAutoBlending}
            className="w-full"
          >
            <PlayIcon size={16} active={isAutoBlending} />
            <span>{isAutoBlending ? '自動推音串聯中…' : '一鍵自動推音拼讀（免滑動）'}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
