import React, { useState } from 'react';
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
import ClickSpark from '@/components/react-bits/click-spark';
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
  const curAlpha = ph.alphabet.find((a) => a.letter === letter) || ph.alphabet[0];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
      </div>

      <h1 className="m-0 text-[22px] font-semibold text-[var(--ink)]">{ph.title}</h1>
      <AlertBox tone="accent">
        <strong className="mr-1.5 font-semibold text-[var(--accent)]">核心心法</strong>
        {ph.oneLine}
      </AlertBox>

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
                <Badge variant="accent" className="font-mono">
                  招式 {r.no}
                </Badge>
                <div className="mt-2 text-[14.5px] font-semibold text-[var(--ink)]">{r.title}</div>
                <div className="mt-1 text-[12.5px] leading-snug text-[var(--ink-2)]">{r.short}</div>
              </Card>
            ))}
          </div>

          <div className="mt-1">
            <h2 className="m-0 text-[16px] font-semibold text-[var(--ink)]">動手點按：音節重音拍點器</h2>
            <p className="mt-1 mb-0 text-[13px] text-[var(--ink-2)]">
              點每個音節積木感受重音彈跳，再按發音鈕跟著女老師唸兩遍。
            </p>
          </div>

          <ClickSpark sparkColor={['#0D7377', '#2DD4BF', '#F59E42']} sparkSize={10} sparkRadius={20} sparkCount={7}>
            <div className="flex flex-col gap-2.5">
              {ph.syllableDrills.map((d, di) => (
                <Card key={d.en} className="p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[16px] font-bold text-[var(--ink)]">{d.en}</span>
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
                          whileTap={{ scale: 0.92 }}
                          animate={popKey === k ? { y: [-5, 0], scale: [1.08, 1] } : {}}
                          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                          onClick={() => {
                            setPopKey(k);
                            audioEngine.play(d.audio, d.en, false);
                            window.setTimeout(() => setPopKey(''), 320);
                          }}
                          className={cn(
                            'min-h-[42px] rounded-xl border px-3.5 font-mono text-[14.5px] font-semibold cursor-pointer',
                            isStress
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] btn-3d'
                              : 'border-[var(--border)] bg-[var(--surface-tint)] text-[var(--ink)] btn-3d-surface'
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
          </ClickSpark>
        </div>
      )}

      {tab === 'alphabet' && (
        <div className="flex flex-col gap-3.5">
          <p className="m-0 text-[13.5px] text-[var(--ink-2)]">點任一英文字母，立刻看嘴型口訣與半導體現場代表字。</p>
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-9">
            {ph.alphabet.map((a) => {
              const active = a.letter === curAlpha.letter;
              return (
                <motion.button
                  key={a.letter}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setLetter(a.letter);
                    audioEngine.speakText(a.sample);
                  }}
                  className={cn(
                    'flex min-h-[44px] items-center justify-center rounded-xl border font-mono text-[15px] font-bold cursor-pointer',
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] btn-3d'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] btn-3d-surface'
                  )}
                >
                  {a.letter}
                </motion.button>
              );
            })}
          </div>

          <Card className="border-[var(--accent-border)]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[28px] font-bold text-[var(--accent)]">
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
                <div className="text-[18px] font-bold text-[var(--ink)]">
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
            台灣工程師最容易唸錯的 8 大發音地雷——改掉這 8 個，外籍主管立刻聽懂。
          </p>
          {ph.traps.map((t) => (
            <Card key={t.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[17px] text-[var(--ink)]">{t.pair}</strong>
                <AudioBar audioId={t.audio} fallbackText={t.pair} showLoop={false} compact label="聽正解" />
              </div>
              <AlertBox tone="danger" className="py-2 text-[13.5px]">
                {t.wrong}
              </AlertBox>
              <AlertBox tone="ok" className="py-2 text-[13.5px] font-semibold">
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
          <span>科學記單字</span>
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
        <Button type="button" variant="secondary" size="sm" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
      </div>

      <h1 className="m-0 text-[22px] font-semibold text-[var(--ink)]">{mem.title}</h1>
      <AlertBox tone="accent">
        <strong className="mr-1.5 font-semibold text-[var(--accent)]">背詞捷徑</strong>
        {mem.oneLine}
      </AlertBox>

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
                <strong className="text-[15.5px] text-[var(--ink)]">
                  {m.no}. {m.name}
                </strong>
                <Badge variant="accent">必學</Badge>
              </div>
              <div className="mt-1 text-[13.5px] font-semibold text-[var(--accent)]">{m.short}</div>
              <p className="mt-1.5 mb-0 text-[13.5px] leading-relaxed text-[var(--ink-2)]">{m.how}</p>
            </Card>
          ))}
          <Button type="button" variant="primary" size="lg" onClick={() => onGo('#/practice/match')}>
            馬上玩「中英配對消消樂」驗收記憶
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
                  'min-h-[38px] rounded-xl border text-[12.5px] font-semibold cursor-pointer',
                  rootFilter === k
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] btn-3d'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] btn-3d-surface'
                )}
              >
                {lbl}
              </button>
            ))}
          </div>

          {roots.map((r) => (
            <Card key={r.part} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[18px] font-bold text-[var(--accent)]">{r.part}</span>
                <Badge variant="default">{r.kind}</Badge>
              </div>
              <div className="mt-1 text-[14px] font-semibold text-[var(--ink)]">意思：{r.meaning}</div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {r.words.map((w) => (
                  <span
                    key={w}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface-tint)] px-2.5 py-1 text-[12.5px] text-[var(--ink)]"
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
            <Card key={`${a.a}-${a.b}`} className="grid grid-cols-2 gap-2.5 p-3">
              <button
                type="button"
                onClick={() => audioEngine.play(a.audioA, a.a, false)}
                className="flex flex-col items-start gap-0.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/50 p-3 text-left cursor-pointer btn-3d-surface"
              >
                <span className="inline-flex items-center gap-1.5 text-[15px] font-bold text-[var(--ink)]">
                  <Volume2 className="size-3.5 text-[var(--accent)]" />
                  {a.a}
                </span>
                <span className="text-[12.5px] text-[var(--ink-2)]">{a.aZh}</span>
              </button>
              <button
                type="button"
                onClick={() => audioEngine.play(a.audioB, a.b, false)}
                className="flex flex-col items-start gap-0.5 rounded-xl border border-[var(--warm-border)] bg-[var(--warm-soft)]/55 p-3 text-left cursor-pointer btn-3d-surface"
              >
                <span className="inline-flex items-center gap-1.5 text-[15px] font-bold text-[var(--ink)]">
                  <Volume2 className="size-3.5 text-[var(--warm)]" />
                  {a.b}
                </span>
                <span className="text-[12.5px] text-[var(--ink-2)]">{a.bZh}</span>
              </button>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 pt-2">
        <Button type="button" variant="secondary" onClick={() => onGo('#/phonics/syllables')}>
          <ArrowLeft className="size-4" />
          <span>發音特訓</span>
        </Button>
        <Button type="button" variant="primary" onClick={() => onGo('#/grammar/0')}>
          <span>圖解文法館</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
