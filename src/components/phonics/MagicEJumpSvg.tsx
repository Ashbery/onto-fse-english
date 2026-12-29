'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { audioEngine } from '@/lib/audio';
import { Button, Card, useAudioState } from '@/components/ui/primitives';
import { SparklesIcon, VolumeIcon } from '@/components/icons/AnimatedIcons';
import type { MagicEPair } from '@/lib/types';

function splitPairWord(pair: MagicEPair) {
  const tailLen = pair.vowel.length + pair.consonant.length;
  if (pair.shortWord.length >= tailLen) {
    return {
      prefix: pair.shortWord.slice(0, pair.shortWord.length - tailLen),
      vowel: pair.vowel,
      consonant: pair.consonant,
    };
  }
  return {
    prefix: '',
    vowel: pair.vowel,
    consonant: pair.consonant,
  };
}

export function MagicEJumpSvg({ pairs }: { pairs: MagicEPair[] }) {
  const { reduced } = useSafeMotion();
  const snap = useAudioState();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [magicOn, setMagicOn] = useState(true);

  const pair = pairs[selectedIdx] ?? pairs[0];
  const parts = useMemo(() => (pair ? splitPairWord(pair) : null), [pair]);

  if (!pair || !parts) return null;

  const currentWord = magicOn ? pair.longWord : pair.shortWord;
  const isPlaying = snap.activeId === pair.audioId;

  const handleSelectPair = (idx: number) => {
    setSelectedIdx(idx);
    const nextPair = pairs[idx];
    if (nextPair) {
      audioEngine.stop();
      audioEngine.play(
        nextPair.audioId,
        magicOn ? nextPair.longWord : nextPair.shortWord,
        false
      );
    }
  };

  const handleToggleMagic = () => {
    const next = !magicOn;
    setMagicOn(next);
    audioEngine.stop();
    audioEngine.play(pair.audioId, next ? pair.longWord : pair.shortWord, false);
  };

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="m-0 text-[16.5px] font-bold text-[var(--ink)] leading-snug">
            魔法 E 跨音跳躍實驗（Magic-E）
          </h2>
          <p className="text-[13px] text-[var(--ink-2)] leading-snug">
            字尾不發音的 e 會往前跳過子音，把前面母音變成字母本名長音！
          </p>
        </div>

        <Button
          type="button"
          data-magice-toggle
          aria-pressed={magicOn}
          variant={magicOn ? 'warm' : 'secondary'}
          size="sm"
          onClick={handleToggleMagic}
        >
          <SparklesIcon size={16} active={magicOn} />
          <span>{magicOn ? '加上魔法 E（長音）' : '無 E 短音'}</span>
        </Button>
      </div>

      {/* 7 Pair Selector Chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1" role="listbox" aria-label="選擇魔法 E 對照字">
        {pairs.map((p, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={p.audioId + p.shortWord}
              type="button"
              role="option"
              aria-selected={active}
              onClick={() => handleSelectPair(idx)}
              className={cn(
                'min-h-[44px] shrink-0 rounded-xl border px-3 py-2 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 active:scale-[0.97]',
                active
                  ? 'border-[var(--clover-vce-border)] bg-[var(--clover-vce-soft)] text-[var(--clover-vce-ink)]'
                  : 'border-[var(--border)] bg-[var(--surface-tint)] text-[var(--ink-2)]'
              )}
            >
              {p.shortWord} → {p.longWord}
            </button>
          );
        })}
      </div>

      {/* Visual Letter Stage + Animated Jump Arc */}
      <div className="flex flex-col items-center gap-2 rounded-[14px] bg-[var(--surface-tint)] px-3 py-4">
        <div className="w-full max-w-[300px]">
          <svg
            viewBox="0 0 300 72"
            className="w-full h-auto overflow-visible"
            aria-hidden="true"
          >
            {magicOn ? (
              <g>
                <motion.path
                  key={`${pair.shortWord}-arc`}
                  d="M 244 58 C 232 10, 146 10, 134 56"
                  fill="none"
                  stroke="var(--clover-vce-ink)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="6 4"
                  initial={{ pathLength: reduced ? 1 : 0, opacity: reduced ? 1 : 0.3 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: reduced ? motionTokens.duration.instant : motionTokens.duration.slow,
                    ease: motionTokens.easing.smooth,
                  }}
                />
                {/* Arrowhead landing on vowel */}
                <motion.path
                  key={`${pair.shortWord}-head`}
                  d="M 127 46 L 134 58 L 143 49"
                  fill="none"
                  stroke="var(--clover-vce-ink)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    delay: reduced ? 0 : 0.35,
                    duration: motionTokens.duration.fast,
                  }}
                />
                <text
                  x="190"
                  y="14"
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="var(--clover-vce-ink)"
                >
                  跨過 {parts.consonant} 施法！
                </text>
              </g>
            ) : (
              <text
                x="150"
                y="44"
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                fill="var(--clover-closed-ink)"
              >
                母音被 {parts.consonant} 關在門內 → 唸短音
              </text>
            )}
          </svg>
        </div>

        {/* Letter Tiles */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {parts.prefix && (
            <div className="flex min-h-[54px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 font-mono text-2xl font-bold text-[var(--ink)]">
              {parts.prefix}
            </div>
          )}

          {/* Vowel Tile: Closed Blue <-> Magic-E Gold */}
          <motion.div
            layout={!reduced}
            transition={springs.snappy}
            className="flex min-h-[54px] min-w-[50px] flex-col items-center justify-center rounded-xl border-2 px-3 py-1.5 font-mono"
            style={{
              backgroundColor: magicOn ? 'var(--clover-vce-soft)' : 'var(--clover-closed-soft)',
              borderColor: magicOn ? 'var(--clover-vce-border)' : 'var(--clover-closed-border)',
              color: magicOn ? 'var(--clover-vce-ink)' : 'var(--clover-closed-ink)',
            }}
          >
            <span className="text-2xl font-bold leading-tight">{parts.vowel}</span>
            <span className="text-[11px] font-semibold leading-tight">
              {magicOn ? '長音' : '短音'}
            </span>
          </motion.div>

          {/* Consonant Tile */}
          <div className="flex min-h-[54px] min-w-[46px] flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[var(--ink)]">
            <span className="text-2xl font-bold leading-tight">{parts.consonant}</span>
            <span className="text-[11px] font-medium text-[var(--ink-3)] leading-tight">子音</span>
          </div>

          {/* Trailing Silent Magic E */}
          {magicOn && (
            <motion.div
              key={`${pair.longWord}-e`}
              initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.72, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={reduced ? { duration: motionTokens.duration.fast } : springs.bouncy}
              className="flex min-h-[54px] min-w-[54px] flex-col items-center justify-center rounded-xl border-2 border-dashed px-2.5 py-1.5 font-mono"
              style={{
                backgroundColor: 'var(--clover-vce-soft)',
                borderColor: 'var(--clover-vce-border)',
                color: 'var(--clover-vce-ink)',
              }}
            >
              <span className="text-2xl font-bold leading-tight">e</span>
              <span className="text-[11px] font-bold leading-tight">靜音施法</span>
            </motion.div>
          )}
        </div>

        {/* Comparison Meaning & Audio */}
        <div className="mt-2 flex w-full flex-col gap-2 border-t border-[var(--border)] pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1 text-[14px]">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[16px] font-bold text-[var(--ink)]">
                {currentWord}
              </span>
              <span
                className="rounded-md px-2 py-0.5 text-xs font-semibold leading-snug"
                style={{
                  backgroundColor: magicOn ? 'var(--clover-vce-soft)' : 'var(--clover-closed-soft)',
                  color: magicOn ? 'var(--clover-vce-ink)' : 'var(--clover-closed-ink)',
                }}
              >
                {magicOn ? '長音' : '短音'}
              </span>
            </div>
            <p className="text-[13px] text-[var(--ink-2)] leading-snug">
              {magicOn ? pair.longZh : pair.shortZh}
            </p>
          </div>

          <Button
            type="button"
            variant={isPlaying ? 'primary' : 'soft'}
            size="sm"
            onClick={() => audioEngine.play(pair.audioId, currentWord, false)}
            className="shrink-0"
          >
            <VolumeIcon size={16} active={isPlaying} />
            <span>聽發音對比</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
