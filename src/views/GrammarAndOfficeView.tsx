'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Copy, List, Puzzle } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { audioEngine, celebrateWin } from '@/lib/audio';
import { motionTokens, springs } from '@/lib/motion-tokens';
import {
  AlertBox,
  Badge,
  BookmarkButton,
  Button,
  Card,
  ProgressBar,
  SegmentedTabs,
} from '@/components/ui/primitives';
import { GrammarFlowSvg } from '@/components/visuals/GrammarFlowSvg';
import { KaraokeTranscript } from '@/components/audio/KaraokeTranscript';
import { CheckIcon, RotateCcwIcon } from '@/components/icons/AnimatedIcons';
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
  const celebratedRef = useRef(false);

  useEffect(() => {
    setPicked([]);
    celebratedRef.current = false;
  }, [lesson.id]);

  const totalTokens = lesson.builder.tokens.length;
  const isComplete = picked.length === totalTokens;
  const isSolved = isComplete && picked.every((v, i) => v === i);
  const isWrong = isComplete && !isSolved;

  useEffect(() => {
    if (isSolved && !celebratedRef.current) {
      celebratedRef.current = true;
      celebrateWin();
      audioEngine.play(lesson.builder.audioId, lesson.builder.tokens.join(' '), false);
      toast.success('排句成功！立即跟讀 KTV', { id: 'grammar-solve' });
    }
  }, [isSolved, lesson.builder.audioId, lesson.builder.tokens]);

  const handlePickToken = (tidx: number) => {
    setPicked((prev) => {
      if (prev.includes(tidx) || prev.length === totalTokens) return prev;
      return [...prev, tidx];
    });
  };

  const handleUnpickToken = (tidx: number) => {
    if (isSolved) return;
    setPicked((prev) => prev.filter((x) => x !== tidx));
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
        <h1 className="m-0 text-[24px] font-semibold leading-tight text-[var(--ink)]">常用句型與排句工坊</h1>
        <p className="mt-1.5 mb-0 text-[14px] text-[var(--ink-2)]">{gr.oneLine}</p>
      </div>

      {/* Horizontal pill ribbon */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {gr.lessons.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onGo(`#/grammar/${i}`)}
            className={cn(
              'min-h-[44px] shrink-0 rounded-full border px-4 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
              i === safeIdx
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
            )}
          >
            {item.short}
          </button>
        ))}
      </div>

      {/* Animated SVG Directional Grammar Flow */}
      <GrammarFlowSvg diagram={lesson.diagram} />

      {/* Core Rule & Taiwan Pitfall */}
      <Card className="flex flex-col gap-3.5">
        <h2 className="m-0 text-[18px] font-semibold leading-snug text-[var(--ink)]">
          <span className="mr-1.5 font-mono text-[14px] text-[var(--accent)] tabular-nums">
            {safeIdx + 1}/{gr.lessons.length}
          </span>
          {lesson.title}
        </h2>
        <p className="m-0 text-[14.5px] leading-relaxed text-[var(--ink-2)]">{lesson.rule}</p>
        <AlertBox tone="warm" inline>
          <strong className="font-semibold text-[var(--warm)]">台式常犯錯：</strong>
          {lesson.pitfall}
        </AlertBox>
      </Card>

      {/* 3 Industry KTV Audio Examples */}
      <Card className="flex flex-col gap-4">
        <h2 className="m-0 text-[16px] font-semibold text-[var(--ink)]">行業與職場實戰例句（KTV 同步）</h2>
        <div className="divide-y divide-[var(--border)]">
          {lesson.examples.map((ex, ei) => (
            <div key={ex.audioId} className="py-4 first:pt-0 last:pb-0">
              <KaraokeTranscript
                audioId={ex.audioId}
                text={ex.en}
                zh={ex.zh}
                scaffold={scaffold}
                voice="coach_f_us"
                manifest={data.manifest}
                compact
                label={`例句 ${ei + 1}`}
              />
            </div>
          ))}
        </div>
      </Card>

      {/* Interactive Motion Flying-Tile Sentence Lego Builder */}
      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--ink)]">
            <Puzzle className="size-4 text-[var(--accent)]" />
            <span>磁吸積木排句練習</span>
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              celebratedRef.current = false;
              setPicked([]);
            }}
          >
            <RotateCcwIcon size={15} />
            <span>重排</span>
          </Button>
        </div>
        <div className="text-[15px] font-semibold text-[var(--ink)]">{lesson.builder.zhPrompt}</div>

        {/* Target Answer Slot */}
        <motion.div
          animate={isWrong ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: motionTokens.duration.fast }}
          className={cn(
            'answer-slot flex min-h-[62px] flex-wrap items-center gap-2 rounded-[14px] p-3.5 transition-colors duration-200',
            isSolved
              ? 'ok bg-[var(--ok-soft)] ring-2 ring-[var(--ok)]'
              : isWrong
                ? 'bg-[var(--warm-soft)] ring-2 ring-[var(--warm)]'
                : 'bg-[var(--surface-tint)]/80'
          )}
        >
          {picked.length === 0 ? (
            <span className="text-[13.5px] text-[var(--ink-2)]">依序點下方積木，拼出正確英文順序</span>
          ) : (
            picked.map((tidx) => (
              <motion.button
                key={`picked-${tidx}`}
                layoutId={`gb-${lesson.id}-${tidx}`}
                type="button"
                onClick={() => handleUnpickToken(tidx)}
                transition={springs.snappy}
                className={cn(
                  'min-h-[44px] min-w-[44px] rounded-[12px] px-3.5 text-[14.5px] font-semibold cursor-pointer transition-transform duration-100 ease-out active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100',
                  isSolved
                    ? 'bg-[var(--ok)] text-[var(--ok-ink)]'
                    : 'bg-[var(--accent)] text-[var(--accent-ink)]'
                )}
              >
                {lesson.builder.tokens[tidx]}
              </motion.button>
            ))
          )}
        </motion.div>

        {/* Word Bank */}
        {!isSolved && (
          <div className="flex flex-wrap gap-2">
            {bankOrder.map((tidx) => {
              const used = picked.includes(tidx);
              return (
                <div key={`slot-${tidx}`} className="relative min-h-[44px]">
                  {used ? (
                    <span className="inline-flex min-h-[44px] items-center rounded-[12px] bg-[var(--surface-tint)]/60 px-3.5 text-[14.5px] text-transparent select-none">
                      {lesson.builder.tokens[tidx]}
                    </span>
                  ) : (
                    <motion.button
                      layoutId={`gb-${lesson.id}-${tidx}`}
                      type="button"
                      data-gb-pick={lesson.id}
                      data-tidx={tidx}
                      onClick={() => handlePickToken(tidx)}
                      transition={springs.snappy}
                      className="min-h-[44px] min-w-[44px] rounded-[12px] bg-[var(--surface-tint)] px-3.5 text-[14.5px] font-semibold text-[var(--ink)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100"
                    >
                      {lesson.builder.tokens[tidx]}
                    </motion.button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {isSolved && (
          <div className="rounded-[14px] border border-[var(--ok-border)] bg-[var(--ok-soft)]/50 p-4">
            <div className="mb-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--ok)]">
              <CheckIcon size={16} active />
              <span>拼句完全正確！跟著 KTV 唸一遍：</span>
            </div>
            <KaraokeTranscript
              audioId={lesson.builder.audioId}
              text={lesson.builder.tokens.join(' ')}
              zh={lesson.builder.zhPrompt}
              voice="coach_f_us"
              manifest={data.manifest}
              compact
              label="聽完整句子"
            />
          </div>
        )}
        {isWrong && (
          <AlertBox tone="warm" inline>
            順序還差一點點，點上方已選積木即可彈回，或按「重排」再試。
          </AlertBox>
        )}
      </Card>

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
        <span className="font-mono text-[13px] font-semibold text-[var(--ink-2)] tabular-nums">
          {safeIdx + 1} / {gr.lessons.length}
        </span>
        {safeIdx < gr.lessons.length - 1 ? (
          <Button type="button" variant="primary" onClick={() => onGo(`#/grammar/${safeIdx + 1}`)}>
            <span>下一套句型</span>
            <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button type="button" variant="primary" onClick={() => onGo('#/office/office/0')}>
            <span>辦公室與日常英文</span>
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
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const sec = off.sections.find((s) => s.id === tab) || off.sections[0];
  const safeIdx = Math.max(0, Math.min(idx, sec.items.length - 1));
  const item = sec.items[safeIdx];
  const voiceKey = tab === 'meeting' ? 'lead_m_uk' : 'peer_m_casual';

  const handleCopyEmail = async (id: string, subject: string, body: string) => {
    const full = `Subject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(full);
      setCopiedId(id);
      toast.success('已複製英文 Email 範本', { id: 'email-copy' });
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      toast.info('請長按文字手動複製', { id: 'email-copy' });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" className="lg:hidden" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <div className="ml-auto flex items-center gap-2">
          {tab !== 'emails' && (
            <Button type="button" variant="secondary" size="sm" onClick={() => setListMode((v) => !v)}>
              <List className="size-4" />
              <span>{listMode ? '單句專注' : '全部清單'}</span>
            </Button>
          )}
          <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
        </div>
      </div>

      <div>
        <h1 className="m-0 text-[24px] font-semibold leading-tight text-[var(--ink)]">辦公室、會議與出差英文</h1>
        <p className="mt-1.5 mb-0 text-[14px] text-[var(--ink-2)]">{off.oneLine}</p>
      </div>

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

      {/* Contextual Studio Illustration Banner */}
      <Card className="overflow-hidden p-0">
        <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr]">
          <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--surface-tint)] sm:aspect-auto sm:h-full">
            <img
              src={tab === 'daily' ? './images/scene_business_travel.webp' : './images/pic_office.webp'}
              alt={tab === 'daily' ? '海外出差登機證、飯店與報帳場景' : '外商辦公室與視訊會議桌面場景'}
              className="studio-img size-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center gap-1 p-4">
            <Badge variant={tab === 'meeting' ? 'warm' : 'accent'} className="self-start">
              {tab === 'daily'
                ? '海外出差與飯店報帳'
                : tab === 'meeting'
                  ? 'Oliver · 英式資深技師跨國會議'
                  : tab === 'emails'
                    ? '6 套即用英文 Email'
                    : 'Jake · 美式男同事辦公室日常'}
            </Badge>
            <p className="m-0 text-[13.5px] leading-relaxed text-[var(--ink-2)]">
              {tab === 'emails'
                ? '外商工程師天天用的 6 套英文信件範本，點一下右上角直接複製套用。'
                : sec.desc}
            </p>
          </div>
        </div>
      </Card>

      {tab === 'emails' ? (
        <div className="flex flex-col gap-4">
          {off.emails.map((em) => (
            <Card key={em.id} className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-[15.5px] text-[var(--ink)]">{em.title}</strong>
                <Button
                  type="button"
                  variant={copiedId === em.id ? 'ok' : 'secondary'}
                  size="sm"
                  onClick={() => handleCopyEmail(em.id, em.subject, em.body)}
                >
                  {copiedId === em.id ? <CheckIcon size={15} active /> : <Copy className="size-3.5" />}
                  <span>{copiedId === em.id ? '已複製' : '複製'}</span>
                </Button>
              </div>
              <div className="text-[13px] font-semibold text-[var(--accent)]">Subject: {em.subject}</div>
              <pre className="m-0 overflow-x-auto whitespace-pre-wrap rounded-[12px] bg-[var(--surface-tint)]/80 p-4 font-sans text-[13.5px] leading-relaxed text-[var(--ink)]">
                {em.body}
              </pre>
              <div className="rounded-[12px] bg-[var(--surface-tint)] px-3.5 py-2.5 text-[13px] text-[var(--ink-2)]">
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
              className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left cursor-pointer"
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
        <div className="flex flex-col gap-4">
          <ProgressBar value={((safeIdx + 1) / sec.items.length) * 100} />
          <Card className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="accent">{item.tag}</Badge>
              <span className="font-mono text-[12px] text-[var(--ink-3)] tabular-nums">
                {safeIdx + 1} / {sec.items.length}
              </span>
            </div>

            <KaraokeTranscript
              audioId={item.audioId}
              text={item.en}
              zh={item.zh}
              syllables={item.syllables}
              cueZh={`${item.tag}：${item.zh}`}
              scaffold={scaffold}
              voice={voiceKey}
              manifest={data.manifest}
              label="KTV 跟讀播放"
            />

            <div className="rounded-[12px] bg-[var(--surface-tint)] px-4 py-3 text-[13.5px] text-[var(--ink-2)]">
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
            <span className="font-mono text-[13px] font-semibold text-[var(--ink-2)] tabular-nums">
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
