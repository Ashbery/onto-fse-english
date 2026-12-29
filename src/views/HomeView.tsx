'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  ChevronRight,
  FileCheck2,
  Mail,
  Puzzle,
  Search,
} from 'lucide-react';
import { Badge, Button, Card, ProgressBar } from '@/components/ui/primitives';
import { BlurFade } from '@/components/motion/BlurFade';
import { MasteryRing } from '@/components/motion/MasteryRing';
import { SlidingNumber } from '@/components/motion/SlidingNumber';
import {
  BookmarkIcon,
  CompassIcon,
  FlameIcon,
  LayersIcon,
  MicIcon,
  SparklesIcon,
  VolumeIcon,
} from '@/components/icons/AnimatedIcons';
import { cn } from '@/lib/utils';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { formatRelativeTime, getDueCards, getStreakDays } from '@/lib/profiles';
import type { AllCurriculumData, ProfileRecord, ProfileStore } from '@/lib/types';

const PHASE_IMAGES: Record<string, string> = {
  p1: './images/phase_1_icebreaker.webp',
  p2: './images/phase_2_field_ops.webp',
  p3: './images/phase_3_troubleshoot.webp',
  p4: './images/phase_4_interview_sop.webp',
};

const CLOVER_DOTS = [
  { code: 'C', ink: 'var(--clover-closed-ink)', soft: 'var(--clover-closed-soft)', border: 'var(--clover-closed-border)' },
  { code: 'L', ink: 'var(--clover-cle-ink)', soft: 'var(--clover-cle-soft)', border: 'var(--clover-cle-border)' },
  { code: 'O', ink: 'var(--clover-open-ink)', soft: 'var(--clover-open-soft)', border: 'var(--clover-open-border)' },
  { code: 'V', ink: 'var(--clover-vowel-ink)', soft: 'var(--clover-vowel-soft)', border: 'var(--clover-vowel-border)' },
  { code: 'E', ink: 'var(--clover-vce-ink)', soft: 'var(--clover-vce-soft)', border: 'var(--clover-vce-border)' },
  { code: 'R', ink: 'var(--clover-bossyr-ink)', soft: 'var(--clover-bossyr-soft)', border: 'var(--clover-bossyr-border)' },
];

export function HomeView({
  data,
  profile,
  overallPct,
  getPhasePct,
  onGo,
  onOpenProfile,
  onOpenTour,
  onRemoveBookmark,
}: {
  data: AllCurriculumData;
  store: ProfileStore;
  profile: ProfileRecord;
  overallPct: number;
  getPhasePct: (phaseId: string) => number;
  onGo: (hash: string) => void;
  onOpenProfile: () => void;
  onOpenTour: () => void;
  onRemoveBookmark: (id: string, route: string, title: string, category: string) => void;
}) {
  const { reduced } = useSafeMotion();
  const d = profile.data;
  const lr = d.lastRead;
  const bms = d.bookmarks || [];
  const due = getDueCards(d, data.flashcards.cards).length;
  const listenedCount = Object.keys(d.listened || {}).length;
  const streak = getStreakDays(d);
  const mistakes = Object.keys(d.mistakes || {}).length;

  const showcaseCards = [
    {
      route: '#/phonics/soundwall',
      title: '美式自然拼讀 Lab',
      subtitle: 'Sound Wall・推音格・畫弧・愛心字',
      icon: <VolumeIcon size={20} active={false} />,
      iconBg: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]',
      cue: (
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {CLOVER_DOTS.map((dot) => (
            <span
              key={dot.code}
              className="inline-flex size-6 items-center justify-center rounded-full border font-mono text-[11px] font-bold leading-tight"
              style={{ backgroundColor: dot.soft, color: dot.ink, borderColor: dot.border }}
            >
              {dot.code}
            </span>
          ))}
        </div>
      ),
    },
    {
      route: '#/practice/pictures',
      title: '3D 看圖認字實驗室',
      subtitle: '5 大實景 × 30 互動熱點',
      icon: <CompassIcon size={20} active={false} />,
      iconBg: 'bg-[var(--warm-soft)] text-[var(--warm)] border-[var(--warm-border)]',
      cue: (
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-[var(--ink-2)]">
          <Badge variant="warm">工具</Badge>
          <Badge variant="default">機台</Badge>
          <Badge variant="default">無塵室</Badge>
          <Badge variant="default">光學</Badge>
          <Badge variant="default">辦公</Badge>
        </div>
      ),
    },
    {
      route: '#/practice/cards',
      title: '3D 滑動閃卡與挑戰',
      subtitle: '左右滑卡・詞彙配對・盲聽測驗',
      icon: <LayersIcon size={20} active={false} />,
      iconBg: 'bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok-border)]',
      cue: (
        <div className="flex items-center gap-2">
          <Badge variant="ok" className="font-mono tabular-nums">
            待刷 {due} 張
          </Badge>
          <span className="text-[12px] text-[var(--ink-2)]">
            {mistakes > 0 ? `錯題本 ${mistakes} 題` : '72 張三層閃卡'}
          </span>
        </div>
      ),
    },
    {
      route: '#/interview/0',
      title: '外商面試 32 題 & SOP',
      subtitle: '6 位跨口音真人・KTV 逐字跟讀',
      icon: <MicIcon size={20} active={false} />,
      iconBg: 'bg-[var(--clover-vowel-soft)] text-[var(--clover-vowel-ink)] border-[var(--clover-vowel-border)]',
      cue: (
        <div className="flex items-center gap-2">
          <span className="inline-flex items-end gap-[2px] text-[var(--accent)]" aria-hidden="true">
            <span className="h-2.5 w-[3px] rounded-full bg-current" />
            <span className="h-4 w-[3px] rounded-full bg-current" />
            <span className="h-3 w-[3px] rounded-full bg-current" />
            <span className="h-4 w-[3px] rounded-full bg-current" />
          </span>
          <span className="text-[12px] font-medium text-[var(--ink-2)]">
            Emma・David・Oliver 實戰對話
          </span>
        </div>
      ),
    },
  ];

  const quickTools = [
    { route: '#/glossary', label: '300 常用詞表', meta: '搜尋聽音', icon: Search },
    { route: '#/memory/methods', label: '字根樹記憶法', meta: '16 組字根', icon: Brain },
    { route: '#/grammar/0', label: '常用句型積木', meta: '8 課互動', icon: Puzzle },
    { route: '#/office/office/0', label: '辦公室與英文信', meta: '24 句＋6 信', icon: Mail },
    { route: '#/industry', label: '半導體產業地圖', meta: '4 大廠務站', icon: BookOpen },
    { route: '#/sop/0', label: '英文 SOP 6 份', meta: '4 框速讀', icon: FileCheck2 },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Section 1 — Studio Hero Card */}
      <BlurFade delay={0}>
        <Card className="flex flex-col gap-5">
          {/* Crisp Editorial Illustration Showcase (Zero overlaid text) */}
          <div className="overflow-hidden rounded-[14px] bg-[var(--surface-tint)]">
            <img
              src="./images/hero_fse_studio.webp"
              alt="FabVoice Studio 半導體設備工程師學習空間"
              className="studio-img aspect-[16/9] w-full object-cover"
              draggable={false}
            />
          </div>

          {/* Greeting + Title + Live MasteryRing */}
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-tint)] px-3 py-1 text-[13px] font-semibold text-[var(--ink)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <span
                    className="inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-[#FFFFFF]"
                    style={{ backgroundColor: profile.color }}
                  >
                    {profile.name.slice(0, 1)}
                  </span>
                  <span>你好，{profile.name}</span>
                </button>
                <Badge variant="accent">
                  <SparklesIcon size={12} active={false} />
                  <span>v{data.manifest.version || '6.0.0'}</span>
                </Badge>
              </div>

              <h1 className="mt-2.5 mb-0 text-[22px] font-semibold leading-tight text-[var(--ink)] sm:text-[24px]">
                FabVoice Studio · 半導體設備英文手冊
              </h1>
              <p className="mt-1.5 mb-0 text-[14px] leading-relaxed text-[var(--ink-2)]">
                美式自然拼讀、KTV 逐字跟讀、3D 看圖認字與外商面試實戰。
              </p>
            </div>

            <div className="shrink-0">
              <MasteryRing
                value={overallPct}
                max={100}
                size={88}
                strokeWidth={8}
                sublabel="總進度"
                tone="accent"
              />
            </div>
          </div>

          {/* Live SlidingNumber Telemetry Row */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onGo('#/practice/cards')}
              className="flex min-h-[60px] flex-col items-start justify-center rounded-2xl bg-[var(--surface-tint)] px-3 py-2 text-left cursor-pointer transition-transform duration-100 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <span className="text-[11.5px] font-medium text-[var(--ink-2)]">待刷閃卡</span>
              <div className="mt-0.5 text-[18px] font-semibold leading-snug text-[var(--accent)]">
                <SlidingNumber value={due} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onGo('#/glossary')}
              className="flex min-h-[60px] flex-col items-start justify-center rounded-2xl bg-[var(--surface-tint)] px-3 py-2 text-left cursor-pointer transition-transform duration-100 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <span className="text-[11.5px] font-medium text-[var(--ink-2)]">已聽語音</span>
              <div className="mt-0.5 text-[18px] font-semibold leading-snug text-[var(--ink)]">
                <SlidingNumber value={listenedCount} />
              </div>
            </button>

            <div className="flex min-h-[60px] flex-col items-start justify-center rounded-2xl bg-[var(--surface-tint)] px-3 py-2 text-left">
              <span className="text-[11.5px] font-medium text-[var(--ink-2)]">連續天數</span>
              <div className="mt-0.5 inline-flex items-center gap-1 text-[18px] font-semibold leading-snug text-[var(--warm)]">
                <FlameIcon size={16} active={streak > 0} />
                <SlidingNumber value={streak} />
              </div>
            </div>
          </div>

          {/* Last Read Context + Primary & Tour Actions */}
          {lr && (
            <div className="flex flex-col gap-2 rounded-[14px] bg-[var(--surface-tint)] px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[13.5px] font-semibold text-[var(--ink)]">{lr.title}</span>
                <span className="shrink-0 font-mono text-[12px] text-[var(--ink-3)] tabular-nums">
                  {formatRelativeTime(lr.updatedAt)}
                </span>
              </div>
              <div className="truncate text-[12.5px] text-[var(--ink-2)]">{lr.subtitle}</div>
              <ProgressBar value={lr.progressPct} />
            </div>
          )}

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="primary"
              size="lg"
              className="w-full sm:flex-1"
              onClick={() => onGo(lr ? lr.route : '#/phonics/soundwall')}
            >
              <span>{lr ? `繼續上次進度（${lr.progressPct}%）` : '開始美式自然拼讀第一課'}</span>
              <ArrowRight className="size-4 shrink-0" />
            </Button>

            <Button
              type="button"
              variant="soft"
              size="lg"
              className="w-full sm:w-auto"
              data-open-tour="true"
              onClick={onOpenTour}
            >
              <CompassIcon size={18} active={false} />
              <span>新手導覽</span>
            </Button>
          </div>
        </Card>
      </BlurFade>

      {/* Section 2 — 2x2 Interactive Studio Showcase Grid */}
      <BlurFade delay={0.05}>
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2 px-1">
            <h2 className="m-0 text-[16px] font-semibold leading-snug text-[var(--ink)]">
              互動實驗室與實戰工具
            </h2>
            <span className="text-[12.5px] text-[var(--ink-3)]">點選立即進入</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {showcaseCards.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => onGo(item.route)}
                className="hover-lift flex min-h-[136px] flex-col justify-between gap-3 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 text-left cursor-pointer active:scale-[0.985] motion-reduce:active:scale-100"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      'inline-flex size-10 shrink-0 items-center justify-center rounded-xl border',
                      item.iconBg
                    )}
                  >
                    {item.icon}
                  </span>
                  <ChevronRight className="mt-1 size-4 shrink-0 text-[var(--ink-3)]" />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="text-[16px] font-semibold leading-snug text-[var(--ink)]">{item.title}</div>
                  <div className="text-[13px] leading-snug text-[var(--ink-2)]">{item.subtitle}</div>
                </div>

                <div className="pt-1">{item.cue}</div>
              </button>
            ))}
          </div>
        </section>
      </BlurFade>

      {/* Section 3 — 12-Week Roadmap (4 Illustrated Phase Cards) */}
      <BlurFade delay={0.1}>
        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2 px-1">
            <h2 className="m-0 text-[16px] font-semibold leading-snug text-[var(--ink)]">
              12 週實戰旅程
            </h2>
            <button
              type="button"
              onClick={() => onGo('#/catalog')}
              className="inline-flex min-h-[44px] items-center gap-1 text-[13px] font-semibold text-[var(--accent)] cursor-pointer"
            >
              <span>完整課表</span>
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {data.roadmap.phases.map((phase) => {
              const pct = getPhasePct(phase.id);
              const firstWeekId = phase.weeks[0]?.id;
              const targetRoute = firstWeekId ? `#/week/${firstWeekId}/vocab/0` : '#/catalog';
              const imgSrc = PHASE_IMAGES[phase.id] || './images/phase_1_icebreaker.webp';
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => onGo(targetRoute)}
                  className="hover-lift flex flex-col gap-3 overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 text-left cursor-pointer active:scale-[0.985] motion-reduce:active:scale-100"
                >
                  <div className="overflow-hidden rounded-[12px] bg-[var(--surface-tint)]">
                    <img
                      src={imgSrc}
                      alt={phase.name}
                      className="studio-img aspect-[16/9] w-full object-cover"
                      draggable={false}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="accent" className="font-mono tabular-nums">
                      {phase.range}
                    </Badge>
                    <span className="font-mono text-[12.5px] font-semibold text-[var(--accent)] tabular-nums">
                      {pct}%
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="text-[15.5px] font-semibold leading-snug text-[var(--ink)]">
                      {phase.name}
                    </div>
                    <p className="m-0 line-clamp-2 text-[13px] leading-relaxed text-[var(--ink-2)]">
                      {phase.goal}
                    </p>
                  </div>

                  <ProgressBar value={pct} className="mt-auto" />
                </button>
              );
            })}
          </div>
        </section>
      </BlurFade>

      {/* Section 4 — Quick Reference Dock */}
      <BlurFade delay={0.14}>
        <section className="flex flex-col gap-3">
          <h2 className="m-0 px-1 text-[16px] font-semibold leading-snug text-[var(--ink)]">
            常用工具與速查塢
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {quickTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.route}
                  type="button"
                  onClick={() => onGo(tool.route)}
                  className="hover-lift flex min-h-[76px] flex-col justify-between gap-2 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 text-left cursor-pointer active:scale-[0.98] motion-reduce:active:scale-100"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex size-8 items-center justify-center rounded-xl bg-[var(--surface-tint)] text-[var(--accent)]">
                      <Icon className="size-4" />
                    </span>
                    <span className="font-mono text-[11.5px] text-[var(--ink-3)]">{tool.meta}</span>
                  </div>
                  <div className="text-[13.5px] font-semibold leading-snug text-[var(--ink)]">
                    {tool.label}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </BlurFade>

      {/* Section 5 — Personal Bookmark Cabinet */}
      <BlurFade delay={0.18}>
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 className="m-0 text-[16px] font-semibold leading-snug text-[var(--ink)]">
              個人書籤櫃
            </h2>
            <Badge variant="default" className="font-mono tabular-nums">
              {bms.length} 筆
            </Badge>
          </div>

          {bms.length > 0 ? (
            <Card className="divide-y divide-[var(--border)] p-0 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                {bms.map((b) => (
                  <motion.div
                    key={b.id}
                    layout={!reduced}
                    initial={{ opacity: 0, y: reduced ? 0 : motionTokens.distance.xs }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: reduced ? 1 : motionTokens.scale.subtle }}
                    transition={springs.gentle}
                    className="flex items-center justify-between gap-2 px-4 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => onGo(b.route)}
                      className="min-h-[44px] min-w-0 flex-1 py-1 text-left cursor-pointer"
                    >
                      <div className="text-[11.5px] font-medium text-[var(--ink-3)]">{b.category}</div>
                      <div className="truncate text-[14.5px] font-semibold leading-snug text-[var(--ink)]">
                        {b.title}
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label="移除書籤"
                      onClick={() => onRemoveBookmark(b.id, b.route, b.title, b.category)}
                      className="inline-flex min-h-[44px] min-w-[44px] size-11 shrink-0 items-center justify-center rounded-xl text-[var(--accent)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100"
                    >
                      <BookmarkIcon size={18} active />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </Card>
          ) : (
            <Card className="flex items-center justify-between gap-3 bg-[var(--surface-tint)]/55">
              <div className="flex items-center gap-3 min-w-0">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--accent)] border border-[var(--border)]">
                  <BookmarkIcon size={18} active={false} />
                </span>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold leading-snug text-[var(--ink)]">
                    尚未收藏任何單元
                  </div>
                  <div className="text-[12.5px] leading-snug text-[var(--ink-2)]">
                    在任一課點右上角書籤圖示，即可固定在這裡方便複習。
                  </div>
                </div>
              </div>
            </Card>
          )}
        </section>
      </BlurFade>
    </div>
  );
}
