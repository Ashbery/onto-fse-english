'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/utils';
import {
  AlertBox,
  AudioBar,
  Badge,
  BookmarkButton,
  Button,
  Card,
  SegmentedTabs,
} from '@/components/ui/primitives';
import { SoundWallLab } from '@/components/phonics/SoundWallLab';
import { ElkoninBlendingLab } from '@/components/phonics/ElkoninBlendingLab';
import { CloverSyllableStudio } from '@/components/phonics/CloverSyllableStudio';
import { HeartWordsLab } from '@/components/phonics/HeartWordsLab';
import { WordRootTreeSvg } from '@/components/visuals/WordRootTreeSvg';
import { Disclosure } from '@/components/motion/Disclosure';
import { VolumeIcon } from '@/components/icons/AnimatedIcons';
import type { AllCurriculumData } from '@/lib/types';

type PhonicsTabId = 'soundwall' | 'elkonin' | 'clover' | 'hearts' | 'traps';

function normalizePhonicsTab(raw: string): PhonicsTabId {
  if (raw === 'soundwall' || raw === 'alphabet') return 'soundwall';
  if (raw === 'elkonin') return 'elkonin';
  if (raw === 'clover' || raw === 'syllables') return 'clover';
  if (raw === 'hearts') return 'hearts';
  if (raw === 'traps') return 'traps';
  return 'soundwall';
}

export function PhonicsView({
  data,
  initialTab,
  bookmarked,
  onToggleBookmark,
  onGo,
}: {
  data: AllCurriculumData;
  initialTab: string;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  onGo: (hash: string) => void;
}) {
  const ph = data.phonics;
  const tab = normalizePhonicsTab(initialTab);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" className="lg:hidden" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <div className="ml-auto">
          <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">美式 K–5 自然拼讀</Badge>
          <Badge variant="default">零 KK 音標 · 零中文諧音</Badge>
        </div>
        <h1 className="mt-2 mb-0 text-[24px] font-semibold leading-tight text-[var(--ink)]">
          {ph.title || '美式自然拼讀實驗室'}
        </h1>
        <p className="mt-1.5 mb-0 text-[14px] leading-relaxed text-[var(--ink-2)]">{ph.oneLine}</p>
      </div>

      <SegmentedTabs
        layoutGroup="phonics-subtab"
        value={tab}
        onChange={(t) => onGo(`#/phonics/${t}`)}
        items={[
          { id: 'soundwall', label: '發音牆' },
          { id: 'elkonin', label: '推音格' },
          { id: 'clover', label: 'CLOVER 音節' },
          { id: 'hearts', label: '愛心字' },
          { id: 'traps', label: '8 大雷區' },
        ]}
      />

      {tab === 'soundwall' && ph.soundWall && (
        <SoundWallLab soundWall={ph.soundWall} />
      )}

      {tab === 'elkonin' && ph.elkoninWords && (
        <ElkoninBlendingLab words={ph.elkoninWords} />
      )}

      {tab === 'clover' && (
        <div className="flex flex-col gap-6">
          <CloverSyllableStudio
            cloverTypes={ph.cloverTypes || []}
            magicEPairs={ph.magicEPairs || []}
            scoopWords={ph.scoopWords || []}
          />

          {ph.syllableRules && ph.syllableRules.length > 0 && (
            <Disclosure
              trigger={
                <span className="text-[14.5px] font-semibold text-[var(--ink)]">
                  4 條切音節與重音速查口訣（點此展開）
                </span>
              }
              className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] px-5 py-2"
              contentClassName="pb-3 pt-1"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ph.syllableRules.map((r) => (
                  <div key={r.no} className="rounded-[12px] bg-[var(--surface-tint)] p-3.5">
                    <div className="text-[14px] font-semibold text-[var(--ink)]">
                      <span className="font-mono text-[var(--accent)] tabular-nums">{r.no}.</span> {r.title}
                    </div>
                    <div className="mt-1 text-[13px] text-[var(--ink-2)]">{r.detail}</div>
                    <div className="mt-1.5 font-mono text-[12px] font-semibold text-[var(--accent)]">{r.example}</div>
                  </div>
                ))}
              </div>
            </Disclosure>
          )}
        </div>
      )}

      {tab === 'hearts' && ph.heartWords && (
        <HeartWordsLab words={ph.heartWords} />
      )}

      {tab === 'traps' && (
        <div className="flex flex-col gap-4">
          <p className="m-0 text-[14px] text-[var(--ink-2)]">
            台灣工程師在晶圓廠與跨國會議最常混淆的 8 組發音對比，搭配嘴型動作一次修正。
          </p>
          {ph.traps.map((t) => (
            <Card key={t.id} className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-[17px] font-semibold text-[var(--ink)]">{t.pair}</strong>
                <AudioBar
                  audioId={t.audio}
                  voice="coach_f_us"
                  manifest={data.manifest}
                  fallbackText={t.pair}
                  showLoop={false}
                  compact
                  label="聽對比發音"
                />
              </div>
              <AlertBox tone="danger" inline className="py-2 text-[13.5px]">
                <strong className="font-semibold text-[var(--danger)]">常見誤區：</strong>
                {t.wrong}
              </AlertBox>
              <AlertBox tone="ok" inline className="py-2 text-[13.5px] font-semibold">
                <strong className="font-semibold text-[var(--ok)]">正確拼唸：</strong>
                {t.right}
              </AlertBox>
              <div className="rounded-[12px] bg-[var(--surface-tint)] px-3.5 py-2.5 text-[13.5px] text-[var(--ink-2)]">
                {t.mouth}
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>回主頁</span>
        </Button>
        <Button type="button" variant="primary" onClick={() => onGo('#/memory/methods')}>
          <span>字根樹記憶法</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export function MemoryView({
  data,
  initialTab,
  bookmarked,
  onToggleBookmark,
  onGo,
}: {
  data: AllCurriculumData;
  initialTab: string;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  onGo: (hash: string) => void;
}) {
  const mem = data.memory;
  const tab = (['methods', 'roots', 'antonyms'].includes(initialTab) ? initialTab : 'methods') as
    | 'methods'
    | 'roots'
    | 'antonyms';
  const [rootFilter, setRootFilter] = useState<'all' | '字首' | '字根' | '字尾'>('all');

  const roots = rootFilter === 'all' ? mem.roots : mem.roots.filter((r) => r.kind === rootFilter);

  const playDerivedWord = (entry: string) => {
    const cleanWord = entry.split(/[\s（(]/)[0].trim();
    if (!cleanWord) return;
    const match = data.all300.find((w) => w.en.toLowerCase() === cleanWord.toLowerCase());
    if (match) {
      audioEngine.play(match.audioWord, match.en, false);
    } else {
      audioEngine.speakText(cleanWord);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" className="lg:hidden" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <div className="ml-auto">
          <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
        </div>
      </div>

      <div>
        <h1 className="m-0 text-[24px] font-semibold leading-tight text-[var(--ink)]">記單字方法與字根樹</h1>
        <p className="mt-1.5 mb-0 text-[14px] leading-relaxed text-[var(--ink-2)]">{mem.oneLine}</p>
      </div>

      <SegmentedTabs
        layoutGroup="memory-subtab"
        value={tab}
        onChange={(t) => onGo(`#/memory/${t}`)}
        items={[
          { id: 'methods', label: '字根樹與方法' },
          { id: 'roots', label: '16 字根積木' },
          { id: 'antonyms', label: '12 組反義詞' },
        ]}
      />

      {tab === 'methods' && (
        <div className="flex flex-col gap-4">
          <WordRootTreeSvg roots={mem.roots} />

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {mem.methods.map((m) => (
              <Card key={m.no} className="flex flex-col gap-1.5">
                <strong className="text-[15.5px] font-semibold text-[var(--ink)]">
                  <span className="font-mono text-[var(--accent)] tabular-nums">{m.no}.</span> {m.name}
                </strong>
                <div className="text-[13.5px] font-semibold text-[var(--accent)]">{m.short}</div>
                <p className="mt-1 mb-0 text-[13.5px] leading-relaxed text-[var(--ink-2)]">{m.how}</p>
              </Card>
            ))}
          </div>

          <Button type="button" variant="primary" size="lg" onClick={() => onGo('#/practice/match')}>
            去做中英配對挑戰
          </Button>
        </div>
      )}

      {tab === 'roots' && (
        <div className="flex flex-col gap-4">
          <WordRootTreeSvg roots={mem.roots} />

          <div className="grid grid-cols-4 gap-2">
            {(
              [
                ['all', `全部(${mem.roots.length})`],
                ['字首', '字首'],
                ['字根', '字根'],
                ['字尾', '字尾'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setRootFilter(k)}
                className={cn(
                  'min-h-[44px] rounded-[12px] border text-[13px] font-semibold cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                  rootFilter === k
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'
                )}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {roots.map((r, idx) => (
              <Disclosure
                key={r.part}
                defaultOpen={idx < 3}
                className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] px-5 py-2"
                contentClassName="pb-3.5 pt-1"
                trigger={
                  <div className="flex flex-1 items-center justify-between gap-3 text-left">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-[18px] font-semibold text-[var(--accent)]">{r.part}</span>
                      <span className="truncate text-[14px] font-semibold text-[var(--ink)]">{r.meaning}</span>
                    </div>
                    <Badge variant="default">{r.kind}</Badge>
                  </div>
                }
              >
                <div className="flex flex-wrap gap-2 border-t border-[var(--border)] pt-3">
                  {r.words.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => playDerivedWord(w)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-tint)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--ink)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
                    >
                      <VolumeIcon size={15} className="text-[var(--accent)]" />
                      <span>{w}</span>
                    </button>
                  ))}
                </div>
              </Disclosure>
            ))}
          </div>
        </div>
      )}

      {tab === 'antonyms' && (
        <div className="flex flex-col gap-3">
          {mem.antonyms.map((a) => (
            <div key={`${a.a}-${a.b}`} className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => audioEngine.play(a.audioA, a.a, false)}
                className="flex min-h-[64px] flex-col items-start justify-center gap-1 rounded-[16px] border border-[var(--accent-border)] bg-[var(--accent-soft)]/55 p-3.5 text-left cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--ink)]">
                  <VolumeIcon size={16} className="text-[var(--accent)]" />
                  {a.a}
                </span>
                <span className="text-[12.5px] text-[var(--ink-2)]">{a.aZh}</span>
              </button>
              <button
                type="button"
                onClick={() => audioEngine.play(a.audioB, a.b, false)}
                className="flex min-h-[64px] flex-col items-start justify-center gap-1 rounded-[16px] border border-[var(--warm-border)] bg-[var(--warm-soft)]/55 p-3.5 text-left cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--ink)]">
                  <VolumeIcon size={16} className="text-[var(--warm)]" />
                  {a.b}
                </span>
                <span className="text-[12.5px] text-[var(--ink-2)]">{a.bZh}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={() => onGo('#/phonics/soundwall')}>
          <ArrowLeft className="size-4" />
          <span>美式自然拼讀</span>
        </Button>
        <Button type="button" variant="primary" onClick={() => onGo('#/grammar/0')}>
          <span>常用句型</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
