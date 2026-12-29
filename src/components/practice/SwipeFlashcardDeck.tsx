'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react';
import { cn } from '@/lib/utils';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { RotateCcwIcon } from '@/components/icons/AnimatedIcons';
import { AudioBar, Badge, Button, Card } from '@/components/ui/primitives';
import type { FlashcardItem } from '@/lib/types';

export function SwipeFlashcardDeck({
  card,
  dueCount,
  onGrade,
}: {
  card: FlashcardItem;
  dueCount: number;
  onGrade: (rating: 1 | 2 | 3 | 4) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const { reduced } = useSafeMotion();
  const dismissingRef = useRef(false);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const cardOpacity = useTransform(x, [-340, -160, 0, 160, 340], [0, 1, 1, 1, 0]);
  const leftStampOpacity = useTransform(x, [-105, -24], [1, 0]);
  const rightStampOpacity = useTransform(x, [24, 105], [0, 1]);
  const peekScale = useTransform(x, [-180, 0, 180], [0.99, 0.95, 0.99]);
  const peekOpacity = useTransform(x, [-180, 0, 180], [0.85, 0.5, 0.85]);

  useEffect(() => {
    dismissingRef.current = false;
    setFlipped(false);
    x.set(0);
  }, [card.id, x]);

  const commitSwipe = useCallback(
    (swipedRight: boolean) => {
      if (dismissingRef.current) return;
      dismissingRef.current = true;
      const rating = swipedRight ? 3 : 1;
      if (reduced) {
        onGrade(rating);
        return;
      }
      animate(x, swipedRight ? 360 : -360, {
        duration: motionTokens.duration.fast,
        ease: motionTokens.easing.sharp,
        onComplete: () => {
          onGrade(rating);
        },
      });
    },
    [onGrade, reduced, x]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (dismissingRef.current) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        commitSwipe(false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        commitSwipe(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commitSwipe]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (dismissingRef.current) return;
    const pastOffset = Math.abs(info.offset.x) > 95;
    const pastVelocity = Math.abs(info.velocity.x) > 480;
    if (pastOffset || pastVelocity) {
      const swipedRight = info.offset.x > 0 || (info.offset.x === 0 && info.velocity.x > 0);
      commitSwipe(swipedRight);
      return;
    }
    animate(x, 0, springs.release);
  };

  return (
    <div className="relative flex flex-col gap-3">
      {/* Subtle next-card peek layer underneath */}
      <div className="relative pt-11">
        {dueCount > 1 && (
          <motion.div
            aria-hidden="true"
            style={reduced ? undefined : { scale: peekScale, opacity: peekOpacity }}
            className="pointer-events-none absolute inset-x-3 top-[52px] -bottom-2 rounded-[20px] border border-[var(--border)] bg-[var(--surface-tint)]"
          />
        )}

        <motion.div
          key={card.id}
          drag={reduced ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.85}
          onDragEnd={handleDragEnd}
          style={reduced ? undefined : { x, rotate, opacity: cardOpacity }}
          className="relative touch-pan-y select-none"
        >
          {/* Swipe Decision Stamps */}
          {!reduced && (
            <>
              <motion.div
                aria-hidden="true"
                style={{ opacity: leftStampOpacity }}
                className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-20 rounded-full border-2 border-[var(--danger)] bg-[var(--danger-soft)] px-3.5 py-1.5 text-[14px] font-bold leading-tight text-[var(--danger)] shadow-md whitespace-nowrap"
              >
                ← 再複習
              </motion.div>
              <motion.div
                aria-hidden="true"
                style={{ opacity: rightStampOpacity }}
                className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-20 rounded-full border-2 border-[var(--ok)] bg-[var(--ok-soft)] px-3.5 py-1.5 text-[14px] font-bold leading-tight text-[var(--ok)] shadow-md whitespace-nowrap"
              >
                記住了 →
              </motion.div>
            </>
          )}

          {/* TRUE 3D Perspective-Flip Flashcard using shared CSS Grid cell */}
          <div style={{ perspective: '1100px' }}>
            <motion.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={springs.gentle}
              style={{ transformStyle: 'preserve-3d' }}
              className="grid"
            >
              {/* Front Face */}
              <Card
                style={{ backfaceVisibility: 'hidden' }}
                onClick={() => setFlipped(true)}
                className={cn(
                  'col-start-1 row-start-1 flex min-h-[264px] flex-col justify-between gap-4 cursor-pointer',
                  flipped && 'pointer-events-none'
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={card.layer === 'L3' ? 'warm' : 'accent'}>
                      W{card.week} · {card.layerName}
                    </Badge>
                    <Badge variant="default" className="font-mono tabular-nums">
                      待刷 {dueCount}
                    </Badge>
                  </div>

                  <div className="mt-4 text-[21px] font-semibold leading-snug text-[var(--ink)]">
                    {card.front}
                  </div>
                  <div className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ink-2)]">
                    {card.frontHint}
                  </div>

                  {card.audio && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="mt-2"
                    >
                      <AudioBar
                        audioId={card.audio}
                        fallbackText={card.front}
                        showLoop={false}
                        compact
                        label="聽發音"
                      />
                    </div>
                  )}
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFlipped(true);
                  }}
                >
                  <RotateCcwIcon size={16} active={false} />
                  <span>翻面看解答</span>
                </Button>
              </Card>

              {/* Back Face */}
              <Card
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                className={cn(
                  'col-start-1 row-start-1 flex min-h-[264px] flex-col justify-between gap-4 border-[var(--accent-border)]',
                  !flipped && 'pointer-events-none'
                )}
              >
                <div onClick={() => setFlipped(false)} className="cursor-pointer">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="ok">解答與記憶點</Badge>
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        setFlipped(false);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1 px-2 text-[12.5px] font-semibold text-[var(--accent)] cursor-pointer"
                    >
                      <RotateCcwIcon size={14} active={false} />
                      <span>翻回題目</span>
                    </button>
                  </div>
                  <div className="mt-2 text-[17px] font-semibold leading-snug text-[var(--ink)]">
                    {card.back}
                  </div>
                  <div className="mt-2 text-[13.5px] leading-relaxed text-[var(--ink-2)]">
                    {card.note}
                  </div>
                </div>

                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="grid grid-cols-2 gap-2"
                >
                  {(
                    [
                      [1, '再練（10分）', 'bg-[var(--danger-soft)] text-[var(--danger)] border border-[var(--danger-border)]'],
                      [2, '有點卡（半天）', 'bg-[var(--warm-soft)] text-[var(--warm)] border border-[var(--warm-border)]'],
                      [3, '記住（1–3天）', 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]'],
                      [4, '秒答（3–7天）', 'bg-[var(--ok-soft)] text-[var(--ok)] border border-[var(--ok-border)]'],
                    ] as const
                  ).map(([rating, lbl, tone]) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => {
                        if (dismissingRef.current) return;
                        onGrade(rating);
                      }}
                      className={cn(
                        'min-h-[44px] rounded-xl px-2.5 py-2 text-[13px] font-semibold leading-snug cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                        tone
                      )}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Swipe + Keyboard Parity Hint */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-[var(--ink-3)]">
        <span>左滑「再複習」 · 右滑「記住了」 · 點擊卡片翻面</span>
        <span className="font-mono">Space 翻面 · ← / → 評分</span>
      </div>
    </div>
  );
}
