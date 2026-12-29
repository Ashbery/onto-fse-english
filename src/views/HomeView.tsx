import React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Brain,
  ChevronRight,
  Image as ImageIcon,
  Layers,
  Mail,
  Mic,
  Puzzle,
  Search,
  Volume2,
  Zap,
} from 'lucide-react';
import { Button, Card, ProgressBar } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';
import { formatRelativeTime, getDueCards } from '@/lib/profiles';
import type { AllCurriculumData, ProfileRecord, ProfileStore } from '@/lib/types';

export function HomeView({
  data,
  profile,
  overallPct,
  onGo,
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

  const sections = [
    {
      heading: '基礎',
      rows: [
        { route: '#/phonics/syllables', icon: Volume2, title: '發音與音節', desc: '26 字母、拆音節、唸錯字', meta: '3單元' },
        { route: '#/memory/methods', icon: Brain, title: '記單字方法', desc: '字根字首拆字、反義詞', meta: '16字根' },
        { route: '#/grammar/0', icon: Puzzle, title: '常用句型', desc: '8 個基本句型與排句練習', meta: '8課' },
        { route: '#/office/office/0', icon: Mail, title: '辦公室與日常英文', desc: '日常對話、開會、寫信', meta: '24句+6信' },
      ],
    },
    {
      heading: '詞庫與練習',
      rows: [
        { route: '#/glossary', icon: Search, title: '300 常用詞表', desc: '依主題搜尋、聽發音', meta: '300詞' },
        { route: '#/practice/pictures', icon: ImageIcon, title: '練習與看圖認字', desc: '手工具、機台與辦公桌', meta: '3組圖' },
        { route: '#/practice/match', icon: Zap, title: '配對、聽力與 72 張閃卡', desc: '中英配對、聽音與複習', meta: `${due}張` },
      ],
    },
    {
      heading: '課程與面試',
      rows: [
        { route: '#/catalog', icon: BookOpen, title: '12 週課程', desc: '分 4 階段從零學完', meta: `${overallPct}%` },
        { route: '#/industry', icon: Layers, title: '半導體產業地圖', desc: '製程、檢測、量測與縮寫', meta: '4站' },
        { route: '#/interview/0', icon: Mic, title: '面試 32 題與英文 SOP 6 份', desc: '主管提問與程序練習', meta: '32題' },
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Clean Page Title */}
      <div>
        <h1 className="m-0 text-[24px] font-semibold leading-tight text-[var(--ink)]">
          半導體設備英文手冊
        </h1>
        <p className="mt-1.5 mb-0 text-[14px] text-[var(--ink-2)]">
          發音、常用詞、職場對話與面試口說。
        </p>
      </div>

      {/* Focused Continue / Start Card */}
      <Card className="p-4 sm:p-5">
        {lr ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="m-0 text-[17px] font-semibold leading-snug text-[var(--ink)]">{lr.title}</h2>
              <span className="shrink-0 font-mono text-[12px] text-[var(--ink-3)] whitespace-nowrap tabular-nums">
                {formatRelativeTime(lr.updatedAt)}
              </span>
            </div>
            <p className="m-0 line-clamp-2 text-[13.5px] text-[var(--ink-2)]">{lr.subtitle}</p>
            <ProgressBar value={lr.progressPct} />
            <Button type="button" variant="primary" size="lg" className="w-full tabular-nums" onClick={() => onGo(lr.route)}>
              <span>繼續上次進度（{lr.progressPct}%）</span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            <div>
              <h2 className="m-0 text-[17px] font-semibold leading-snug text-[var(--ink)]">從發音開始第一課</h2>
              <p className="mt-1 mb-0 text-[13.5px] text-[var(--ink-2)]">
                先學會看音節唸字，再照 12 週進度走。進度會存在這台裝置上。
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="primary" onClick={() => onGo('#/phonics/syllables')}>
                <span>開始學發音</span>
                <ArrowRight className="size-4" />
              </Button>
              <Button type="button" variant="secondary" onClick={() => onGo('#/catalog')}>
                <span>看 12 週課表</span>
              </Button>
            </div>
          </div>
        )}

        {/* Quiet inline utility links */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--border)] pt-2 text-[13px] text-[var(--ink-2)]">
          <button
            type="button"
            onClick={() => onGo('#/practice/cards')}
            className="inline-flex min-h-[44px] items-center gap-1 font-medium text-[var(--accent)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <span>待複習閃卡</span>
            <span className="font-mono font-semibold tabular-nums">{due}</span>
          </button>
          {mistakes > 0 && (
            <button
              type="button"
              onClick={() => onGo('#/practice/cards')}
              className="inline-flex min-h-[44px] items-center gap-1 font-medium text-[var(--warm)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <span>錯題本</span>
              <span className="font-mono font-semibold tabular-nums">{mistakes}</span>
            </button>
          )}
          {bms.length > 0 && (
            <span className="text-[var(--ink-3)]">
              書籤 <strong className="font-mono font-semibold text-[var(--ink-2)] tabular-nums">{bms.length}</strong>
            </span>
          )}
          <span className="ml-auto font-mono text-[12px] text-[var(--ink-3)] tabular-nums">共 300 詞</span>
        </div>
      </Card>

      {/* Personal Bookmarks (shown only when saved) */}
      {bms.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="m-0 text-[14px] font-semibold text-[var(--ink-2)]">已收藏書籤</h2>
          <Card className="divide-y divide-[var(--border)] p-0">
            {bms.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 px-3.5 py-2">
                <button
                  type="button"
                  onClick={() => onGo(b.route)}
                  className="min-h-[44px] min-w-0 flex-1 py-1 text-left cursor-pointer"
                >
                  <div className="text-[11.5px] font-medium text-[var(--ink-3)]">{b.category}</div>
                  <div className="truncate text-[14px] font-semibold text-[var(--ink)]">{b.title}</div>
                </button>
                <button
                  type="button"
                  aria-label="移除書籤"
                  onClick={() => onRemoveBookmark(b.id, b.route, b.title, b.category)}
                  className="inline-flex min-h-[44px] min-w-[44px] size-11 shrink-0 items-center justify-center rounded-xl text-[var(--accent)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.94] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <Bookmark className="size-4 fill-current" />
                </button>
              </div>
            ))}
          </Card>
        </section>
      )}

      {/* Calm Grouped Directory List */}
      {sections.map((sec) => (
        <section key={sec.heading} className="flex flex-col gap-2">
          <h2 className="m-0 px-1 text-[13.5px] font-semibold text-[var(--ink-2)]">{sec.heading}</h2>
          <Card className="divide-y divide-[var(--border)] overflow-hidden p-0">
            {sec.rows.map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.route}
                  type="button"
                  onClick={() => onGo(row.route)}
                  className={cn(
                    'flex min-h-[56px] w-full items-center gap-3 px-4 py-3.5 text-left cursor-pointer transition-colors duration-150',
                    'active:bg-[var(--surface-tint)] hover:bg-[var(--surface-tint)]/55'
                  )}
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-tint)] text-[var(--accent)]">
                    <Icon className="size-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold leading-snug text-[var(--ink)]">{row.title}</div>
                    <div className="mt-0.5 text-[12.5px] leading-snug text-[var(--ink-2)]">{row.desc}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 text-[12px] text-[var(--ink-3)] whitespace-nowrap">
                    <span className="font-mono tabular-nums">{row.meta}</span>
                    <ChevronRight className="size-4 opacity-70" />
                  </div>
                </button>
              );
            })}
          </Card>
        </section>
      ))}
    </div>
  );
}
