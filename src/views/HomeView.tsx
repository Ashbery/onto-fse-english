import React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Brain,
  Image as ImageIcon,
  Mail,
  Mic,
  MonitorSmartphone,
  Puzzle,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { ShimmerButton } from '@/components/magicui/shimmer-button';
import { AnimatedCircularProgressBar } from '@/components/magicui/animated-circular-progress-bar';
import { Badge, Button, Card, ProgressBar } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';
import { formatRelativeTime, getDueCards, getStreakDays } from '@/lib/profiles';
import type { AllCurriculumData, ProfileRecord, ProfileStore } from '@/lib/types';

export function HomeView({
  data,
  store,
  profile,
  overallPct,
  onGo,
  onOpenProfile,
  onRemoveBookmark,
}: {
  data: AllCurriculumData;
  store: ProfileStore;
  profile: ProfileRecord;
  overallPct: number;
  onGo: (hash: string) => void;
  onOpenProfile: () => void;
  onRemoveBookmark: (id: string, route: string, title: string, category: string) => void;
}) {
  const d = profile.data;
  const lr = d.lastRead;
  const bms = d.bookmarks || [];
  const due = getDueCards(d, data.flashcards.cards).length;
  const mistakes = Object.keys(d.mistakes || {}).length;
  const streak = getStreakDays(d);

  const tiles = [
    {
      route: '#/practice/pictures',
      icon: ImageIcon,
      tone: 'bg-[var(--warm-soft)] text-[var(--warm)] border-[var(--warm-border)]',
      title: '看圖點字與遊戲',
      desc: '3 張 3D 實景圖・配對・聽音',
      meta: '互動推薦',
    },
    {
      route: '#/phonics',
      icon: Volume2,
      tone: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]',
      title: '發音與音節',
      desc: 'A–Z 發音・拍點器・8 大雷區',
      meta: '零基礎起點',
    },
    {
      route: '#/memory',
      icon: Brain,
      tone: 'bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok-border)]',
      title: '科學記單字',
      desc: '16 字根積木・12 組反義速記',
      meta: '背 1 抵 4',
    },
    {
      route: '#/grammar/0',
      icon: Puzzle,
      tone: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]',
      title: '圖解文法館',
      desc: '8 套結構藍圖＋積木飛躍造句',
      meta: '動手拼句',
    },
    {
      route: '#/glossary',
      icon: Search,
      tone: 'bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok-border)]',
      title: '300 詞總庫',
      desc: '產業・辦公・出差即時搜聽',
      meta: '300 核心詞',
    },
    {
      route: '#/office/office',
      icon: Mail,
      tone: 'bg-[var(--warm-soft)] text-[var(--warm)] border-[var(--warm-border)]',
      title: '辦公室溝通',
      desc: '日常・Teams 會議・6 套信件',
      meta: '職場必備',
    },
    {
      route: '#/catalog',
      icon: BookOpen,
      tone: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]',
      title: '12 週主線課',
      desc: '4 階段分頁・零壓力循序破關',
      meta: `${overallPct}% 完成`,
    },
    {
      route: '#/interview/0',
      icon: Mic,
      tone: 'bg-[var(--warm-soft)] text-[var(--warm)] border-[var(--warm-border)]',
      title: '面試 32 題＋SOP',
      desc: '男主管提問＋6 套英文 SOP',
      meta: '雙聲線實戰',
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Device & Active User Bar */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-tint)]/80 px-3.5 py-2.5 text-[13px] text-[var(--ink-2)]">
        <div className="flex items-center gap-2 min-w-0">
          <MonitorSmartphone className="size-4 shrink-0 text-[var(--accent)]" />
          <span className="truncate">
            <strong className="font-semibold text-[var(--ink)]">{profile.name}</strong> · {store.deviceLabel}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenProfile}
          className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[12px] font-semibold text-[var(--ink)] whitespace-nowrap cursor-pointer btn-3d-surface"
        >
          切換人／外觀
        </button>
      </div>

      {/* Hero Title */}
      <BlurFade delay={0.02} duration={0.32} offset={6}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="m-0 text-[24px] font-semibold leading-tight text-[var(--ink)]">
              半導體 FSE 英文實戰手冊
            </h1>
            <p className="mt-1.5 mb-0 text-[14px] leading-relaxed text-[var(--ink-2)]">
              零基礎無痛起步：先點 3D 實景圖聽音，再玩互動練習與雙聲線面試。
            </p>
          </div>
          <div className="hidden shrink-0 sm:block">
            <AnimatedCircularProgressBar
              value={overallPct}
              max={100}
              min={0}
              gaugePrimaryColor="var(--accent)"
              gaugeSecondaryColor="var(--border)"
              className="size-16 text-[13px] text-[var(--ink)]"
            />
          </div>
        </div>
      </BlurFade>

      {/* Active Resume / First-Run Hero Card with Magic UI BorderBeam & ShimmerButton */}
      <BlurFade delay={0.08} duration={0.35} offset={8}>
        <Card className="overflow-hidden border-[var(--accent-border)] p-4 sm:p-5">
          <BorderBeam
            size={90}
            duration={10}
            colorFrom="#0D7377"
            colorTo="#2DD4BF"
            borderWidth={1.5}
          />

          <div className="flex items-center justify-between gap-2">
            <Badge variant="accent">
              <Bookmark className="size-3 fill-current" />
              <span>{lr ? '上次閱讀書籤' : '推薦起點'}</span>
            </Badge>
            <span className="font-mono text-[12px] text-[var(--ink-3)] whitespace-nowrap">
              {lr ? formatRelativeTime(lr.updatedAt) : '300 詞 · 882 真人音檔'}
            </span>
          </div>

          {lr ? (
            <div className="mt-3 flex flex-col gap-3">
              <div>
                <h2 className="m-0 text-[18px] font-semibold leading-snug text-[var(--ink)]">{lr.title}</h2>
                <p className="mt-1 mb-0 line-clamp-2 text-[13.5px] text-[var(--ink-2)]">{lr.subtitle}</p>
              </div>
              <ProgressBar value={lr.progressPct} />
              <ShimmerButton
                type="button"
                background="var(--accent)"
                shimmerColor="#99F6E4"
                borderRadius="12px"
                onClick={() => onGo(lr.route)}
                className="min-h-[48px] w-full text-[15px] font-semibold"
              >
                <span className="inline-flex items-center gap-2 text-[var(--accent-ink)]">
                  <span>繼續上次進度（{lr.progressPct}%）</span>
                  <ArrowRight className="size-4" />
                </span>
              </ShimmerButton>
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-3">
              <div>
                <h2 className="m-0 text-[18px] font-semibold leading-snug text-[var(--ink)]">
                  點 3D 實景圖聽發音，無痛起步
                </h2>
                <p className="mt-1 mb-0 text-[13.5px] text-[var(--ink-2)]">
                  自動替「{profile.name}」保留上次位置與個人書籤。
                </p>
              </div>

              {/* Real Studio 3D Preview Strip (tappable!) */}
              <button
                type="button"
                onClick={() => onGo('#/practice/pictures')}
                className="group relative aspect-[16/7] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[#F4F6F8] cursor-pointer"
              >
                <img
                  src="./images/pic_machine.webp"
                  alt="半導體光學檢測機台 3D 實景互動預覽"
                  className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-[#0F1C1E]/85 px-2.5 py-1 text-[11.5px] font-semibold text-white backdrop-blur-xs">
                  <Sparkles className="size-3 text-[#2DD4BF]" />
                  點進 3D 互動圖解
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <ShimmerButton
                  type="button"
                  background="var(--accent)"
                  shimmerColor="#99F6E4"
                  borderRadius="12px"
                  onClick={() => onGo('#/practice/pictures')}
                  className="min-h-[46px] w-full px-3 text-[14px] font-semibold"
                >
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent-ink)]">
                    <ImageIcon className="size-4" />
                    <span>看圖點字</span>
                  </span>
                </ShimmerButton>
                <Button type="button" variant="secondary" onClick={() => onGo('#/phonics')}>
                  <Volume2 className="size-4 text-[var(--accent)]" />
                  <span>學發音音節</span>
                </Button>
              </div>
            </div>
          )}
        </Card>
      </BlurFade>

      {/* Animated NumberTicker KPI Strip */}
      <div className="grid grid-cols-4 divide-x divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] py-3 text-center">
        {[
          { val: streak, lbl: '練習天數' },
          { val: bms.length, lbl: '我的書籤' },
          { val: due, lbl: '待刷閃卡' },
          { val: mistakes, lbl: '錯題待清' },
        ].map((k) => (
          <div key={k.lbl} className="flex flex-col items-center gap-0.5 px-1">
            <span className="font-mono text-[18px] font-bold text-[var(--ink)]">
              <NumberTicker value={k.val} className="text-[var(--ink)] dark:text-[var(--ink)]" />
            </span>
            <span className="text-[11.5px] text-[var(--ink-2)] whitespace-nowrap">{k.lbl}</span>
          </div>
        ))}
      </div>

      {/* Personal Bookmarks */}
      {bms.length > 0 && (
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="m-0 text-[15px] font-semibold text-[var(--ink)]">我的書籤收藏</h2>
            <span className="font-mono text-[12px] text-[var(--ink-3)]">{bms.length} 個</span>
          </div>
          <Card className="divide-y divide-[var(--border)] p-0">
            {bms.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => onGo(b.route)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="text-[11.5px] font-semibold text-[var(--accent)]">{b.category}</div>
                  <div className="truncate text-[14px] font-semibold text-[var(--ink)]">{b.title}</div>
                </button>
                <button
                  type="button"
                  aria-label="移除書籤"
                  onClick={() => onRemoveBookmark(b.id, b.route, b.title, b.category)}
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
                >
                  <Bookmark className="size-4 fill-current" />
                </button>
              </div>
            ))}
          </Card>
        </section>
      )}

      {/* 8 Studio Learning Portals Bento Grid */}
      <section className="flex flex-col gap-2.5">
        <h2 className="m-0 text-[15px] font-semibold text-[var(--ink)]">選擇今天要練的專館</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {tiles.map((t) => {
            const Icon = t.icon;
            return (
              <motion.button
                key={t.route}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onGo(t.route)}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-left cursor-pointer hover-lift btn-3d-surface"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className={cn('inline-flex size-9 items-center justify-center rounded-xl border', t.tone)}>
                    <Icon className="size-[18px]" />
                  </span>
                  <span className="text-[11px] font-medium text-[var(--ink-3)] whitespace-nowrap">{t.meta}</span>
                </div>
                <div className="mt-3">
                  <div className="text-[15px] font-semibold text-[var(--ink)] whitespace-nowrap">{t.title}</div>
                  <div className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-[var(--ink-2)]">{t.desc}</div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
