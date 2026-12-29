'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { audioEngine } from '@/lib/audio';
import { Button, Card, useAudioState } from '@/components/ui/primitives';
import { VolumeIcon } from '@/components/icons/AnimatedIcons';
import { MouthAirflowSvg } from '@/components/phonics/MouthAirflowSvg';
import type { PhonicsData, SoundWallItem } from '@/lib/types';

function renderHighlightedAnchor(anchorWord: string, highlightPart: string) {
  if (!highlightPart) return <span>{anchorWord}</span>;
  const idx = anchorWord.toLowerCase().indexOf(highlightPart.toLowerCase());
  if (idx === -1) return <span>{anchorWord}</span>;

  const before = anchorWord.slice(0, idx);
  const match = anchorWord.slice(idx, idx + highlightPart.length);
  const after = anchorWord.slice(idx + highlightPart.length);

  return (
    <span className="inline-flex flex-wrap items-baseline">
      {before && <span>{before}</span>}
      <span className="mx-0.5 rounded-md bg-[var(--accent)] px-1.5 py-0.5 font-bold text-[var(--accent-ink)] leading-tight">
        {match}
      </span>
      {after && <span>{after}</span>}
    </span>
  );
}

export function SoundWallLab({
  soundWall,
}: {
  soundWall: PhonicsData['soundWall'];
}) {
  const { reduced } = useSafeMotion();
  const snap = useAudioState();
  const [activeFamilyId, setActiveFamilyId] = useState(
    soundWall.families[0]?.id ?? 'vowels'
  );

  const familySounds = useMemo(
    () => soundWall.sounds.filter((s) => s.family === activeFamilyId),
    [soundWall.sounds, activeFamilyId]
  );

  const [selectedSoundId, setSelectedSoundId] = useState<string>(
    soundWall.sounds[0]?.id ?? ''
  );

  const activeFamily =
    soundWall.families.find((f) => f.id === activeFamilyId) ??
    soundWall.families[0];

  const activeSound: SoundWallItem | undefined =
    familySounds.find((s) => s.id === selectedSoundId) ?? familySounds[0];

  const handleSelectFamily = (famId: string) => {
    setActiveFamilyId(famId);
    const firstInFamily = soundWall.sounds.find((s) => s.family === famId);
    if (firstInFamily) {
      setSelectedSoundId(firstInFamily.id);
    }
  };

  const handleSelectSound = (item: SoundWallItem) => {
    setSelectedSoundId(item.id);
    audioEngine.play(item.audioId, item.anchorWord, false);
  };

  const isPlaying = Boolean(activeSound && snap.activeId === activeSound.audioId);

  return (
    <div className="flex flex-col gap-4">
      {/* 5 Articulation Family Tabs */}
      <div
        role="tablist"
        aria-label="美式發音牆發音部位分類"
        className="flex gap-1.5 overflow-x-auto no-scrollbar rounded-2xl border border-[var(--border)] bg-[var(--surface-tint)] p-1.5"
      >
        {soundWall.families.map((fam) => {
          const active = fam.id === activeFamilyId;
          return (
            <button
              key={fam.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectFamily(fam.id)}
              className={cn(
                'relative z-10 min-h-[44px] shrink-0 rounded-xl px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150',
                active ? 'text-[var(--accent)]' : 'text-[var(--ink-2)]'
              )}
            >
              {active && (
                <motion.span
                  layoutId="soundwall-family-pill"
                  transition={reduced ? { duration: motionTokens.duration.fast } : springs.snappy}
                  className="absolute inset-0 -z-10 rounded-xl border border-[var(--accent-border)] bg-[var(--surface)]"
                />
              )}
              <span>{fam.nameZh}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Family Description */}
      {activeFamily && (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-tint)] px-3.5 py-2.5 text-[14px] text-[var(--ink-2)] leading-relaxed">
          {activeFamily.descZh}
        </p>
      )}

      {/* Active Sound Spotlight Card (Above the Fold) */}
      {activeSound && (
        <Card className="grid gap-4 sm:grid-cols-[minmax(0,300px)_1fr] sm:items-center">
          <MouthAirflowSvg
            type={activeSound.mouthDiagramType}
            voiced={activeSound.voiced}
            grapheme={activeSound.grapheme}
          />

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[var(--accent)] leading-tight">
                嘴型與氣流動作要領
              </span>
              <h2 className="m-0 text-[18px] font-bold text-[var(--ink)] leading-snug">
                {activeSound.labelZh}
              </h2>
              <p className="text-[14px] text-[var(--ink-2)] leading-relaxed">
                {activeSound.mouthCueZh}
              </p>
            </div>

            {/* Anchor Word Spotlight */}
            <div className="flex flex-col gap-2 rounded-[12px] bg-[var(--surface-tint)] p-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-xs font-semibold text-[var(--ink-3)] leading-tight">
                    工程代表字
                  </span>
                  <span className="font-mono text-[22px] font-bold text-[var(--ink)] leading-snug">
                    {renderHighlightedAnchor(
                      activeSound.anchorWord,
                      activeSound.highlightPart
                    )}
                  </span>
                </div>
                <span className="text-[14px] font-semibold text-[var(--accent)] leading-snug">
                  {activeSound.anchorZh}
                </span>
              </div>

              <Button
                type="button"
                variant={isPlaying ? 'primary' : 'soft'}
                size="default"
                onClick={() =>
                  audioEngine.play(activeSound.audioId, activeSound.anchorWord, false)
                }
                className="w-full sm:w-auto sm:self-start"
              >
                <VolumeIcon size={18} active={isPlaying} />
                <span>{isPlaying ? '正在播放代表字…' : `聽 ${activeSound.anchorWord} 發音`}</span>
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Tactile Grapheme Tiles Grid */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {familySounds.map((s) => {
          const selected = activeSound?.id === s.id;
          return (
            <button
              key={s.id}
              type="button"
              data-soundwall-id={s.id}
              aria-pressed={selected}
              onClick={() => handleSelectSound(s)}
              className={cn(
                'flex min-h-[60px] flex-col items-start justify-between gap-1 rounded-xl border-2 px-3 py-2.5 text-left cursor-pointer transition-transform duration-100 active:scale-[0.97]',
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--surface)]'
              )}
            >
              <div className="flex w-full items-center justify-between gap-1.5">
                <span
                  className={cn(
                    'font-mono text-[16px] font-bold leading-tight',
                    selected ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
                  )}
                >
                  {s.grapheme}
                </span>
                <span
                  className={cn(
                    'shrink-0 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-tight',
                    s.voiced
                      ? 'bg-[var(--warm-soft)] text-[var(--warm)]'
                      : 'bg-[var(--surface-tint)] text-[var(--ink-2)]'
                  )}
                >
                  {s.voiced ? '有聲' : '氣音'}
                </span>
              </div>
              <span className="text-[13px] font-medium text-[var(--ink-2)] leading-tight">
                {s.anchorWord}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
