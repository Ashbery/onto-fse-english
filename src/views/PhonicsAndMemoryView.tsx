import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { audioEngine } from '@/lib/audio';
import { cn } from '@/lib/utils';
import {
  AlertBox,
  AudioBar,
  Badge,
  BookmarkButton,
  Button,
  Card,
  PlayIconButton,
  SegmentedTabs,
} from '@/components/ui/primitives';
import { InteractiveStressWave, WordRootLegoVisual } from '@/components/visuals/InteractivePictureLab';
import type { AllCurriculumData } from '@/lib/types';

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
  const tab = (['syllables', 'alphabet', 'traps'].includes(initialTab) ? initialTab : 'syllables') as
    | 'syllables'
    | 'alphabet'
    | 'traps';
  const [letter, setLetter] = useState('A');
  const [popKey, setPopKey] = useState('');
  const popTimerRef = useRef<number | null>(null);
  const curAlpha = ph.alphabet.find((a) => a.letter === letter) || ph.alphabet[0];

  useEffect(() => {
    return () => {
      if (popTimerRef.current !== null) {
        window.clearTimeout(popTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" className="lg:hidden" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <div className="ml-auto">
          <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
        </div>
      </div>

      <h1 className="m-0 text-[22px] font-semibold text-[var(--ink)]">發音與音節</h1>
      <p className="m-0 text-[13.5px] leading-relaxed text-[var(--ink-2)]">{ph.oneLine}</p>

      <SegmentedTabs
        layoutGroup="phonics-subtab"
        value={tab}
        onChange={(t) => onGo(`#/phonics/${t}`)}
        items={[
          { id: 'syllables', label: '音節拍點' },
          { id: 'alphabet', label: 'A–Z 發音' },
          { id: 'traps', label: '8 大雷區' },
        ]}
      />

      {tab === 'syllables' && (
        <div className="flex flex-col gap-3.5">
          <InteractiveStressWave />

          <div className="grid grid-cols-2 gap-2.5">
            {ph.syllableRules.map((r) => (
              <Card key={r.no} className="p-3.5">
                <div className="text-[14.5px] font-semibold text-[var(--ink)]">
                  <span className="font-mono text-[var(--accent)] tabular-nums">{r.no}.</span> {r.title}
                </div>
                <div className="mt-1 text-[12.5px] leading-snug text-[var(--ink-2)]">{r.short}</div>
              </Card>
            ))}
          </div>

          <div className="mt-1">
            <h2 className="m-0 text-[16px] font-semibold text-[var(--ink)]">點音節聽重音</h2>
            <p className="mt-1 mb-0 text-[13px] text-[var(--ink-2)]">
              深色方塊是重音。點一下跟著女老師唸兩遍。
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {ph.syllableDrills.map((d, di) => (
              <Card key={d.en} className="p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[16px] font-semibold text-[var(--ink)]">{d.en}</span>
                    <span className="ml-2 text-[13.5px] text-[var(--ink-2)]">{d.zh}</span>
                  </div>
                  <PlayIconButton audioId={d.audio} fallbackText={d.en} ariaLabel={`播放 ${d.en}`} />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {d.parts.map((part, pi) => {
                    const k = `${di}_${pi}`;
                    const isStress = pi === d.stress;
                    return (
                      <motion.button
                        key={k}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        animate={popKey === k ? { y: [-4, 0], scale: [1.06, 1] } : {}}
                        transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                        onClick={() => {
                          setPopKey(k);
                          audioEngine.play(d.audio, d.en, false);
                          if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
                          popTimerRef.current = window.setTimeout(() => setPopKey(''), 320);
                        }}
                        className={cn(
                          'min-h-[44px] min-w-[44px] rounded-xl border px-3.5 font-mono text-[14.5px] font-semibold cursor-pointer transition-colors duration-100',
                          isStress
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--border)] bg-[var(--surface-tint)] text-[var(--ink)]'
                        )}
                      >
                        {part}
                      </motion.button>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'alphabet' && (
        <div className="flex flex-col gap-3.5">
          <p className="m-0 text-[13.5px] text-[var(--ink-2)]">點任一英文字母，立刻看嘴型口訣與半導體現場代表字。</p>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-9">
            {ph.alphabet.map((a) => {
              const active = a.letter === curAlpha.letter;
              return (
                <button
                  key={a.letter}
                  type="button"
                  onClick={() => {
                    setLetter(a.letter);
                    audioEngine.speakText(a.sample);
                  }}
                  className={cn(
                    'flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border font-mono text-[15px] font-semibold cursor-pointer transition-transform duration-100 ease-out active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100',
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'
                  )}
                >
                  {a.letter}
                </button>
              );
            })}
          </div>

          <Card className="border-[var(--accent-border)]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[28px] font-semibold text-[var(--accent)]">
                {curAlpha.letter} / {curAlpha.letter.toLowerCase()}
              </span>
              <Badge variant="accent">{curAlpha.sound}</Badge>
            </div>
            <div className="mt-2.5 rounded-xl bg-[var(--surface-tint)] px-3.5 py-2.5 text-[14px] text-[var(--ink-2)]">
              <strong className="font-semibold text-[var(--ink)]">發音嘴型：</strong>
              {curAlpha.tip}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <div>
                <div className="text-[12px] text-[var(--ink-3)]">現場代表字</div>
                <div className="text-[18px] font-semibold text-[var(--ink)]">
                  {curAlpha.sample}{' '}
                  <span className="text-[14px] font-medium text-[var(--ink-2)]">{curAlpha.zh}</span>
                </div>
              </div>
              <Button type="button" variant="soft" size="sm" onClick={() => audioEngine.speakText(curAlpha.sample)}>
                <Volume2 className="size-4" />
                <span>聽示範</span>
              </Button>
            </div>
          </Card>
        </div>
      )}

      {tab === 'traps' && (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[13.5px] text-[var(--ink-2)]">
            台灣工程師最容易唸錯的 8 大發音地雷，改掉這 8 個，外籍主管立刻聽懂。
          </p>
          {ph.traps.map((t) => (
            <Card key={t.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[17px] font-semibold text-[var(--ink)]">{t.pair}</strong>
                <AudioBar audioId={t.audio} fallbackText={t.pair} showLoop={false} compact label="聽發音" />
              </div>
              <AlertBox tone="danger" inline className="py-2 text-[13.5px]">
                <strong className="font-semibold text-[var(--danger)]">常見誤讀：</strong>
                {t.wrong}
              </AlertBox>
              <AlertBox tone="ok" inline className="py-2 text-[13.5px] font-semibold">
                <strong className="font-semibold text-[var(--ok)]">正確唸法：</strong>
                {t.right}
              </AlertBox>
              <div className="text-[13px] text-[var(--ink-2)]">{t.mouth}</div>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 pt-2">
        <Button type="button" variant="secondary" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>回主頁</span>
        </Button>
        <Button type="button" variant="primary" onClick={() => onGo('#/memory/methods')}>
          <span>記單字方法</span>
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

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" className="lg:hidden" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <div className="ml-auto">
          <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
        </div>
      </div>

      <h1 className="m-0 text-[22px] font-semibold text-[var(--ink)]">記單字方法</h1>
      <p className="m-0 text-[13.5px] leading-relaxed text-[var(--ink-2)]">{mem.oneLine}</p>

      <SegmentedTabs
        layoutGroup="memory-subtab"
        value={tab}
        onChange={(t) => onGo(`#/memory/${t}`)}
        items={[
          { id: 'methods', label: '4 大記憶法' },
          { id: 'roots', label: '16 字根積木' },
          { id: 'antonyms', label: '12 組反義詞' },
        ]}
      />

      {tab === 'methods' && (
        <div className="flex flex-col gap-3">
          <WordRootLegoVisual />
          {mem.methods.map((m) => (
            <Card key={m.no} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[15.5px] font-semibold text-[var(--ink)]">
                  {m.no}. {m.name}
                </strong>
              </div>
              <div className="mt-1 text-[13.5px] font-semibold text-[var(--accent)]">{m.short}</div>
              <p className="mt-1.5 mb-0 text-[13.5px] leading-relaxed text-[var(--ink-2)]">{m.how}</p>
            </Card>
          ))}
          <Button type="button" variant="primary" size="lg" onClick={() => onGo('#/practice/match')}>
            去做中英配對練習
          </Button>
        </div>
      )}

      {tab === 'roots' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-4 gap-1.5">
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
                  'min-h-[44px] rounded-xl border text-[12.5px] font-semibold cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                  rootFilter === k
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'
                )}
              >
                {lbl}
              </button>
            ))}
          </div>

          {roots.map((r) => (
            <Card key={r.part} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[18px] font-semibold text-[var(--accent)]">{r.part}</span>
                <Badge variant="default">{r.kind}</Badge>
              </div>
              <div className="mt-1 text-[14px] font-semibold text-[var(--ink)]">意思：{r.meaning}</div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {r.words.map((w) => (
                  <span
                    key={w}
                    className="rounded-full bg-[var(--surface-tint)] px-2.5 py-1 text-[12.5px] text-[var(--ink)]"
                  >
                    {w}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'antonyms' && (
        <div className="flex flex-col gap-2.5">
          {mem.antonyms.map((a) => (
            <div key={`${a.a}-${a.b}`} className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => audioEngine.play(a.audioA, a.a, false)}
                className="flex min-h-[60px] flex-col items-start gap-0.5 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/50 p-3 text-left cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--ink)]">
                  <Volume2 className="size-3.5 text-[var(--accent)]" />
                  {a.a}
                </span>
                <span className="text-[12.5px] text-[var(--ink-2)]">{a.aZh}</span>
              </button>
              <button
                type="button"
                onClick={() => audioEngine.play(a.audioB, a.b, false)}
                className="flex min-h-[60px] flex-col items-start gap-0.5 rounded-2xl border border-[var(--warm-border)] bg-[var(--warm-soft)]/55 p-3 text-left cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--ink)]">
                  <Volume2 className="size-3.5 text-[var(--warm)]" />
                  {a.b}
                </span>
                <span className="text-[12.5px] text-[var(--ink-2)]">{a.bZh}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 pt-2">
        <Button type="button" variant="secondary" onClick={() => onGo('#/phonics/syllables')}>
          <ArrowLeft className="size-4" />
          <span>發音與音節</span>
        </Button>
        <Button type="button" variant="primary" onClick={() => onGo('#/grammar/0')}>
          <span>常用句型</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
