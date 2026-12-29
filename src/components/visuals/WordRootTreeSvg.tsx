'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { audioEngine } from '@/lib/audio';
import { Button, Card, useAudioState } from '@/components/ui/primitives';
import { VolumeIcon } from '@/components/icons/AnimatedIcons';
import type { MemoryData } from '@/lib/types';

interface MorphemeWordSpec {
  word: string;
  zh: string;
  audioId: string;
  prefix?: { text: string; zh: string };
  root: { text: string; zh: string };
  suffix?: { text: string; zh: string };
  matchRootPart: string;
}

const FSE_ROOT_WORDS: MorphemeWordSpec[] = [
  {
    word: 'repeatability',
    zh: '量測重複性',
    audioId: 'w05_v10_word',
    prefix: { text: 're-', zh: '再一次' },
    root: { text: 'peat', zh: '重複動作' },
    suffix: { text: '-ability', zh: '可…的性質' },
    matchRootPart: 're-',
  },
  {
    word: 'installation',
    zh: '裝機、安裝設備',
    audioId: 'w01_v01_word',
    prefix: { text: 'in-', zh: '裝入到位' },
    root: { text: 'stall', zh: '放置定位' },
    suffix: { text: '-ation', zh: '動作名詞' },
    matchRootPart: '-tion / -sion',
  },
  {
    word: 'calibration',
    zh: '校正、對準基準',
    audioId: 'w01_v05_word',
    root: { text: 'calibr', zh: '量測基準刻度' },
    suffix: { text: '-ation', zh: '動作或狀態' },
    matchRootPart: '-tion / -sion',
  },
  {
    word: 'interlock',
    zh: '安全連鎖開關',
    audioId: 'w02_v11_word',
    prefix: { text: 'inter-', zh: '互相、之間' },
    root: { text: 'lock', zh: '鎖定防護' },
    matchRootPart: 'inter-',
  },
  {
    word: 'preventive',
    zh: '預防性的（PM）',
    audioId: 'ph_d_preventive',
    prefix: { text: 'pre-', zh: '事前、預先' },
    root: { text: 'vent', zh: '攔阻發生' },
    suffix: { text: '-ive', zh: '具…性質的' },
    matchRootPart: 'pre-',
  },
  {
    word: 'alignment',
    zh: '對位、校準對齊',
    audioId: 'w04_v02_word',
    prefix: { text: 'a-', zh: '朝向、使成為' },
    root: { text: 'lign', zh: '對準一直線' },
    suffix: { text: '-ment', zh: '動作結果' },
    matchRootPart: '-ment',
  },
];

export function WordRootTreeSvg({ roots }: { roots: MemoryData['roots'] }) {
  const { reduced } = useSafeMotion();
  const snap = useAudioState();
  const [selectedIdx, setSelectedIdx] = useState(0);

  const item = FSE_ROOT_WORDS[selectedIdx] ?? FSE_ROOT_WORDS[0];
  const matchedRoot = roots.find((r) => r.part === item.matchRootPart);
  const isPlaying = snap.activeId === item.audioId;

  const blocks = [
    item.prefix ? { kind: '字首', ...item.prefix, tone: 'open' as const } : null,
    { kind: '詞根', ...item.root, tone: 'closed' as const },
    item.suffix ? { kind: '字尾', ...item.suffix, tone: 'vce' as const } : null,
  ].filter(Boolean) as { kind: string; text: string; zh: string; tone: 'open' | 'closed' | 'vce' }[];

  const handleSelect = (idx: number) => {
    setSelectedIdx(idx);
    const chosen = FSE_ROOT_WORDS[idx];
    if (chosen) {
      audioEngine.play(chosen.audioId, chosen.word, false);
    }
  };

  // X positions for 2 or 3 Lego branches in viewBox="0 0 360 110"
  const xAnchors = blocks.length === 2 ? [108, 252] : [64, 180, 296];

  return (
    <Card className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[16px] font-bold text-[var(--ink)] leading-snug">
            字根積木組裝樹（點擊字卡立刻發音）
          </h2>
          <p className="text-[13px] text-[var(--ink-2)] leading-snug">
            拆成「字首 + 主詞根 + 字尾」3 塊積木，長單字一次就記住
          </p>
        </div>

        <Button
          type="button"
          variant={isPlaying ? 'primary' : 'soft'}
          size="sm"
          onClick={() => audioEngine.play(item.audioId, item.word, false)}
        >
          <VolumeIcon size={16} active={isPlaying} />
          <span>聽組合發音</span>
        </Button>
      </div>

      {/* 6 FSE Word Chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1" role="listbox" aria-label="選擇字根組裝單字">
        {FSE_ROOT_WORDS.map((w, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={w.word}
              type="button"
              role="option"
              aria-selected={active}
              onClick={() => handleSelect(idx)}
              className={cn(
                'min-h-[44px] shrink-0 rounded-xl border px-3 py-2 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 active:scale-[0.97]',
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface-tint)] text-[var(--ink-2)]'
              )}
            >
              {w.word}
            </button>
          );
        })}
      </div>

      {/* Lego Blocks + Animated SVG Connector Branches */}
      <div className="flex flex-col items-center rounded-[14px] bg-[var(--surface-tint)] p-3.5">
        <div
          className={cn(
            'grid w-full max-w-[360px] gap-2',
            blocks.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
          )}
        >
          {blocks.map((b) => {
            const palette =
              b.tone === 'open'
                ? {
                    bg: 'var(--clover-open-soft)',
                    ink: 'var(--clover-open-ink)',
                  }
                : b.tone === 'vce'
                  ? {
                      bg: 'var(--clover-vce-soft)',
                      ink: 'var(--clover-vce-ink)',
                    }
                  : {
                      bg: 'var(--clover-closed-soft)',
                      ink: 'var(--clover-closed-ink)',
                    };

            return (
              <motion.div
                key={`${item.word}-${b.kind}-${b.text}`}
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reduced ? { duration: motionTokens.duration.fast } : springs.snappy}
                className="flex flex-col items-center rounded-[12px] px-2 py-2.5 text-center"
                style={{
                  backgroundColor: palette.bg,
                }}
              >
                <span className="text-[11px] font-bold leading-tight" style={{ color: palette.ink }}>
                  {b.kind}
                </span>
                <span
                  className="font-mono text-[13px] sm:text-[15px] font-bold leading-snug whitespace-nowrap"
                  style={{ color: palette.ink }}
                >
                  {b.text}
                </span>
                <span className="text-[12px] font-medium text-[var(--ink-2)] leading-snug">
                  {b.zh}
                </span>
              </motion.div>
            );
          })}
        </div>

        {/* Animated SVG Connector Diagram (viewBox="0 0 360 110") */}
        <svg
          viewBox="0 0 360 110"
          className="w-full max-w-[360px] h-auto"
          role="img"
          aria-label={`${item.word} 字根組合連線圖`}
        >
          {xAnchors.map((ax, i) => {
            const strokeColor =
              blocks[i]?.tone === 'open'
                ? 'var(--clover-open-ink)'
                : blocks[i]?.tone === 'vce'
                  ? 'var(--clover-vce-ink)'
                  : 'var(--clover-closed-ink)';

            return (
              <motion.path
                key={`${item.word}-branch-${i}`}
                d={`M ${ax} 6 C ${ax} 36, 180 28, 180 56`}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: reduced ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{
                  duration: reduced ? motionTokens.duration.instant : motionTokens.duration.normal,
                  delay: reduced ? 0 : i * 0.08,
                  ease: motionTokens.easing.smooth,
                }}
              />
            );
          })}

          {/* Merged Result Node */}
          <g
            onClick={() => audioEngine.play(item.audioId, item.word, false)}
            className="cursor-pointer"
          >
            <rect
              x="56"
              y="56"
              width="248"
              height="46"
              rx="14"
              fill="var(--surface)"
              stroke="var(--accent)"
              strokeWidth="2"
            />
            <text
              x="180"
              y="77"
              textAnchor="middle"
              fontSize="16"
              fontWeight="700"
              fill="var(--ink)"
            >
              {item.word}
            </text>
            <text
              x="180"
              y="95"
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="var(--accent)"
            >
              {item.zh}
            </text>
          </g>
        </svg>

        {matchedRoot && (
          <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-[12px] text-[var(--ink-2)] leading-snug">
            <span className="font-semibold text-[var(--accent)]">
              家族字根 {matchedRoot.part}（{matchedRoot.meaning}）：
            </span>
            <span>{matchedRoot.words.slice(0, 3).join('・')}</span>
          </div>
        )}
      </div>
    </Card>
  );
}
