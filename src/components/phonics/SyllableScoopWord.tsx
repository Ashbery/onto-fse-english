'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { audioEngine } from '@/lib/audio';
import { Button, useAudioState } from '@/components/ui/primitives';
import { VolumeIcon } from '@/components/icons/AnimatedIcons';
import type { CloverTypeId, ScoopSyllable } from '@/lib/types';

export const CLOVER_META: Record<
  CloverTypeId,
  { code: string; shortZh: string; nameZh: string; ink: string; soft: string; border: string }
> = {
  closed: {
    code: 'C',
    shortZh: '閉',
    nameZh: '閉音節（短音）',
    ink: 'var(--clover-closed-ink)',
    soft: 'var(--clover-closed-soft)',
    border: 'var(--clover-closed-border)',
  },
  cle: {
    code: 'L',
    shortZh: 'C-le',
    nameZh: '子音 + le',
    ink: 'var(--clover-cle-ink)',
    soft: 'var(--clover-cle-soft)',
    border: 'var(--clover-cle-border)',
  },
  open: {
    code: 'O',
    shortZh: '開',
    nameZh: '開音節（長音）',
    ink: 'var(--clover-open-ink)',
    soft: 'var(--clover-open-soft)',
    border: 'var(--clover-open-border)',
  },
  vowel_team: {
    code: 'V',
    shortZh: '雙母音',
    nameZh: '雙母音團隊',
    ink: 'var(--clover-vowel-ink)',
    soft: 'var(--clover-vowel-soft)',
    border: 'var(--clover-vowel-border)',
  },
  vce: {
    code: 'E',
    shortZh: '魔法E',
    nameZh: '魔法 E 音節',
    ink: 'var(--clover-vce-ink)',
    soft: 'var(--clover-vce-soft)',
    border: 'var(--clover-vce-border)',
  },
  bossy_r: {
    code: 'R',
    shortZh: 'R控',
    nameZh: 'R 控母音',
    ink: 'var(--clover-bossyr-ink)',
    soft: 'var(--clover-bossyr-soft)',
    border: 'var(--clover-bossyr-border)',
  },
  schwa: {
    code: '~',
    shortZh: '輕拍',
    nameZh: '弱化輕拍',
    ink: 'var(--clover-schwa-ink)',
    soft: 'var(--clover-schwa-soft)',
    border: 'var(--clover-schwa-border)',
  },
};

function classifySyllable(part: string, isStressed: boolean): CloverTypeId {
  const lower = part.toLowerCase().replace(/[^a-z]/g, '');
  if (!lower) return 'closed';
  if (/^[bcdfghjklmnpqrstvwxyz]+le$/.test(lower)) return 'cle';
  if (lower === 'tion' || lower === 'sion' || lower === 'ture') return 'schwa';
  if (!isStressed && /^(a|e|i|o|u|es|le)$/.test(lower)) return 'schwa';
  if (/[aeiou][bcdfghjklmnpqrstvwxyz]e$/.test(lower)) return 'vce';
  if (/(ar|er|ir|or|ur)/.test(lower)) return 'bossy_r';
  if (/(ea|ee|ai|ay|oa|oi|oy|ou|ow|ie|oo|au|eu)/.test(lower)) return 'vowel_team';
  if (/[aeiouy]$/.test(lower)) return 'open';
  return 'closed';
}

export function parseSyllablesToScoops(word: string, syllablesStr: string): ScoopSyllable[] {
  const raw = (syllablesStr || word || '').trim();
  if (!raw) return [];
  const parts = raw
    .split(/\s*[·・]\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  return parts.map((part) => {
    const lettersOnly = part.replace(/[^a-zA-Z]/g, '');
    const isStressed =
      lettersOnly.length > 0 &&
      lettersOnly === lettersOnly.toUpperCase() &&
      /[A-Z]/.test(lettersOnly);
    const clover = classifySyllable(part, isStressed);
    return {
      text: part.toLowerCase(),
      clover,
      ...(isStressed ? { stressed: true } : {}),
    };
  });
}

export function SyllableScoopWord({
  word,
  syllables,
  audioId,
  zh,
  compact = false,
  showLegend = false,
  hideWordTitle = false,
  className,
}: {
  word: string;
  syllables: ScoopSyllable[];
  audioId?: string;
  zh?: string;
  compact?: boolean;
  showLegend?: boolean;
  hideWordTitle?: boolean;
  className?: string;
}) {
  const { reduced } = useSafeMotion();
  const snap = useAudioState();
  const [selectedBeat, setSelectedBeat] = useState<number | null>(null);
  const [sweepBeat, setSweepBeat] = useState<number | null>(null);
  const [sweepRunId, setSweepRunId] = useState(0);
  const timerIdsRef = useRef<number[]>([]);

  const clearTimers = () => {
    timerIdsRef.current.forEach((id) => window.clearTimeout(id));
    timerIdsRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    setSelectedBeat(null);
    setSweepBeat(null);
    return () => clearTimers();
  }, [word]);

  const isPlaying = Boolean(audioId && snap.activeId === audioId);

  const handleScoopPlay = () => {
    clearTimers();
    if (audioId) {
      audioEngine.play(audioId, word, false);
    } else {
      audioEngine.speakText(word);
    }
    if (syllables.length === 0) return;

    setSweepRunId((n) => n + 1);
    const stepMs = reduced ? 90 : 280;
    syllables.forEach((_, idx) => {
      const id = window.setTimeout(() => {
        setSweepBeat(idx);
      }, idx * stepMs);
      timerIdsRef.current.push(id);
    });
    const endId = window.setTimeout(() => {
      setSweepBeat(null);
    }, syllables.length * stepMs + 550);
    timerIdsRef.current.push(endId);
  };

  const activeTipSyllable =
    selectedBeat !== null ? syllables[selectedBeat] : null;

  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-[14px] bg-[var(--surface-tint)]/65',
        compact ? 'p-3' : 'p-4',
        className
      )}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          {hideWordTitle ? (
            <span className="text-[12.5px] font-semibold text-[var(--ink-2)] leading-snug">
              CLOVER 音節畫弧（點任一拍檢視規則）
            </span>
          ) : (
            <div className="flex flex-wrap items-baseline gap-2">
              <span
                className={cn(
                  'font-bold text-[var(--ink)] leading-snug',
                  compact ? 'text-[17px]' : 'text-[20px]'
                )}
              >
                {word}
              </span>
              {zh && (
                <span className="text-[13px] font-medium text-[var(--ink-2)] leading-snug">
                  {zh}
                </span>
              )}
            </div>
          )}
        </div>

        <Button
          type="button"
          data-scoop-play
          variant={isPlaying || sweepBeat !== null ? 'primary' : 'soft'}
          size="sm"
          onClick={handleScoopPlay}
        >
          <VolumeIcon size={16} active={isPlaying || sweepBeat !== null} />
          <span>逐拍畫弧朗讀</span>
        </Button>
      </div>

      {/* Syllable Tiles + Hand-drawn Curved Scoop Arcs */}
      <div className="flex flex-wrap items-end gap-2 pt-3">
        {syllables.map((s, idx) => {
          const meta = CLOVER_META[s.clover] ?? CLOVER_META.closed;
          const isSelected = selectedBeat === idx;
          const isSwept = sweepBeat === idx;
          const isArcDrawn = sweepBeat === null || idx <= sweepBeat;

          return (
            <motion.button
              key={`${word}-${idx}-${s.text}`}
              type="button"
              onClick={() => setSelectedBeat(isSelected ? null : idx)}
              animate={
                isSwept && !reduced
                  ? { y: -4, scale: motionTokens.scale.pop }
                  : { y: 0, scale: 1 }
              }
              whileTap={reduced ? undefined : { scale: motionTokens.scale.press }}
              transition={reduced ? { duration: motionTokens.duration.fast } : springs.bouncy}
              aria-pressed={isSelected}
              className={cn(
                'relative flex min-h-[44px] flex-col items-center rounded-xl px-1.5 pt-1.5 pb-1 cursor-pointer transition-colors duration-150',
                compact ? 'min-w-[54px]' : 'min-w-[66px]'
              )}
            >
              {/* Elevated Primary Stress Star Badge */}
              {s.stressed && (
                <span
                  className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border px-1.5 py-0.5 text-[11px] font-bold whitespace-nowrap leading-tight"
                  style={{
                    backgroundColor: meta.ink,
                    borderColor: meta.ink,
                    color: 'var(--surface)',
                  }}
                >
                  主重音 ★
                </span>
              )}

              {/* Real-Spelling Syllable Tile */}
              <span
                className={cn(
                  'flex w-full items-center justify-center rounded-xl border-2 font-mono font-bold leading-snug',
                  compact ? 'px-2.5 py-1.5 text-[16px]' : 'px-3 py-2 text-[19px]',
                  isSelected || isSwept ? 'ring-2 ring-offset-1' : ''
                )}
                style={{
                  backgroundColor: meta.soft,
                  borderColor: isSelected || isSwept ? meta.ink : meta.border,
                  color: meta.ink,
                }}
              >
                {s.text}
              </span>

              {/* Curved Hand-Drawn SVG Scoop Arc */}
              <svg
                viewBox="0 0 100 22"
                className="mt-0.5 w-full h-[18px] overflow-visible"
                aria-hidden="true"
              >
                <motion.path
                  key={`${word}-arc-${idx}-${sweepRunId}`}
                  d="M 6 4 Q 50 22 94 4"
                  fill="none"
                  stroke={meta.ink}
                  strokeWidth={s.stressed ? 4 : 3}
                  strokeLinecap="round"
                  initial={{ pathLength: sweepBeat !== null && !reduced ? 0 : 1 }}
                  animate={{ pathLength: isArcDrawn ? 1 : 0.15 }}
                  transition={{
                    duration: reduced
                      ? motionTokens.duration.instant
                      : motionTokens.duration.fast,
                    ease: motionTokens.easing.smooth,
                  }}
                />
              </svg>

              {/* Compact CLOVER Tag */}
              <span
                className="rounded-md px-1.5 py-0.5 text-[11px] font-bold whitespace-nowrap leading-tight"
                style={{
                  backgroundColor: meta.soft,
                  color: meta.ink,
                }}
              >
                {meta.shortZh}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Tapped Beat Tip */}
      {activeTipSyllable && activeTipSyllable.tipZh && (
        <div
          className="rounded-xl border px-3 py-2 text-[13px] font-medium leading-snug"
          style={{
            backgroundColor: CLOVER_META[activeTipSyllable.clover].soft,
            borderColor: CLOVER_META[activeTipSyllable.clover].border,
            color: 'var(--ink)',
          }}
        >
          <span
            className="mr-2 font-mono font-bold"
            style={{ color: CLOVER_META[activeTipSyllable.clover].ink }}
          >
            [{activeTipSyllable.text}]
          </span>
          {activeTipSyllable.tipZh}
        </div>
      )}

      {/* Optional CLOVER Legend */}
      {showLegend && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-2.5">
          {(Object.keys(CLOVER_META) as CloverTypeId[]).map((key) => {
            const m = CLOVER_META[key];
            return (
              <span
                key={key}
                className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-tight"
                style={{
                  backgroundColor: m.soft,
                  borderColor: m.border,
                  color: m.ink,
                }}
              >
                <span>{m.code}</span>
                <span>{m.shortZh}</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
