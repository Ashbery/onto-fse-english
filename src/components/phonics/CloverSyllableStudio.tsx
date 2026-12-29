'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { audioEngine } from '@/lib/audio';
import { Button, Card, useAudioState } from '@/components/ui/primitives';
import { VolumeIcon } from '@/components/icons/AnimatedIcons';
import { MagicEJumpSvg } from '@/components/phonics/MagicEJumpSvg';
import { CLOVER_META, SyllableScoopWord } from '@/components/phonics/SyllableScoopWord';
import type { CloverTypeCard, MagicEPair, ScoopWordEntry } from '@/lib/types';

export function CloverSyllableStudio({
  cloverTypes,
  magicEPairs,
  scoopWords,
}: {
  cloverTypes: CloverTypeCard[];
  magicEPairs: MagicEPair[];
  scoopWords: ScoopWordEntry[];
}) {
  const { reduced } = useSafeMotion();
  const snap = useAudioState();
  const [selectedCloverId, setSelectedCloverId] = useState(
    cloverTypes[0]?.id ?? 'closed'
  );
  const [selectedScoopWord, setSelectedScoopWord] = useState(
    scoopWords[0]?.word ?? ''
  );

  const activeClover =
    cloverTypes.find((c) => c.id === selectedCloverId) ?? cloverTypes[0];
  const activeScoop =
    scoopWords.find((w) => w.word === selectedScoopWord) ?? scoopWords[0];

  const activeMeta = activeClover ? CLOVER_META[activeClover.id] : CLOVER_META.closed;

  return (
    <div className="flex flex-col gap-5">
      {/* Section 1: CLOVER 6 Syllable Type Interactive Deck */}
      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="m-0 text-[17px] font-bold text-[var(--ink)] leading-snug">
            CLOVER 六大音節類型卡
          </h2>
          <p className="text-[13px] text-[var(--ink-2)] leading-snug">
            美式拼讀把英文音節歸納為 C-L-O-V-E-R 六種規則，點字母切換看母音怎麼唸
          </p>
        </div>

        {/* 6-button interactive deck */}
        <div
          role="tablist"
          aria-label="CLOVER 六大音節類型"
          className="grid grid-cols-3 gap-2 sm:grid-cols-6"
        >
          {cloverTypes.map((card) => {
            const meta = CLOVER_META[card.id];
            const active = card.id === activeClover?.id;
            return (
              <motion.button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCloverId(card.id)}
                whileTap={reduced ? undefined : { scale: motionTokens.scale.press }}
                transition={springs.snappy}
                className={cn(
                  'flex min-h-[58px] flex-col items-center justify-center gap-0.5 rounded-xl border-2 px-2 py-2 cursor-pointer transition-colors duration-150',
                  active ? 'ring-2 ring-offset-1' : ''
                )}
                style={{
                  backgroundColor: active ? meta.soft : 'var(--surface-tint)',
                  borderColor: active ? meta.ink : meta.border,
                  color: meta.ink,
                }}
              >
                <span className="font-mono text-[20px] font-extrabold leading-tight">
                  {card.code}
                </span>
                <span className="text-[11px] font-bold leading-tight">
                  {meta.shortZh}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Selected CLOVER Detail */}
        {activeClover && (
          <div
            className="flex flex-col gap-3 rounded-[14px] p-4"
            style={{
              backgroundColor: activeMeta.soft,
            }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <span
                  className="font-mono text-[18px] font-bold leading-snug"
                  style={{ color: activeMeta.ink }}
                >
                  {activeClover.nameEn}
                </span>
                <span className="text-[15px] font-bold text-[var(--ink)] leading-snug">
                  {activeClover.nameZh}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 text-[14px] text-[var(--ink)] leading-relaxed">
              <p>
                <strong className="font-semibold">結構辨識：</strong>
                {activeClover.ruleZh}
              </p>
              <p>
                <strong className="font-semibold">母音唸法：</strong>
                {activeClover.vowelRuleZh}
              </p>
            </div>

            {/* 3 Tappable Audio Examples */}
            <div className="grid gap-2 sm:grid-cols-3">
              {activeClover.examples.map((ex) => {
                const playing = snap.activeId === ex.audioId;
                return (
                  <button
                    key={ex.word}
                    type="button"
                    onClick={() => audioEngine.play(ex.audioId, ex.word, false)}
                    className={cn(
                      'flex min-h-[54px] items-center justify-between gap-2 rounded-xl border bg-[var(--surface)] px-3 py-2 text-left cursor-pointer transition-transform duration-100 active:scale-[0.97]',
                      playing ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]' : 'border-[var(--border)]'
                    )}
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-mono text-[14px] font-bold text-[var(--ink)] truncate leading-tight">
                        {ex.split}
                      </span>
                      <span className="text-[12px] text-[var(--ink-2)] truncate leading-tight">
                        {ex.zh}
                      </span>
                    </div>
                    <VolumeIcon size={16} active={playing} className="shrink-0 text-[var(--accent)]" />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* Section 2: Embedded MagicEJumpSvg Interactive Toggle Lab */}
      <MagicEJumpSvg pairs={magicEPairs} />

      {/* Section 3: 12 Engineering Long Words Syllable Scoop Workshop */}
      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="m-0 text-[17px] font-bold text-[var(--ink)] leading-snug">
            12 個工程長字逐拍畫弧工坊
          </h2>
          <p className="text-[13px] text-[var(--ink-2)] leading-snug">
            先切出音節拍數、標上 CLOVER 顏色、抓準「主重音 ★」再畫弧朗讀，再長的字也不卡詞
          </p>
        </div>

        {/* Selector Pills */}
        <div
          role="listbox"
          aria-label="選擇工程長字"
          className="flex gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {scoopWords.map((sw) => {
            const active = sw.word === activeScoop?.word;
            return (
              <button
                key={sw.word}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => setSelectedScoopWord(sw.word)}
                className={cn(
                  'min-h-[44px] shrink-0 rounded-xl border px-3 py-2 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 active:scale-[0.97]',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--surface-tint)] text-[var(--ink-2)]'
                )}
              >
                {sw.word}
              </button>
            );
          })}
        </div>

        {/* Active Full-size SyllableScoopWord */}
        {activeScoop && (
          <SyllableScoopWord
            word={activeScoop.word}
            syllables={activeScoop.syllables}
            audioId={activeScoop.audioId}
            zh={activeScoop.zh}
            showLegend
          />
        )}

        {/* Quick-Glance Mini List for all 12 Scoop Words */}
        <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-3">
          <span className="text-xs font-semibold text-[var(--ink-3)] leading-tight">
            全部 12 個工程長字總覽（點字切換上方畫弧，或直接點喇叭試聽）
          </span>
          <div className="grid gap-2 sm:grid-cols-2">
            {scoopWords.map((sw) => {
              const selected = sw.word === activeScoop?.word;
              const playing = snap.activeId === sw.audioId;
              return (
                <div
                  key={`mini-${sw.word}`}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-[12px] px-3 py-1.5',
                    selected
                      ? 'bg-[var(--accent-soft)]'
                      : 'bg-[var(--surface-tint)]'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedScoopWord(sw.word)}
                    className="flex min-h-[44px] flex-1 flex-col items-start justify-center gap-0.5 text-left cursor-pointer min-w-0"
                  >
                    <span className="font-mono text-[14px] font-bold text-[var(--ink)] leading-tight truncate w-full">
                      {sw.syllables.map((s) => (s.stressed ? s.text.toUpperCase() : s.text)).join(' · ')}
                    </span>
                    <span className="text-[12px] text-[var(--ink-2)] leading-tight truncate w-full">
                      {sw.zh}
                    </span>
                  </button>

                  <Button
                    type="button"
                    variant={playing ? 'primary' : 'secondary'}
                    size="icon"
                    aria-label={`聽 ${sw.word} 發音`}
                    onClick={() => audioEngine.play(sw.audioId, sw.word, false)}
                  >
                    <VolumeIcon size={16} active={playing} />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
