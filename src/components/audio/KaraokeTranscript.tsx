'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, Eye, Repeat, X } from 'lucide-react';
import {
  MicIcon,
  PlayIcon,
  RotateCcwIcon,
} from '@/components/icons/AnimatedIcons';
import { AudioWaveformScrubber } from '@/components/audio/AudioWaveformScrubber';
import { LiveWaveform, useAudioState } from '@/components/ui/primitives';
import { audioEngine } from '@/lib/audio';
import {
  getCachedTimestamps,
  loadTimestamps,
  resolveVoiceMeta,
  resolveWordTimings,
} from '@/lib/data';
import type {
  ManifestData,
  ScaffoldMode,
  TimestampsManifest,
  VoiceKey,
} from '@/lib/types';
import { cn } from '@/lib/utils';

export interface KaraokeTranscriptProps {
  audioId: string;
  text: string;
  zh?: string;
  syllables?: string;
  cueZh?: string;
  scaffold?: ScaffoldMode;
  voice?: VoiceKey | 'teacher_f' | 'interviewer_m';
  manifest?: ManifestData | null;
  customTtsText?: string;
  compact?: boolean;
  label?: string;
  className?: string;
}

const SPEED_OPTIONS = [0.75, 0.9, 1.0] as const;

function formatSpeed(speed: number): string {
  return speed === 1 ? '1.0x' : `${speed}x`;
}

export function KaraokeTranscript({
  audioId,
  text,
  zh,
  syllables,
  cueZh,
  scaffold = 'full',
  voice,
  manifest,
  customTtsText,
  compact = false,
  label,
  className,
}: KaraokeTranscriptProps) {
  const snap = useAudioState();
  const [timestamps, setTimestamps] = useState<TimestampsManifest | null>(() =>
    getCachedTimestamps()
  );
  const [abPicking, setAbPicking] = useState(false);
  const [abStartIdx, setAbStartIdx] = useState<number | null>(null);
  const [abEndIdx, setAbEndIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const revealId = useId();
  const wordsContainerRef = useRef<HTMLDivElement | null>(null);
  const scrubberFillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;
    if (!timestamps) {
      loadTimestamps().then((loaded) => {
        if (mounted && loaded) setTimestamps(loaded);
      });
    }
    return () => {
      mounted = false;
    };
  }, [timestamps]);

  useEffect(() => {
    setRevealed(false);
    setAbPicking(false);
    setAbStartIdx(null);
    setAbEndIdx(null);
  }, [audioId, text, customTtsText, scaffold]);

  const spokenText = (customTtsText || text || '').trim();
  const effectiveAudioId = customTtsText ? `__tts_${spokenText}` : audioId;
  const isThisActive = snap.activeId === effectiveAudioId;
  const isThisPlaying = isThisActive && snap.isPlaying;
  const activeLoopRange = snap.loopRange
    ? audioEngine.getLoopRangeFor(effectiveAudioId)
    : null;

  const liveDuration = isThisActive ? audioEngine.getDuration() : 0;

  const wordTiming = useMemo(
    () =>
      resolveWordTimings(
        effectiveAudioId,
        spokenText,
        timestamps,
        liveDuration > 0 ? liveDuration : undefined
      ),
    [effectiveAudioId, spokenText, timestamps, liveDuration]
  );

  const voiceMeta = useMemo(
    () => resolveVoiceMeta(audioId, manifest, voice, timestamps),
    [audioId, manifest, voice, timestamps]
  );

  const isWarm =
    voiceMeta.key === 'manager_m_us' ||
    voiceMeta.key === 'lead_m_uk' ||
    voiceMeta.key === 'peer_m_casual';

  const tone: 'accent' | 'warm' = isWarm ? 'warm' : 'accent';
  const duration = Math.max(0.8, liveDuration > 0 ? liveDuration : wordTiming.duration);

  useEffect(() => {
    const container = wordsContainerRef.current;
    const fillBar = scrubberFillRef.current;

    if (!isThisActive) {
      if (container) {
        const btns = container.querySelectorAll<HTMLButtonElement>('[data-ktv-word-idx]');
        btns.forEach((btn) => {
          btn.style.setProperty('--ktv-p', '0%');
          delete btn.dataset.ktvActive;
          delete btn.dataset.ktvPast;
        });
      }
      if (fillBar) {
        fillBar.style.transform = 'scaleX(0)';
      }
      return;
    }

    let rafId = 0;
    const tick = () => {
      const t = audioEngine.getTime();
      const dur = audioEngine.getDuration() > 0 ? audioEngine.getDuration() : duration;
      const ratio = dur > 0 ? Math.max(0, Math.min(1, t / dur)) : 0;

      if (scrubberFillRef.current) {
        scrubberFillRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (wordsContainerRef.current) {
        const btns = wordsContainerRef.current.querySelectorAll<HTMLButtonElement>('[data-ktv-word-idx]');
        btns.forEach((btn) => {
          const start = Number(btn.dataset.ktvStart || 0);
          const end = Number(btn.dataset.ktvEnd || start + 0.1);
          if (t >= end) {
            btn.style.setProperty('--ktv-p', '100%');
            btn.dataset.ktvPast = 'true';
            delete btn.dataset.ktvActive;
          } else if (t >= start) {
            const pct = Math.max(
              0,
              Math.min(100, ((t - start) / Math.max(0.04, end - start)) * 100)
            );
            btn.style.setProperty('--ktv-p', `${pct.toFixed(1)}%`);
            btn.dataset.ktvActive = 'true';
            delete btn.dataset.ktvPast;
          } else {
            btn.style.setProperty('--ktv-p', '0%');
            delete btn.dataset.ktvActive;
            delete btn.dataset.ktvPast;
          }
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isThisActive, duration, revealed, scaffold]);

  const handleTogglePlay = () => {
    if (customTtsText) {
      if (isThisPlaying) {
        audioEngine.stop();
      } else {
        audioEngine.speakText(spokenText, effectiveAudioId);
      }
      return;
    }
    audioEngine.play(audioId, spokenText, false);
  };

  const handleToggleAb = () => {
    if (activeLoopRange) {
      audioEngine.clearLoopRange();
      setAbPicking(false);
      setAbStartIdx(null);
      setAbEndIdx(null);
      return;
    }
    setAbPicking((prev) => !prev);
    setAbStartIdx(null);
    setAbEndIdx(null);
  };

  const handleCycleSpeed = () => {
    const idx = SPEED_OPTIONS.findIndex((s) => Math.abs(s - snap.speed) < 0.03);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    audioEngine.setSpeed(next);
  };

  const handleWordClick = (idx: number) => {
    const targetWord = wordTiming.words[idx];
    if (!targetWord) return;

    if (abPicking) {
      if (abStartIdx === null) {
        setAbStartIdx(idx);
        return;
      }
      const lo = Math.min(abStartIdx, idx);
      const hi = Math.max(abStartIdx, idx);
      setAbStartIdx(lo);
      setAbEndIdx(hi);
      setAbPicking(false);

      const startSec = wordTiming.words[lo]?.start ?? targetWord.start;
      const endSec = wordTiming.words[hi]?.end ?? targetWord.end;
      audioEngine.setLoopRange(effectiveAudioId, startSec, endSec);

      if (customTtsText) {
        const phrase = wordTiming.words
          .slice(lo, hi + 1)
          .map((w) => w.word)
          .join(' ');
        audioEngine.speakText(phrase, effectiveAudioId);
      } else {
        audioEngine.playFrom(audioId, startSec, spokenText);
      }
      return;
    }

    if (customTtsText) {
      audioEngine.speakText(spokenText, effectiveAudioId);
    } else {
      audioEngine.seek(targetWord.start, audioId, spokenText);
    }
  };

  const handleScrubSeek = (sec: number) => {
    if (customTtsText) {
      audioEngine.speakText(spokenText, effectiveAudioId);
    } else {
      audioEngine.seek(sec, audioId, spokenText);
    }
  };

  const abWordIndices = useMemo(() => {
    if (!activeLoopRange) return null;
    if (abStartIdx !== null && abEndIdx !== null) {
      return { lo: Math.min(abStartIdx, abEndIdx), hi: Math.max(abStartIdx, abEndIdx) };
    }
    let lo = -1;
    let hi = -1;
    wordTiming.words.forEach((w, idx) => {
      if (w.end >= activeLoopRange.start && w.start <= activeLoopRange.end) {
        if (lo === -1) lo = idx;
        hi = idx;
      }
    });
    return lo !== -1 ? { lo, hi } : null;
  }, [activeLoopRange, abStartIdx, abEndIdx, wordTiming.words]);

  const ktvWordsBlock = (
    <div
      ref={wordsContainerRef}
      className={cn(
        'flex flex-wrap items-baseline gap-y-1 rounded-[12px] bg-[var(--surface-tint)]/75',
        compact ? 'px-2.5 py-2' : 'px-3.5 py-3'
      )}
    >
      {wordTiming.words.map((w, i) => {
        const inAbRange =
          abWordIndices !== null && i >= abWordIndices.lo && i <= abWordIndices.hi;
        const isPickAnchor = abPicking && abStartIdx === i;

        return (
          <button
            key={`${i}-${w.word}`}
            type="button"
            data-ktv-word-idx={i}
            data-ktv-start={w.start}
            data-ktv-end={w.end}
            data-ktv-tone={tone}
            data-ktv-loop={inAbRange ? 'true' : undefined}
            onClick={() => handleWordClick(i)}
            className={cn(
              'ktv-word cursor-pointer text-left font-medium',
              compact ? 'text-[16px] leading-relaxed' : 'text-[18px] leading-relaxed',
              isPickAnchor &&
                (isWarm
                  ? 'ring-2 ring-[var(--warm)] bg-[var(--warm-soft)]'
                  : 'ring-2 ring-[var(--accent)] bg-[var(--accent-soft)]')
            )}
          >
            <span className="ktv-text">{w.word}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        className
      )}
    >
      {/* Speaker Persona Badge + Live Status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-tight',
            isWarm
              ? 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm)]'
              : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
          )}
        >
          <MicIcon size={14} active={isThisPlaying} />
          <span>{voiceMeta.label}</span>
          {!compact && (
            <span>· {voiceMeta.accent}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {label && (
            <span className="text-xs font-medium leading-tight text-[var(--ink-2)]">
              {label}
            </span>
          )}
          {abPicking && (
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-semibold leading-tight',
                isWarm
                  ? 'bg-[var(--warm-soft)] text-[var(--warm)]'
                  : 'bg-[var(--accent-soft)] text-[var(--accent)]'
              )}
            >
              {abStartIdx === null ? '請點選起點單字 (A)' : '已選 A，請點終點 (B)'}
            </span>
          )}
        </div>
      </div>

      {/* Scaffolding Content */}
      {scaffold === 'full' && (
        <div className="flex flex-col gap-2">
          {ktvWordsBlock}
          {syllables && (
            <div className="inline-block self-start rounded-md bg-[var(--surface-tint)] px-2.5 py-1 font-mono text-[13px] font-medium leading-snug text-[var(--accent)]">
              {syllables}
            </div>
          )}
          {zh && (
            <div className="text-[15px] leading-relaxed text-[var(--ink-2)]">{zh}</div>
          )}
        </div>
      )}

      {scaffold === 'bilingual' && (
        <div className="flex flex-col gap-2">
          {ktvWordsBlock}
          {zh && (
            <div className="text-[15px] leading-relaxed text-[var(--ink-2)]">{zh}</div>
          )}
        </div>
      )}

      {scaffold === 'en_only' && (
        <div className="flex flex-col gap-2">
          {ktvWordsBlock}
          {zh && (
            <div className="border-t border-[var(--border)] pt-2">
              <button
                type="button"
                aria-expanded={revealed}
                aria-controls={revealId}
                onClick={() => setRevealed((v) => !v)}
                className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-left text-xs font-semibold text-[var(--accent)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.99] motion-reduce:transition-none"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="size-3.5 shrink-0" />
                  <span>{revealed ? '再點一次遮起中文' : '點擊看中文意思'}</span>
                </span>
                <ChevronDown
                  className={cn(
                    'size-4 shrink-0 transition-transform duration-200',
                    revealed && 'rotate-180'
                  )}
                />
              </button>
              <div
                id={revealId}
                data-open={revealed ? 'true' : 'false'}
                aria-hidden={!revealed}
                inert={!revealed}
                className="disclosure-grid"
              >
                <div className="disclosure-inner">
                  <div className="px-2 pb-1 text-[15px] leading-relaxed text-[var(--ink-2)]">
                    {zh}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {scaffold === 'blind' && (
        <div className="flex flex-col gap-2">
          {cueZh && (
            <div className="text-[14px] leading-relaxed text-[var(--ink-2)]">
              <strong className="font-semibold text-[var(--ink)]">情境提示：</strong>
              {cueZh}
            </div>
          )}
          <div className="border-t border-[var(--border)] pt-2">
            <button
              type="button"
              aria-expanded={revealed}
              aria-controls={revealId}
              onClick={() => setRevealed((v) => !v)}
              className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-left text-xs font-semibold text-[var(--accent)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.99] motion-reduce:transition-none"
            >
              <span className="inline-flex items-center gap-1.5">
                <Eye className="size-3.5 shrink-0" />
                <span>{revealed ? '收合盲測原文' : '盲測：先聽音開口唸，再點擊對照原文'}</span>
              </span>
              <ChevronDown
                className={cn(
                  'size-4 shrink-0 transition-transform duration-200',
                  revealed && 'rotate-180'
                )}
              />
            </button>
            <div
              id={revealId}
              data-open={revealed ? 'true' : 'false'}
              aria-hidden={!revealed}
              inert={!revealed}
              className="disclosure-grid"
            >
              <div className="disclosure-inner flex flex-col gap-2 pt-2">
                {ktvWordsBlock}
                {syllables && (
                  <div className="inline-block self-start rounded-md bg-[var(--surface-tint)] px-2.5 py-1 font-mono text-[13px] font-medium leading-snug text-[var(--accent)]">
                    {syllables}
                  </div>
                )}
                {zh && (
                  <div className="text-[14px] leading-relaxed text-[var(--ink-2)]">{zh}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ref-driven live sweep bar + Controls + Waveform Scrubber */}
      <div className="flex flex-col gap-2.5">
        <div
          aria-hidden="true"
          className="h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-tint)]"
        >
          <div
            ref={scrubberFillRef}
            className={cn(
              'h-full w-full origin-left',
              isWarm ? 'bg-[var(--warm)]' : 'bg-[var(--accent)]'
            )}
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-ktv-play={audioId}
            aria-pressed={isThisPlaying}
            onClick={handleTogglePlay}
            className={cn(
              'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-[14px] font-semibold whitespace-nowrap cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
              isThisPlaying
                ? isWarm
                  ? 'border-[var(--warm)] bg-[var(--warm)] text-[var(--warm-ink)]'
                  : 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : isWarm
                  ? 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm)]'
                  : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
            )}
          >
            {isThisPlaying ? (
              <>
                <LiveWaveform />
                <span>停止</span>
              </>
            ) : (
              <>
                <PlayIcon size={16} />
                <span>{compact ? '播放' : '語音跟讀'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-ktv-ab={audioId}
            aria-pressed={Boolean(activeLoopRange) || abPicking}
            onClick={handleToggleAb}
            className={cn(
              'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[12.5px] font-semibold whitespace-nowrap cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
              activeLoopRange
                ? isWarm
                  ? 'border-[var(--warm)] bg-[var(--warm-soft)] text-[var(--warm)]'
                  : 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : abPicking
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
            )}
          >
            {activeLoopRange ? (
              <>
                <Repeat className="size-4 shrink-0" />
                <span>A–B 循環</span>
                <X className="size-3.5 shrink-0" />
              </>
            ) : abPicking ? (
              <>
                <RotateCcwIcon size={16} active />
                <span>{abStartIdx === null ? '點字設 A' : '點字設 B'}</span>
              </>
            ) : (
              <>
                <Repeat className="size-4 shrink-0" />
                <span>A–B 循環</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCycleSpeed}
            aria-label={`切換語速，目前 ${formatSpeed(snap.speed)}`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-tint)] px-3 py-2 font-mono text-[13px] font-semibold tabular-nums whitespace-nowrap text-[var(--ink)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            {formatSpeed(snap.speed)}
          </button>
        </div>

        <AudioWaveformScrubber
          progress={isThisActive ? audioEngine.getTime() : 0}
          duration={duration}
          loopRange={activeLoopRange}
          tone={tone}
          active={isThisActive}
          onSeek={handleScrubSeek}
        />
      </div>
    </div>
  );
}
