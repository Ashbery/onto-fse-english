'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, List, Play, Square } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { celebrateWin } from '@/lib/audio';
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
import { SopFourBoxBadge } from '@/components/visuals/InteractivePictureLab';
import { KaraokeTranscript } from '@/components/audio/KaraokeTranscript';
import { SyllableScoopWord, parseSyllablesToScoops } from '@/components/phonics/SyllableScoopWord';
import { MasteryRing } from '@/components/motion/MasteryRing';
import { SlidingNumber } from '@/components/motion/SlidingNumber';
import { RotateCcwIcon } from '@/components/icons/AnimatedIcons';
import type { AllCurriculumData, ProfileData, ScaffoldMode, WeekData } from '@/lib/types';

function weekPhaseImage(weekNum: number): string {
  if (weekNum <= 3) return './images/phase_1_icebreaker.webp';
  if (weekNum <= 6) return './images/phase_2_field_ops.webp';
  if (weekNum <= 9) return './images/phase_3_troubleshoot.webp';
  return './images/phase_4_interview_sop.webp';
}

export function WeekView({
  data,
  week,
  sub,
  idx,
  scaffold,
  profileData,
  bookmarked,
  onToggleBookmark,
  onRecordQuiz,
  onGo,
}: {
  data: AllCurriculumData;
  week: WeekData;
  sub: string;
  idx: number;
  scaffold: ScaffoldMode;
  profileData: ProfileData;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  onRecordQuiz: (qKey: string, picked: number, ok: boolean, prompt: string, rightAnswer: string, tip: string) => void;
  onGo: (hash: string) => void;
}) {
  const tab = (['vocab', 'frames', 'spoken', 'quiz'].includes(sub) ? sub : 'vocab') as
    | 'vocab'
    | 'frames'
    | 'spoken'
    | 'quiz';
  const [listMode, setListMode] = useState(false);

  const nextWeek = data.weeks.find((w) => w.week === week.week + 1);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => onGo('#/catalog')}>
          <ArrowLeft className="size-4" />
          <span>12 週課程</span>
        </Button>
        <div className="flex items-center gap-2">
          {tab === 'vocab' && (
            <Button type="button" variant="secondary" size="sm" onClick={() => setListMode((v) => !v)}>
              <List className="size-4" />
              <span>{listMode ? '單字專注' : '12 詞總覽'}</span>
            </Button>
          )}
          <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
        </div>
      </div>

      {/* Phase Artwork Mini-Banner */}
      <Card className="overflow-hidden p-0">
        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr]">
          <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--surface-tint)] sm:aspect-auto sm:h-full">
            <img
              src={weekPhaseImage(week.week)}
              alt={`第 ${week.week} 週主題場景：${week.phase}`}
              className="studio-img size-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center gap-1.5 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent" className="font-mono tabular-nums">
                W{String(week.week).padStart(2, '0')}
              </Badge>
              <span className="text-[12.5px] font-medium text-[var(--ink-2)]">{week.phase}</span>
            </div>
            <h1 className="m-0 text-[20px] font-semibold leading-snug text-[var(--ink)]">{week.title}</h1>
            <p className="m-0 text-[13.5px] leading-relaxed text-[var(--ink-2)]">{week.oneLine}</p>
          </div>
        </div>
      </Card>

      <SegmentedTabs
        layoutGroup="week-subtab"
        value={tab}
        onChange={(t) => {
          setListMode(false);
          onGo(`#/week/${week.id}/${t}/0`);
        }}
        items={[
          { id: 'vocab', label: `詞彙(${week.vocab.length})` },
          { id: 'frames', label: `句骨(${week.frames.length})` },
          { id: 'spoken', label: `口語(${week.spoken.length})` },
          { id: 'quiz', label: `小測(${week.quickCheck.length})` },
        ]}
      />

      {tab === 'vocab' &&
        (listMode ? (
          <Card className="divide-y divide-[var(--border)] p-0">
            {week.vocab.map((v, i) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setListMode(false);
                  onGo(`#/week/${week.id}/vocab/${i}`);
                }}
                className="flex min-h-[56px] w-full items-center justify-between gap-2 px-5 py-3.5 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[15.5px] font-semibold text-[var(--ink)]">{v.en}</div>
                  <div className="font-mono text-[12.5px] text-[var(--accent)]">{v.syllables}</div>
                  <div className="text-[13px] text-[var(--ink-2)]">{v.zh}</div>
                </div>
                <Badge variant="default" className="tabular-nums">
                  {i + 1}/{week.vocab.length}
                </Badge>
              </button>
            ))}
          </Card>
        ) : (
          (() => {
            const safeIdx = Math.max(0, Math.min(idx, week.vocab.length - 1));
            const v = week.vocab[safeIdx];
            const matchingScoop = data.phonics.scoopWords?.find(
              (sw) => sw.word.toLowerCase() === v.en.toLowerCase()
            );
            const scoops = matchingScoop
              ? matchingScoop.syllables
              : parseSyllablesToScoops(v.en, v.syllables);

            return (
              <div className="flex flex-col gap-4">
                <ProgressBar value={((safeIdx + 1) / week.vocab.length) * 100} />
                <Card className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="accent">核心詞彙 · CLOVER 畫弧</Badge>
                    <span className="font-mono text-[12px] text-[var(--ink-3)] tabular-nums">
                      {safeIdx + 1} / {week.vocab.length}
                    </span>
                  </div>

                  <div>
                    <div className="text-[28px] font-semibold leading-tight text-[var(--ink)]">{v.en}</div>
                    <div className="mt-1.5 text-[16px] font-semibold text-[var(--ink-2)]">{v.zh}</div>
                  </div>

                  {/* Interactive CLOVER Syllable Scoops */}
                  <SyllableScoopWord
                    word={v.en}
                    syllables={scoops}
                    audioId={v.audioWord}
                    hideWordTitle
                    showLegend={false}
                  />

                  <AudioBar
                    audioId={v.audioWord}
                    voice="coach_f_us"
                    manifest={data.manifest}
                    fallbackText={v.en}
                    label="聽單字發音"
                  />

                  {v.mouthTip && (
                    <div className="rounded-[12px] bg-[var(--surface-tint)] px-4 py-3 text-[13.5px] text-[var(--ink-2)]">
                      <strong className="font-semibold text-[var(--ink)]">拼讀口訣：</strong>
                      {v.mouthTip}
                    </div>
                  )}
                  {v.analogy && (
                    <div className="rounded-[12px] bg-[var(--surface-tint)] px-4 py-3 text-[13.5px] text-[var(--ink-2)]">
                      <strong className="font-semibold text-[var(--ink)]">現場比喻：</strong>
                      {v.analogy}
                    </div>
                  )}

                  <div className="border-t border-[var(--border)] pt-4">
                    <div className="mb-2 text-[12.5px] font-semibold text-[var(--ink-3)]">實戰例句（KTV 逐字跟讀）</div>
                    <KaraokeTranscript
                      audioId={v.audioEx}
                      text={v.exampleEn}
                      zh={v.exampleZh}
                      scaffold={scaffold}
                      voice="engineer_f_us"
                      manifest={data.manifest}
                      label="聽完整例句"
                    />
                  </div>
                </Card>

                <div className="flex items-center justify-between gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={safeIdx === 0}
                    onClick={() => onGo(`#/week/${week.id}/vocab/${safeIdx - 1}`)}
                  >
                    <ArrowLeft className="size-4" />
                    <span>上一個</span>
                  </Button>
                  <span className="font-mono text-[13px] font-semibold text-[var(--ink-2)] tabular-nums">
                    {safeIdx + 1} / {week.vocab.length}
                  </span>
                  {safeIdx < week.vocab.length - 1 ? (
                    <Button type="button" variant="primary" onClick={() => onGo(`#/week/${week.id}/vocab/${safeIdx + 1}`)}>
                      <span>下一個詞</span>
                      <ArrowRight className="size-4" />
                    </Button>
                  ) : (
                    <Button type="button" variant="primary" onClick={() => onGo(`#/week/${week.id}/frames/0`)}>
                      <span>進積木句骨</span>
                      <ArrowRight className="size-4" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })()
        ))}

      {tab === 'frames' &&
        (() => {
          const safeIdx = Math.max(0, Math.min(idx, week.frames.length - 1));
          const f = week.frames[safeIdx];
          return (
            <div className="flex flex-col gap-4">
              <Card className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="accent">積木句骨</Badge>
                  <span className="font-mono text-[12px] text-[var(--ink-3)] tabular-nums">
                    {safeIdx + 1} / {week.frames.length}
                  </span>
                </div>
                <div className="border-t border-[var(--border)] pt-3 font-mono text-[16px] font-semibold leading-relaxed text-[var(--accent)]">
                  {f.pattern}
                </div>
                <div className="text-[14.5px] font-medium text-[var(--ink-2)]">{f.zh}</div>
                <div className="rounded-[12px] bg-[var(--surface-tint)] px-4 py-3 text-[13.5px] text-[var(--ink-2)]">
                  <strong className="font-semibold text-[var(--ink)]">為什麼好用：</strong>
                  {f.whyItWorks}
                </div>
                <div className="divide-y divide-[var(--border)]">
                  {f.examples.map((ex, ei) => (
                    <div key={ex.audioId} className="py-4 first:pt-1 last:pb-0">
                      <KaraokeTranscript
                        audioId={ex.audioId}
                        text={ex.en}
                        zh={ex.zh}
                        scaffold={scaffold}
                        voice="engineer_f_us"
                        manifest={data.manifest}
                        compact
                        label={`套用 ${ei + 1}`}
                      />
                    </div>
                  ))}
                </div>
              </Card>

              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={safeIdx === 0}
                  onClick={() => onGo(`#/week/${week.id}/frames/${safeIdx - 1}`)}
                >
                  <ArrowLeft className="size-4" />
                  <span>上一句骨</span>
                </Button>
                <span className="font-mono text-[13px] font-semibold text-[var(--ink-2)] tabular-nums">
                  {safeIdx + 1} / {week.frames.length}
                </span>
                {safeIdx < week.frames.length - 1 ? (
                  <Button type="button" variant="primary" onClick={() => onGo(`#/week/${week.id}/frames/${safeIdx + 1}`)}>
                    <span>下一句骨</span>
                    <ArrowRight className="size-4" />
                  </Button>
                ) : (
                  <Button type="button" variant="primary" onClick={() => onGo(`#/week/${week.id}/spoken/0`)}>
                    <span>進實戰口語</span>
                    <ArrowRight className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          );
        })()}

      {tab === 'spoken' &&
        (() => {
          const safeIdx = Math.max(0, Math.min(idx, week.spoken.length - 1));
          const s = week.spoken[safeIdx];
          return (
            <div className="flex flex-col gap-4">
              <Card className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="warm">{s.situation}</Badge>
                  <span className="font-mono text-[12px] text-[var(--ink-3)] tabular-nums">
                    {safeIdx + 1} / {week.spoken.length}
                  </span>
                </div>
                <KaraokeTranscript
                  audioId={s.audioId}
                  text={s.en}
                  zh={s.zh}
                  syllables={s.syllables}
                  cueZh={s.situation}
                  scaffold={scaffold}
                  voice="engineer_f_us"
                  manifest={data.manifest}
                  label="KTV 跟讀口語"
                />
                <div className="rounded-[12px] bg-[var(--surface-tint)] px-4 py-3 text-[13.5px] text-[var(--ink-2)]">
                  <strong className="font-semibold text-[var(--ink)]">實戰技巧：</strong>
                  {s.tip}
                </div>
              </Card>

              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={safeIdx === 0}
                  onClick={() => onGo(`#/week/${week.id}/spoken/${safeIdx - 1}`)}
                >
                  <ArrowLeft className="size-4" />
                  <span>上一句</span>
                </Button>
                <span className="font-mono text-[13px] font-semibold text-[var(--ink-2)] tabular-nums">
                  {safeIdx + 1} / {week.spoken.length}
                </span>
                {safeIdx < week.spoken.length - 1 ? (
                  <Button type="button" variant="primary" onClick={() => onGo(`#/week/${week.id}/spoken/${safeIdx + 1}`)}>
                    <span>下一句</span>
                    <ArrowRight className="size-4" />
                  </Button>
                ) : (
                  <Button type="button" variant="primary" onClick={() => onGo(`#/week/${week.id}/quiz/0`)}>
                    <span>做本週小測</span>
                    <ArrowRight className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          );
        })()}

      {tab === 'quiz' && (
        <div className="flex flex-col gap-4">
          {week.quickCheck.map((q, qi) => {
            const qKey = `${week.id}_${q.id}`;
            const prev = profileData.quizDone?.[qKey];
            return (
              <Card key={q.id} className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="accent">
                    第 {qi + 1} 題 · {q.topicTag}
                  </Badge>
                  {prev && <Badge variant={prev.ok ? 'ok' : 'warm'}>{prev.ok ? '已答對' : '已收錯題本'}</Badge>}
                </div>
                <div className="text-[15.5px] font-semibold leading-snug text-[var(--ink)]">{q.prompt}</div>
                <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                  {q.options.map((opt, oi) => {
                    const isCorrect = oi === q.correct;
                    const picked = prev?.picked;
                    const rowCls =
                      picked !== undefined && isCorrect
                        ? 'bg-[var(--ok-soft)]/55'
                        : picked === oi
                          ? 'bg-[var(--warm-soft)]/55'
                          : '';
                    const circleCls =
                      picked !== undefined && isCorrect
                        ? 'bg-[var(--ok)] text-[var(--ok-ink)]'
                        : picked === oi
                          ? 'bg-[var(--warm)] text-[var(--warm-ink)]'
                          : 'bg-[var(--surface-tint)] text-[var(--ink)]';
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => {
                          const ok = oi === q.correct;
                          onRecordQuiz(qKey, oi, ok, q.prompt, q.options[q.correct].text, q.options[q.correct].explain);
                          if (ok) {
                            celebrateWin();
                            toast.success('答對了', { id: 'week-quiz' });
                          } else {
                            toast.info('已自動加入錯題本', { id: 'week-quiz' });
                          }
                        }}
                        className={cn(
                          'flex min-h-[48px] w-full items-start gap-2.5 px-2 py-3 text-left text-[13.5px] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100',
                          rowCls
                        )}
                      >
                        <span className={cn('mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[12px] font-semibold', circleCls)}>
                          {['A', 'B', 'C', 'D'][oi]}
                        </span>
                        <span className="leading-snug text-[var(--ink)]">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
                {prev !== undefined && (
                  <AlertBox tone={prev.ok ? 'ok' : 'warm'} inline>
                    <strong className="font-semibold">{prev.ok ? '解析：' : '正解解析：'}</strong>
                    {q.options[prev.picked]?.explain || q.options[q.correct].explain}
                  </AlertBox>
                )}
              </Card>
            );
          })}

          {nextWeek && (
            <Button type="button" variant="primary" size="lg" onClick={() => onGo(`#/week/${nextWeek.id}/vocab/0`)}>
              <span>前進第 {nextWeek.week} 週：{nextWeek.title.slice(0, 12)}</span>
              <ArrowRight className="size-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export function InterviewView({
  data,
  idx,
  scaffold,
  profileData,
  bookmarked,
  onToggleBookmark,
  onSaveSlot,
  onGo,
}: {
  data: AllCurriculumData;
  idx: number;
  scaffold: ScaffoldMode;
  profileData: ProfileData;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  onSaveSlot: (key: string, val: string) => void;
  onGo: (hash: string) => void;
}) {
  const iv = data.interview;
  const safeIdx = Math.max(0, Math.min(idx, iv.questions.length - 1));
  const q = iv.questions[safeIdx];
  const [tier, setTier] = useState<1 | 2 | 3>(1);
  const [listMode, setListMode] = useState(false);
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setRunning(false);
    setSec(0);
  }, [q.id]);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);

  const lv = q.levels.find((l) => l.lv === tier) || q.levels[0];
  let defaultEn = lv.en;
  let resolvedEn = lv.en;
  for (const s of q.customSlots || []) {
    defaultEn = defaultEn.split(`{{${s.key}}}`).join(s.defaultVal);
    const val = (profileData.customSlots?.[s.key] || s.defaultVal).trim() || s.defaultVal;
    resolvedEn = resolvedEn.split(`{{${s.key}}}`).join(val);
  }
  const isCustomized = resolvedEn !== defaultEn;

  const paceRatio = Math.min(100, Math.round((sec / Math.max(1, q.targetSeconds)) * 100));
  const paceTone: 'accent' | 'warm' | 'danger' =
    sec > q.targetSeconds ? 'danger' : paceRatio >= 80 ? 'warm' : 'accent';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" className="lg:hidden" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <div className="ml-auto flex items-center gap-2">
          <Button type="button" variant="soft" size="sm" onClick={() => onGo('#/sop/0')}>
            <span>英文 SOP 6 份</span>
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setListMode((v) => !v)}>
            <List className="size-4" />
            <span>{listMode ? '單題專練' : '32 題目錄'}</span>
          </Button>
          <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
        </div>
      </div>

      {/* Editorial Studio Header */}
      <Card className="overflow-hidden p-0">
        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr]">
          <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--surface-tint)] sm:aspect-auto sm:h-full">
            <img
              src="./images/phase_4_interview_sop.webp"
              alt="外商半導體設備面試與 SOP 演練場景"
              className="studio-img size-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center gap-1 p-4">
            <Badge variant="warm" className="self-start">雙聲線 KTV 面試模擬室</Badge>
            <h1 className="m-0 text-[21px] font-semibold leading-tight text-[var(--ink)]">外商一面模擬 32 題</h1>
            <p className="m-0 text-[13.5px] text-[var(--ink-2)]">
              男主管提問（琥珀色 KTV）＋ 3 階示範回答（青色 KTV）＋ 環形口說配速計時。
            </p>
          </div>
        </div>
      </Card>

      {listMode ? (
        <Card className="divide-y divide-[var(--border)] p-0">
          {iv.questions.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setListMode(false);
                onGo(`#/interview/${i}`);
              }}
              className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-3.5 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[12px] font-semibold text-[var(--accent)]">{item.id}</span>
                  <Badge variant={item.isTrap ? 'warm' : 'default'}>{item.badge}</Badge>
                </div>
                <div className="mt-1 truncate text-[14px] font-semibold text-[var(--ink)]">{item.questionEn}</div>
                <div className="truncate text-[12.5px] text-[var(--ink-2)]">{item.questionZh}</div>
              </div>
              <ArrowRight className="size-4 shrink-0 text-[var(--ink-3)]" />
            </button>
          ))}
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          <ProgressBar value={((safeIdx + 1) / iv.questions.length) * 100} />

          {/* Male Interviewer Question Card (Warm Amber KTV Sweep) */}
          <Card className="flex flex-col gap-3 border-[var(--warm-border)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Badge variant={q.isTrap ? 'warm' : 'accent'} className="font-mono">
                  {q.id}
                </Badge>
                <Badge variant={q.isTrap ? 'warm' : 'default'}>{q.badge}</Badge>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[12px] text-[var(--ink-3)] tabular-nums">
                <Clock className="size-3.5" />
                目標 {q.targetSeconds}s
              </span>
            </div>

            <KaraokeTranscript
              audioId={q.questionAudio}
              text={q.questionEn}
              zh={q.questionZh}
              voice="manager_m_us"
              manifest={data.manifest}
              label="男主管提問"
            />
          </Card>

          {/* 3-Tier Answer Card (Teal KTV Sweep) */}
          <Card className="flex flex-col gap-4">
            <SegmentedTabs
              layoutGroup="interview-tier"
              value={String(tier) as '1' | '2' | '3'}
              onChange={(v) => setTier(Number(v) as 1 | 2 | 3)}
              items={[
                { id: '1', label: 'Lv.1 精簡版' },
                { id: '2', label: 'Lv.2 實戰版' },
                { id: '3', label: 'Lv.3 完整版' },
              ]}
            />

            <div className="text-[13px] font-medium text-[var(--accent)]">{lv.desc}</div>

            <KaraokeTranscript
              audioId={lv.audio}
              text={resolvedEn}
              zh={lv.zh}
              cueZh={q.questionZh}
              scaffold={scaffold}
              voice="mentor_f_calm"
              manifest={data.manifest}
              customTtsText={isCustomized ? resolvedEn : undefined}
              label={isCustomized ? '聽改寫後跟讀' : '聽示範回答'}
            />

            {isCustomized && (
              <AudioBar
                audioId={lv.audio}
                voice="mentor_f_calm"
                manifest={data.manifest}
                fallbackText={defaultEn}
                compact
                label="聽原版真人音檔"
              />
            )}

            {/* Animated Circular Pace Ring Timer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
              <div className="flex items-center gap-3.5">
                <MasteryRing
                  value={paceRatio}
                  size={64}
                  strokeWidth={6}
                  tone={paceTone}
                  label={`${sec}s`}
                />
                <div>
                  <div className="text-[12px] font-medium text-[var(--ink-2)]">模擬口說配速計時器</div>
                  <div className="flex items-baseline gap-1 font-mono text-[20px] font-semibold text-[var(--ink)] tabular-nums">
                    <SlidingNumber value={sec} />
                    <span className="text-[13px] text-[var(--ink-3)]">/ {q.targetSeconds}s</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant={running ? 'warm' : 'primary'}
                  size="sm"
                  onClick={() => setRunning((r) => !r)}
                >
                  {running ? <Square className="size-3.5 fill-current" /> : <Play className="size-3.5 fill-current" />}
                  <span>{running ? '停止' : '開始計時'}</span>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label="重置計時器"
                  onClick={() => {
                    setRunning(false);
                    setSec(0);
                  }}
                >
                  <RotateCcwIcon size={16} />
                </Button>
              </div>
            </div>

            {/* Custom Local Slots */}
            {q.customSlots.length > 0 && (
              <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-4">
                <div className="text-[12.5px] font-semibold text-[var(--ink-2)]">
                  自訂我的案例內容（僅存本機）
                </div>
                {q.customSlots.map((slot) => {
                  const usedInLevels = q.levels
                    .filter((l) => l.en.includes(`{{${slot.key}}}`))
                    .map((l) => `Lv.${l.lv}`);
                  const activeHere = usedInLevels.includes(`Lv.${tier}`);
                  return (
                    <label key={slot.key} className="flex flex-col gap-1.5 text-[12.5px] text-[var(--ink-2)]">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span>{slot.label}</span>
                        {usedInLevels.length > 0 && (
                          <span
                            className={cn(
                              'rounded-md px-1.5 py-0.5 text-[11px] font-semibold',
                              activeHere
                                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'bg-[var(--surface-tint)] text-[var(--ink-3)]'
                            )}
                          >
                            套用於 {usedInLevels.join(' / ')}
                          </span>
                        )}
                      </div>
                      <input
                        value={profileData.customSlots?.[slot.key] ?? ''}
                        placeholder={slot.defaultVal}
                        onChange={(e) => onSaveSlot(slot.key, e.target.value)}
                        className="min-h-[44px] rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-[16px] text-[var(--ink)] placeholder:text-[var(--ink-2)]"
                      />
                    </label>
                  );
                })}
              </div>
            )}

            <AlertBox tone={q.isTrap ? 'warm' : 'accent'} inline>
              <strong className="font-semibold">作答要點：</strong>
              {q.tip}
            </AlertBox>
          </Card>

          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={safeIdx === 0}
              onClick={() => onGo(`#/interview/${safeIdx - 1}`)}
            >
              <ArrowLeft className="size-4" />
              <span>上一題</span>
            </Button>
            <span className="font-mono text-[13px] font-semibold text-[var(--ink-2)] tabular-nums">
              {safeIdx + 1} / {iv.questions.length}
            </span>
            <Button
              type="button"
              variant="primary"
              disabled={safeIdx === iv.questions.length - 1}
              onClick={() => onGo(`#/interview/${safeIdx + 1}`)}
            >
              <span>下一題</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function SopView({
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
  const sop = data.sop;
  const safeIdx = Math.max(0, Math.min(idx, sop.procedures.length - 1));
  const proc = sop.procedures[safeIdx];

  const boxHeadTone = {
    info: { dot: 'bg-[var(--ink-3)]', label: 'text-[var(--ink)]' },
    spec: { dot: 'bg-[var(--accent)]', label: 'text-[var(--accent)]' },
    warn: { dot: 'bg-[var(--warm)]', label: 'text-[var(--warm)]' },
    danger: { dot: 'bg-[var(--danger)]', label: 'text-[var(--danger)]' },
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => onGo('#/interview/0')}>
          <ArrowLeft className="size-4" />
          <span>面試 32 題</span>
        </Button>
        <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
      </div>

      {/* Editorial Header */}
      <Card className="overflow-hidden p-0">
        <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr]">
          <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--surface-tint)] sm:aspect-auto sm:h-full">
            <img
              src="./images/phase_4_interview_sop.webp"
              alt="標準英文 SOP 與安全程序演練"
              className="studio-img size-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center gap-1 p-4">
            <Badge variant="accent" className="self-start">四格速讀法 × 雙聲線抽考</Badge>
            <h1 className="m-0 text-[21px] font-semibold leading-tight text-[var(--ink)]">英文 SOP 6 份</h1>
            <p className="m-0 text-[13.5px] text-[var(--ink-2)]">{sop.methodTip}</p>
          </div>
        </div>
      </Card>

      {/* Procedure Selector Ribbon */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {sop.procedures.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onGo(`#/sop/${i}`)}
            className={cn(
              'min-h-[44px] shrink-0 rounded-full border px-4 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
              i === safeIdx
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
            )}
          >
            {p.shortTitle}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-[var(--border)] p-5">
          <div className="font-mono text-[12.5px] font-semibold text-[var(--accent)]">{proc.title}</div>
          <h2 className="mt-1 mb-0 text-[18px] font-semibold text-[var(--ink)]">{proc.titleZh}</h2>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {proc.boxes.map((b) => (
            <div key={b.boxNo} className="p-5">
              <div className={cn('mb-2 flex items-center gap-2 text-[14px] font-semibold', boxHeadTone[b.kind].label)}>
                <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', boxHeadTone[b.kind].dot)} />
                <SopFourBoxBadge kind={b.kind} />
                <span className="tabular-nums">
                  {b.boxNo}. {b.tag}
                </span>
              </div>
              <BilingualBlock en={b.en} zh={b.zh} scaffold={scaffold} />
            </div>
          ))}
        </div>
      </Card>

      {/* Follow-up Dual-Voice KTV Drill */}
      <div className="flex flex-col gap-4">
        <h2 className="m-0 flex items-center gap-1.5 text-[16.5px] font-semibold text-[var(--ink)]">
          <CheckCircle2 className="size-4 text-[var(--accent)]" />
          <span>資深技師現場抽考追問（英式提問 × KTV 跟讀）</span>
        </h2>
        {proc.followUps.map((fu) => (
          <Card key={fu.id} className="flex flex-col gap-4">
            <Badge variant="warm" className="self-start font-mono">
              {fu.id} 抽考
            </Badge>
            <KaraokeTranscript
              audioId={fu.qAudio}
              text={fu.qEn}
              zh={fu.qZh}
              voice="lead_m_uk"
              manifest={data.manifest}
              compact
              label="資深技師抽問"
            />
            <div className="border-t border-[var(--border)] pt-4">
              <KaraokeTranscript
                audioId={fu.aAudio}
                text={fu.aEn}
                zh={fu.aZh}
                cueZh={fu.qZh}
                scaffold={scaffold}
                voice="mentor_f_calm"
                manifest={data.manifest}
                compact
                label="答覆示範"
              />
            </div>
          </Card>
        ))}
      </div>

      <p className="m-0 text-[12px] text-[var(--ink-3)]">{sop.disclaimer}</p>
    </div>
  );
}
