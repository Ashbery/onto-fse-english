import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, List, Puzzle, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { audioEngine, celebrateWin } from '@/lib/audio';
import {
  AlertBox,
  AudioBar,
  Badge,
  BilingualBlock,
  BookmarkButton,
  Button,
  Card,
  ProgressBar,
  SegmentedTabs,
} from '@/components/ui/primitives';
import { GrammarBlueprint } from '@/components/visuals/InteractivePictureLab';
import ClickSpark from '@/components/react-bits/click-spark';
import type { AllCurriculumData, ScaffoldMode } from '@/lib/types';

function deterministicShuffle(len: number, seed: number): number[] {
  const arr = Array.from({ length: len }, (_, i) => i);
  for (let i = len - 1; i > 0; i--) {
    const j = (seed * 7 + i * 3) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, idx) => v === idx) && len > 1) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export function GrammarView({
  data,
  idx,
  scaffold,
  bookmarked,
  onToggleBookmark,
  onGo,
}: {
  data: AllCurriculumData;
  idx: number;
  scaffold: ScaffoldMode;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  onGo: (hash: string) => void;
}) {
  const gr = data.grammar;
  const safeIdx = Math.max(0, Math.min(idx, gr.lessons.length - 1));
  const lesson = gr.lessons[safeIdx];

  const bankOrder = useMemo(
    () => deterministicShuffle(lesson.builder.tokens.length, safeIdx + 3),
    [lesson.builder.tokens.length, safeIdx]
  );

  const [picked, setPicked] = useState<number[]>([]);
  const [shakeCount, setShakeCount] = useState(0);

  useEffect(() => {
    setPicked([]);
    setShakeCount(0);
  }, [lesson.id]);

  const totalTokens = lesson.builder.tokens.length;
  const isComplete = picked.length === totalTokens;
  const isSolved = isComplete && picked.every((v, i) => v === i);
  const isWrong = isComplete && !isSolved;

  const handlePickToken = (tidx: number) => {
    if (picked.includes(tidx) || isSolved) return;
    const next = [...picked, tidx];
    setPicked(next);
    if (next.length === totalTokens) {
      if (next.every((v, i) => v === i)) {
        celebrateWin();
        audioEngine.play(lesson.builder.audioId, lesson.builder.tokens.join(' '), false);
        toast.success('答對了');
      } else {
        setShakeCount((c) => c + 1);
      }
    }
  };

  const handleUnpickToken = (tidx: number) => {
    if (isSolved) return;
    setPicked((prev) => prev.filter((x) => x !== tidx));
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
      </div>

      <h1 className="m-0 text-[22px] font-semibold text-[var(--ink)]">{gr.title}</h1>

      {/* Horizontal pill ribbon */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {gr.lessons.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onGo(`#/grammar/${i}`)}
            className={cn(
              'min-h-[38px] shrink-0 rounded-full border px-3.5 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors',
              i === safeIdx
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
            )}
          >
            {item.short}
          </button>
        ))}
      </div>

      {/* Motion Visual Grammar Blueprint */}
      <GrammarBlueprint diagram={lesson.diagram} />

      {/* Core Rule & Taiwan Pitfall */}
      <Card className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="accent" className="font-mono">
            文法 {safeIdx + 1} / {gr.lessons.length}
          </Badge>
        </div>
        <h2 className="m-0 text-[18px] font-semibold leading-snug text-[var(--ink)]">{lesson.title}</h2>
        <p className="m-0 text-[14.5px] leading-relaxed text-[var(--ink-2)]">{lesson.rule}</p>
        <AlertBox tone="warm">
          <strong className="font-semibold text-[var(--warm)]">台式常犯錯：</strong>
          {lesson.pitfall}
        </AlertBox>
      </Card>

      {/* 3 Industry Audio Examples */}
      <Card className="flex flex-col gap-3">
        <h2 className="m-0 text-[15.5px] font-semibold text-[var(--ink)]">行業與職場實戰例句</h2>
        <div className="divide-y divide-[var(--border)]">
          {lesson.examples.map((ex, ei) => (
            <div key={ex.audioId} className="py-3 first:pt-0 last:pb-0">
              <BilingualBlock en={ex.en} zh={ex.zh} scaffold={scaffold} />
              <AudioBar audioId={ex.audioId} fallbackText={ex.en} showLoop={false} compact label={`聽例句 ${ei + 1}`} />
            </div>
          ))}
        </div>
      </Card>

      {/* Interactive Motion Flying-Tile Sentence Lego Builder */}
      <ClickSpark sparkColor={['#0D7377', '#2DD4BF', '#15803D']} sparkSize={11} sparkRadius={22} sparkCount={8}>
        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--ink)]">
              <Puzzle className="size-4 text-[var(--accent)]" />
              <span>排排看造句</span>
            </span>
            <Button type="button" variant="secondary" size="sm" onClick={() => setPicked([])}>
              <RotateCcw className="size-3.5" />
              <span>重排</span>
            </Button>
          </div>
          <div className="text-[14.5px] font-semibold text-[var(--ink)]">{lesson.builder.zhPrompt}</div>

          {/* Target Answer Slot */}
          <motion.div
            key={shakeCount}
            animate={isWrong ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.34 }}
            className={cn(
              'answer-slot flex min-h-[58px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3 transition-colors duration-200',
              isSolved
                ? 'ok border-solid border-[var(--ok)] bg-[var(--ok-soft)]'
                : isWrong
                  ? 'border-[var(--warm)] bg-[var(--warm-soft)]'
                  : 'border-[var(--border)] bg-[var(--bg)]'
            )}
          >
            {picked.length === 0 ? (
              <span className="text-[13px] text-[var(--ink-3)]">依序點下方單字排成完整句子</span>
            ) : (
              picked.map((tidx) => (
                <motion.button
                  key={`picked-${tidx}`}
                  layoutId={`gb-${lesson.id}-${tidx}`}
                  type="button"
                  onClick={() => handleUnpickToken(tidx)}
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  className={cn(
                    'min-h-[40px] rounded-xl px-3.5 font-mono text-[14px] font-semibold cursor-pointer',
                    isSolved
                      ? 'bg-[var(--ok)] text-white btn-3d-ok'
                      : 'bg-[var(--accent)] text-[var(--accent-ink)] btn-3d'
                  )}
                >
                  {lesson.builder.tokens[tidx]}
                </motion.button>
              ))
            )}
          </motion.div>

          {/* Word Bank */}
          <div className="flex flex-wrap gap-2">
            {bankOrder.map((tidx) => {
              const used = picked.includes(tidx);
              return (
                <div key={`slot-${tidx}`} className="relative min-h-[42px]">
                  {used ? (
                    <span className="inline-flex min-h-[42px] items-center rounded-xl border border-dashed border-[var(--border)] px-3.5 font-mono text-[14px] text-transparent select-none">
                      {lesson.builder.tokens[tidx]}
                    </span>
                  ) : (
                    <motion.button
                      layoutId={`gb-${lesson.id}-${tidx}`}
                      type="button"
                      data-gb-pick={lesson.id}
                      data-tidx={tidx}
                      onClick={() => handlePickToken(tidx)}
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 font-mono text-[14px] font-semibold text-[var(--ink)] cursor-pointer btn-3d-surface"
                    >
                      {lesson.builder.tokens[tidx]}
                    </motion.button>
                  )}
                </div>
              );
            })}
          </div>

          {isSolved && (
            <AlertBox tone="ok">
              <strong className="font-semibold text-[var(--ok)]">答對了。</strong>
              點下方聽完整句子：
              <AudioBar
                audioId={lesson.builder.audioId}
                fallbackText={lesson.builder.tokens.join(' ')}
                showLoop={false}
                compact
                label="聽完整句子"
              />
            </AlertBox>
          )}
          {isWrong && (
            <AlertBox tone="warm">順序還差一點點！點上方已選詞塊即可彈回，或按「重排」再試。</AlertBox>
          )}
        </Card>
      </ClickSpark>

      <div className="flex items-center justify-between gap-2 pt-1">
        <Button
          type="button"
          variant="secondary"
          disabled={safeIdx === 0}
          onClick={() => onGo(`#/grammar/${safeIdx - 1}`)}
        >
          <ArrowLeft className="size-4" />
          <span>上一套</span>
        </Button>
        <span className="font-mono text-[13px] font-semibold text-[var(--ink-2)]">
          {safeIdx + 1} / {gr.lessons.length}
        </span>
        {safeIdx < gr.lessons.length - 1 ? (
          <Button type="button" variant="primary" onClick={() => onGo(`#/grammar/${safeIdx + 1}`)}>
            <span>下一套文法</span>
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button type="button" variant="primary" onClick={() => onGo('#/office/office/0')}>
            <span>辦公室英文</span>
            <ArrowRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

export function OfficeView({
  data,
  sub,
  idx,
  scaffold,
  bookmarked,
  onToggleBookmark,
  onGo,
}: {
  data: AllCurriculumData;
  sub: string;
  idx: number;
  scaffold: ScaffoldMode;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  onGo: (hash: string) => void;
}) {
  const off = data.office;
  const tab = (['office', 'meeting', 'emails', 'daily'].includes(sub) ? sub : 'office') as
    | 'office'
    | 'meeting'
    | 'emails'
    | 'daily';
  const [listMode, setListMode] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sec = off.sections.find((s) => s.id === tab) || off.sections[0];
  const safeIdx = Math.max(0, Math.min(idx, sec.items.length - 1));
  const item = sec.items[safeIdx];

  const handleCopyEmail = async (id: string, subject: string, body: string) => {
    const full = `Subject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(full);
      setCopiedId(id);
      toast.success('已複製英文 Email 範本！');
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      toast.info('請長按文字手動複製');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <div className="flex items-center gap-2">
          {tab !== 'emails' && (
            <Button type="button" variant="secondary" size="sm" onClick={() => setListMode((v) => !v)}>
              <List className="size-4" />
              <span>{listMode ? '單句專注' : '全部清單'}</span>
            </Button>
          )}
          <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
        </div>
      </div>

      <h1 className="m-0 text-[22px] font-semibold text-[var(--ink)]">{off.title}</h1>

      <SegmentedTabs
        layoutGroup="office-subtab"
        value={tab}
        onChange={(t) => {
          setListMode(false);
          onGo(t === 'emails' ? '#/office/emails' : `#/office/${t}/0`);
        }}
        items={[
          { id: 'office', label: '辦公室' },
          { id: 'meeting', label: '視訊會議' },
          { id: 'emails', label: '英文信件' },
          { id: 'daily', label: '生活出差' },
        ]}
      />

      {tab === 'emails' ? (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-[13.5px] text-[var(--ink-2)]">
            6 套外商工程師天天用的英文 Email 範本，點一下右上角即可直接複製套用。
          </p>
          {off.emails.map((em) => (
            <Card key={em.id} className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[15px] text-[var(--ink)]">{em.title}</strong>
                <Button
                  type="button"
                  variant={copiedId === em.id ? 'ok' : 'secondary'}
                  size="sm"
                  onClick={() => handleCopyEmail(em.id, em.subject, em.body)}
                >
                  {copiedId === em.id ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  <span>{copiedId === em.id ? '已複製' : '複製'}</span>
                </Button>
              </div>
              <div className="text-[12.5px] font-semibold text-[var(--accent)]">Subject: {em.subject}</div>
              <pre className="m-0 overflow-x-auto whitespace-pre-wrap rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 font-sans text-[13.5px] leading-relaxed text-[var(--ink)]">
                {em.body}
              </pre>
              <div className="rounded-xl bg-[var(--surface-tint)] px-3 py-2 text-[13px] text-[var(--ink-2)]">
                <strong className="font-semibold text-[var(--ink)]">使用秘訣：</strong>
                {em.zh}
              </div>
            </Card>
          ))}
        </div>
      ) : listMode ? (
        <Card className="divide-y divide-[var(--border)] p-0">
          {sec.items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              onClick={() => {
                setListMode(false);
                onGo(`#/office/${tab}/${i}`);
              }}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[12px] font-semibold text-[var(--accent)]">{it.tag}</div>
                <div className="mt-0.5 text-[14.5px] font-semibold text-[var(--ink)]">{it.en}</div>
                <div className="text-[13px] text-[var(--ink-2)]">{it.zh}</div>
              </div>
              <Badge variant="default">練習</Badge>
            </button>
          ))}
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          <ProgressBar value={((safeIdx + 1) / sec.items.length) * 100} />
          <Card className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="accent">{item.tag}</Badge>
              <span className="font-mono text-[12px] text-[var(--ink-3)]">
                {safeIdx + 1} / {sec.items.length}
              </span>
            </div>
            <BilingualBlock
              en={item.en}
              zh={item.zh}
              syllables={item.syllables}
              cueZh={`${item.tag}：${item.zh}`}
              scaffold={scaffold}
            />
            <AudioBar audioId={item.audioId} fallbackText={item.en} label="女老師帶唸" />
            <div className="rounded-xl bg-[var(--surface-tint)] px-3.5 py-2.5 text-[13.5px] text-[var(--ink-2)]">
              <strong className="font-semibold text-[var(--ink)]">場景提示：</strong>
              {item.tip}
            </div>
          </Card>

          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={safeIdx === 0}
              onClick={() => onGo(`#/office/${tab}/${safeIdx - 1}`)}
            >
              <ArrowLeft className="size-4" />
              <span>上一句</span>
            </Button>
            <span className="font-mono text-[13px] font-semibold text-[var(--ink-2)]">
              {safeIdx + 1} / {sec.items.length}
            </span>
            {safeIdx < sec.items.length - 1 ? (
              <Button type="button" variant="primary" onClick={() => onGo(`#/office/${tab}/${safeIdx + 1}`)}>
                <span>下一句</span>
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button type="button" variant="primary" onClick={() => onGo('#/office/emails')}>
                <span>看英文信件</span>
                <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
