import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Layers, Map, Clock } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AudioBar, Badge, BookmarkButton, Button, Card, SegmentedTabs } from '@/components/ui/primitives';
import { FabLineStudioVisual } from '@/components/visuals/InteractivePictureLab';
import type { AllCurriculumData, WeekData } from '@/lib/types';

export function CatalogView({
  data,
  getWeekPct,
  onGo,
}: {
  data: AllCurriculumData;
  getWeekPct: (wk: WeekData) => number;
  onGo: (hash: string) => void;
}) {
  const [phaseId, setPhaseId] = useState<'p1' | 'p2' | 'p3' | 'p4'>('p1');
  const phases = data.roadmap.phases;
  const activePhase = phases.find((p) => p.id === phaseId) || phases[0];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <Button type="button" variant="soft" size="sm" onClick={() => onGo('#/industry')}>
          <Map className="size-4" />
          <span>產業地圖</span>
        </Button>
      </div>

      <div>
        <h1 className="m-0 text-[22px] font-semibold text-[var(--ink)]">12 週主線課程館</h1>
        <p className="mt-1 mb-0 text-[13.5px] text-[var(--ink-2)]">
          按 4 階段分頁閱讀，每週拆成 12 詞、句骨、口語與 4 題小測。
        </p>
      </div>

      <SegmentedTabs
        layoutGroup="catalog-phase-pill"
        value={phaseId}
        onChange={(id) => setPhaseId(id)}
        items={phases.map((p) => ({ id: p.id as 'p1' | 'p2' | 'p3' | 'p4', label: p.shortTab }))}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={activePhase.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          className="flex flex-col gap-3"
        >
          {/* Phase Overview Banner */}
          <div className="rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)]/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[15.5px] font-semibold text-[var(--accent)]">{activePhase.name}</span>
              <Badge variant="accent" className="font-mono">
                {activePhase.range}
              </Badge>
            </div>
            <p className="mt-1.5 mb-0 text-[13.5px] leading-relaxed text-[var(--ink)]">{activePhase.goal}</p>
          </div>

          {/* 3 Airy Single-Line-Title Week Cards (Guaranteed Zero Bad CJK Wrap at 360px!) */}
          {activePhase.weeks.map((wkMeta) => {
            const wk = data.weekMap[wkMeta.id];
            const pct = wk ? getWeekPct(wk) : 0;
            return (
              <motion.button
                key={wkMeta.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => onGo(`#/week/${wkMeta.id}/vocab/0`)}
                className="flex flex-col gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left cursor-pointer hover-lift btn-3d-surface"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex shrink-0 items-center rounded-lg bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[12px] font-semibold text-[var(--accent)]">
                      W{String(wkMeta.week).padStart(2, '0')}
                    </span>
                    <span className="wk-title truncate text-[15.5px] font-semibold leading-[1.35] text-[var(--ink)]">
                      {wkMeta.shortTitle}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-tint)] px-2.5 py-0.5 font-mono text-[12px] font-semibold text-[var(--ink-2)]">
                    {pct}%
                  </span>
                </div>

                <p className="m-0 line-clamp-2 text-[13.5px] leading-relaxed text-[var(--ink-2)]">
                  {wkMeta.summary}
                </p>

                <div className="meta-row flex items-center justify-between gap-2 pt-0.5 whitespace-nowrap">
                  <div className="flex items-center gap-1.5 overflow-hidden">
                    {wkMeta.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[var(--surface-tint)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--ink-2)] whitespace-nowrap"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[12px] text-[var(--ink-3)] whitespace-nowrap">
                    <Clock className="size-3.5" />
                    約 {wkMeta.minutes} 分
                  </span>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function IndustryView({
  data,
  bookmarked,
  onToggleBookmark,
  onGo,
}: {
  data: AllCurriculumData;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  onGo: (hash: string) => void;
}) {
  const ind = data.industry;
  const [activeDomainId, setActiveDomainId] = useState(ind.domains[0].id);
  const activeDom = ind.domains.find((d) => d.id === activeDomainId) || ind.domains[0];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => onGo('#/catalog')}>
          <ArrowLeft className="size-4" />
          <span>課程館</span>
        </Button>
        <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
      </div>

      <div>
        <h1 className="m-0 text-[22px] font-semibold text-[var(--ink)]">{ind.title}</h1>
        <p className="mt-1.5 mb-0 text-[13.5px] leading-relaxed text-[var(--ink-2)]">{ind.oneLine}</p>
      </div>

      {/* Studio 3D Interactive 4-Station Fab Line Illustration */}
      <FabLineStudioVisual activeId={activeDomainId} onPick={setActiveDomainId} />

      {/* Active Station Spotlight */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeDom.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        >
          <Card className="border-[var(--accent-border)]">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="accent">站點詳解</Badge>
              <span className="font-mono text-[12px] font-semibold text-[var(--accent)]">{activeDom.syllables}</span>
            </div>
            <h2 className="mt-2 mb-1 text-[17px] font-semibold text-[var(--ink)]">{activeDom.category}</h2>
            <div className="text-[12.5px] text-[var(--ink-3)]">{activeDom.examples}</div>
            <p className="mt-2.5 mb-0 text-[14px] leading-relaxed text-[var(--ink)]">{activeDom.zh}</p>
            <div className="mt-2.5 rounded-xl bg-[var(--surface-tint)] px-3.5 py-2.5 text-[13.5px] text-[var(--ink-2)]">
              <strong className="font-semibold text-[var(--ink)]">白話比喻：</strong>
              {activeDom.analogy}
            </div>
            <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
              <div className="text-[14.5px] font-medium text-[var(--ink)]">{activeDom.spokenEn}</div>
              <div className="mt-1 text-[13px] text-[var(--ink-2)]">{activeDom.spokenZh}</div>
              <AudioBar audioId={activeDom.audioId} fallbackText={activeDom.spokenEn} compact label="聽女老師唸這句" />
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Reference Vendors */}
      <Card>
        <div className="mb-2.5 flex items-center gap-2 text-[15px] font-semibold text-[var(--ink)]">
          <Layers className="size-4 text-[var(--accent)]" />
          <span>常見外商設備原廠參考</span>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {ind.referenceVendors.map((v) => (
            <div key={v.vendor} className="py-2.5 first:pt-0 last:pb-0">
              <div className="text-[14px] font-semibold text-[var(--ink)]">{v.vendor}</div>
              <div className="mt-0.5 text-[13px] text-[var(--ink-2)]">{v.focus}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Fab Glossary */}
      <Card>
        <h2 className="mt-0 mb-2.5 text-[15px] font-semibold text-[var(--ink)]">無塵室高頻縮寫速查</h2>
        <div className="divide-y divide-[var(--border)]">
          {ind.fabGlossary.map((g) => (
            <div key={g.term} className="py-2.5 first:pt-0 last:pb-0">
              <div className="font-mono text-[13.5px] font-semibold text-[var(--accent)]">{g.term}</div>
              <div className="mt-0.5 text-[13px] text-[var(--ink-2)]">{g.zh}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-2.5">
        <Button type="button" variant="secondary" onClick={() => onGo('#/catalog')}>
          <ArrowLeft className="size-4" />
          <span>回 12 週目錄</span>
        </Button>
        <Button type="button" variant="primary" onClick={() => onGo('#/week/w01/vocab/0')}>
          <span>開始第 1 週</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
