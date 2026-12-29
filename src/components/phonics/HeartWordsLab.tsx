'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion, useVisibilityPause } from '@/hooks/use-safe-motion';
import { audioEngine, celebrateWin } from '@/lib/audio';
import { Button, Card, useAudioState } from '@/components/ui/primitives';
import { CheckIcon, HeartIcon, RotateCcwIcon, VolumeIcon } from '@/components/icons/AnimatedIcons';
import type { HeartWordEntry } from '@/lib/types';

export function HeartWordsLab({ words }: { words: HeartWordEntry[] }) {
  const { reduced } = useSafeMotion();
  const paused = useVisibilityPause();
  const snap = useAudioState();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [selectedPartIdx, setSelectedPartIdx] = useState<number | null>(null);
  const [quizMode, setQuizMode] = useState(false);
  const [pickedChoice, setPickedChoice] = useState<string | null>(null);
  const [quizPassed, setQuizPassed] = useState(false);

  const word = words[selectedIdx] ?? words[0];

  useEffect(() => {
    setSelectedPartIdx(null);
    setPickedChoice(null);
    setQuizPassed(false);
  }, [selectedIdx, quizMode]);

  if (!word) return null;

  const isPlaying = snap.activeId === word.audioId;
  const activePart =
    selectedPartIdx !== null ? word.parts[selectedPartIdx] : undefined;

  const handlePickChoice = (choice: string) => {
    setPickedChoice(choice);
    if (choice.toLowerCase() === word.word.toLowerCase()) {
      setQuizPassed(true);
      celebrateWin();
      audioEngine.play(word.audioId, word.word, false);
    }
  };

  const handleNextWord = () => {
    setSelectedIdx((i) => (i + 1) % words.length);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 12 Heart Word Selector Pills */}
      <div
        role="listbox"
        aria-label="選擇愛心例外字"
        className="flex gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {words.map((w, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={w.word}
              type="button"
              role="option"
              aria-selected={active}
              onClick={() => setSelectedIdx(idx)}
              className={cn(
                'inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 active:scale-[0.97]',
                active
                  ? 'border-[var(--clover-heart-border)] bg-[var(--clover-heart-soft)] text-[var(--clover-heart-ink)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
              )}
            >
              <HeartIcon size={14} active={active} />
              <span>{quizMode && active && !quizPassed ? `第 ${idx + 1} 題` : w.word}</span>
            </button>
          );
        })}
      </div>

      {/* Spotlight Card */}
      <Card className="flex flex-col gap-4">
        {/* Top Row: Word + Zh + Quiz Mode Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="m-0 font-mono text-[22px] font-bold text-[var(--ink)] leading-snug">
              {quizMode && !quizPassed ? '遮住愛心測驗中' : word.word}
            </h2>
            <span className="text-[14px] font-medium text-[var(--ink-2)] leading-snug">
              {word.zh}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={isPlaying ? 'primary' : 'soft'}
              size="sm"
              onClick={() => audioEngine.play(word.audioId, word.word, false)}
            >
              <VolumeIcon size={16} active={isPlaying} />
              <span>聽發音</span>
            </Button>

            <Button
              type="button"
              data-heart-quiz-toggle
              aria-pressed={quizMode}
              variant={quizMode ? 'warm' : 'secondary'}
              size="sm"
              onClick={() => setQuizMode((v) => !v)}
            >
              {quizMode ? (
                <>
                  <RotateCcwIcon size={15} />
                  <span>回到圖解</span>
                </>
              ) : (
                <>
                  <HeartIcon size={15} active />
                  <span>遮住愛心自測</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Orthographic Grapheme Tiles */}
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-[14px] bg-[var(--surface-tint)] px-3 py-5">
          {word.parts.map((part, idx) => {
            const isHeart = Boolean(part.heart);
            const isSelected = selectedPartIdx === idx;
            const masked = quizMode && isHeart && !quizPassed;

            return (
              <motion.button
                key={`${word.word}-part-${idx}`}
                type="button"
                onClick={() => setSelectedPartIdx(isSelected ? null : idx)}
                whileTap={reduced ? undefined : { scale: motionTokens.scale.press }}
                animate={
                  masked && !paused
                    ? { scale: [1, 1.03, 1] }
                    : { scale: 1 }
                }
                transition={
                  masked && !paused
                    ? { duration: 1.4, repeat: Infinity, ease: motionTokens.easing.smooth }
                    : springs.bouncy
                }
                className={cn(
                  'relative flex min-h-[68px] min-w-[56px] flex-col items-center justify-center gap-1 rounded-2xl border-2 px-3 py-2 cursor-pointer',
                  isSelected ? 'ring-2 ring-offset-1' : ''
                )}
                style={
                  isHeart
                    ? {
                        backgroundColor: 'var(--clover-heart-soft)',
                        borderColor: 'var(--clover-heart-border)',
                        color: 'var(--clover-heart-ink)',
                      }
                    : {
                        backgroundColor: 'var(--ok-soft)',
                        borderColor: 'var(--ok-border)',
                        color: 'var(--ok)',
                      }
                }
              >
                {isHeart && (
                  <span className="absolute -top-2.5 right-1 rounded-full bg-[var(--surface)] p-0.5 border border-[var(--clover-heart-border)]">
                    <HeartIcon size={13} active />
                  </span>
                )}

                <span className="font-mono text-[22px] font-bold leading-tight">
                  {masked ? '?' : part.text}
                </span>
                <span className="text-[11px] font-bold leading-tight">
                  {isHeart ? (masked ? '猜拼法' : '愛心記') : '照規則'}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Part Hint OR Full Explanation */}
        {activePart && (!quizMode || quizPassed) && (
          <div
            className="rounded-xl border px-3.5 py-2.5 text-[14px] leading-snug"
            style={
              activePart.heart
                ? {
                    backgroundColor: 'var(--clover-heart-soft)',
                    borderColor: 'var(--clover-heart-border)',
                    color: 'var(--ink)',
                  }
                : {
                    backgroundColor: 'var(--ok-soft)',
                    borderColor: 'var(--ok-border)',
                    color: 'var(--ink)',
                  }
            }
          >
            <span className="mr-2 font-mono font-bold">[{activePart.text}]</span>
            {activePart.hintZh}
          </div>
        )}

        {(!quizMode || quizPassed) && (
          <div className="rounded-[12px] bg-[var(--surface-tint)] px-3.5 py-3 text-[14px] text-[var(--ink-2)] leading-relaxed">
            <strong className="font-semibold text-[var(--ink)]">為什麼要這樣記：</strong>
            {word.reasonZh}
          </div>
        )}

        {/* Quiz Mode Choices */}
        {quizMode && (
          <div className="flex flex-col gap-3 rounded-[14px] bg-[var(--clover-heart-soft)] p-4">
            <p className="text-[14px] font-semibold text-[var(--ink)] leading-snug">
              先聽發音與中文意思（{word.zh}），再選出正確的英文拼寫：
            </p>

            <div className="grid gap-2 sm:grid-cols-3">
              {word.quizChoices.map((choice) => {
                const picked = pickedChoice === choice;
                const isCorrect = choice.toLowerCase() === word.word.toLowerCase();
                const showOk = picked && isCorrect;
                const showErr = picked && !isCorrect;

                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => handlePickChoice(choice)}
                    className={cn(
                      'flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 px-3 py-2 font-mono text-[16px] font-bold cursor-pointer transition-transform duration-100 active:scale-[0.97]',
                      showOk
                        ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                        : showErr
                          ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'
                    )}
                  >
                    {showOk && <CheckIcon size={16} active />}
                    <span>{choice}</span>
                  </button>
                );
              })}
            </div>

            {pickedChoice && !quizPassed && (
              <p className="text-[13px] font-semibold text-[var(--danger)] leading-snug">
                差一點！再聽一次發音，注意紅心那一段不照規則的拼法。
              </p>
            )}

            {quizPassed && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[var(--ok)] leading-snug">
                  <CheckIcon size={16} active />
                  <span>答對了！完全記住 {word.word} 的愛心拼法！</span>
                </span>
                <Button type="button" variant="ok" size="sm" onClick={handleNextWord}>
                  <span>練下一個愛心字</span>
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
