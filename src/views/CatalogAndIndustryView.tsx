'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Clock, Layers, Map } from 'lucide-react';
import { motion } from 'motion/react';
import { Badge, BookmarkButton, Button, Card, SegmentedTabs } from '@/components/ui/primitives';
import { FabLineStudioVisual } from '@/components/visuals/InteractivePictureLab';
import { MasteryRing } from '@/components/motion/MasteryRing';
import { KaraokeTranscript } from '@/components/audio/KaraokeTranscript';
import { SyllableScoopWord, parseSyllablesToScoops } from '@/components/phonics/SyllableScoopWord';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { motionTokens } from '@/lib/motion-tokens';
import type { AllCurriculumData, WeekData } from '@/lib/types';

export const PHASE_IMAGES: Record<string, string> = {
  p1: './images/phase_1_icebreaker.webp',
  p2: './images/phase_2_field_ops.webp',
  p3: './images/phase_3_troubleshoot.webp',
  p4: './images/phase_4_interview_sop.webp',
};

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
  const safe = useSafeMotion(motionTokens.distance.xs);

  const phaseAvgPct = Math.round(
    activePhase.weeks.reduce((sum, w) => sum + (data.weekMap[w.id] ? getWeekPct(data.weekMap[w.id]) : 0), 0) /
      Math.max(1, activePhase.weeks.length)
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" className="lg:hidden" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <Button type="button" variant="soft" size="sm" className="ml-auto" onClick={() => onGo('#/industry')}>
          <Map className="size-4" />
          <span>半導體產業地圖</span>
        </Button>
      </div>

      <div>
        <h1 className="m-0 text-[24px] font-semibold leading-tight text-[var(--ink)]">12 週實戰課程</h1>
        <p className="mt-1.5 mb-0 text-[14px] text-[var(--ink-2)]">
          分 4 大實景階段，每週含 12 個 CLOVER 音節詞彙、積木句骨、KTV 跟讀口語與 4 題測驗。
        </p>
      </div>

      <SegmentedTabs
        layoutGroup="catalog-phase-pill"
        value={phaseId}
        onChange={(id) => setPhaseId(id)}
        items={phases.map((p) => ({ id: p.id as 'p1' | 'p2' | 'p3' | 'p4', label: p.shortTab }))}
      />

      <motion.div
        key={activePhase.id}
        initial={safe.initial}
        animate={safe.animate}
        transition={safe.transition}
        className="flex flex-col gap-4"
      >
        {/* Illustrated Phase Overview Card */}
        <Card className="overflow-hidden border-[var(--accent-border)] p-0">
          <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr]">
            <div className="aspect-video w-full overflow-hidden bg-[var(--surface-tint)] sm:aspect-auto sm:h-full">
              <img
                src={PHASE_IMAGES[activePhase.id] || PHASE_IMAGES.p1}
                alt={activePhase.name}
                className="studio-img size-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-4 p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent" className="font-mono tabular-nums">
                    {activePhase.range}
                  </Badge>
                  <Badge variant="default">{activePhase.level}</Badge>
                </div>
                <h2 className="mt-2 mb-0 text-[17px] font-semibold text-[var(--ink)]">{activePhase.name}</h2>
                <p className="mt-1.5 mb-0 text-[13.5px] leading-relaxed text-[var(--ink-2)]">{activePhase.goal}</p>
              </div>
              <MasteryRing value={phaseAvgPct} size={62} strokeWidth={6} className="shrink-0" />
            </div>
          </div>
        </Card>

        {/* 3 Spacious Week Cards with Miniature Circular Progress */}
        {activePhase.weeks.map((wkMeta) => {
          const wk = data.weekMap[wkMeta.id];
          const pct = wk ? getWeekPct(wk) : 0;
          return (
            <button
              key={wkMeta.id}
              type="button"
              onClick={() => onGo(`#/week/${wkMeta.id}/vocab/0`)}
              className="flex items-center gap-4 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 text-left cursor-pointer hover-lift transition-transform duration-100 ease-out active:scale-[0.985] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <MasteryRing value={pct} size={50} strokeWidth={5} className="shrink-0" />

              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex shrink-0 items-center rounded-lg bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[12px] font-semibold text-[var(--accent)] tabular-nums">
                    W{String(wkMeta.week).padStart(2, '0')}
                  </span>
                  <span className="wk-title truncate text-[16px] font-semibold leading-[1.35] text-[var(--ink)]">
                    {wkMeta.shortTitle}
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
                  <span className="inline-flex shrink-0 items-center gap-1 text-[12px] text-[var(--ink-3)] whitespace-nowrap tabular-nums">
                    <Clock className="size-3.5" />
                    約 {wkMeta.minutes} 分
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </motion.div>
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
  const safe = useSafeMotion(motionTokens.distance.xs);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => onGo('#/catalog')}>
          <ArrowLeft className="size-4" />
          <span>12 週課程</span>
        </Button>
        <BookmarkButton active={bookmarked} onClick={onToggleBookmark} />
      </div>

      <div>
        <h1 className="m-0 text-[24px] font-semibold leading-tight text-[var(--ink)]">半導體產業地圖</h1>
        <p className="mt-1.5 mb-0 text-[14px] leading-relaxed text-[var(--ink-2)]">{ind.oneLine}</p>
      </div>

      {/* Studio 3D Interactive 4-Station Fab Line Illustration */}
      <FabLineStudioVisual activeId={activeDomainId} onPick={setActiveDomainId} />

      {/* Active Station Spotlight with CLOVER Scoops & KTV Sync */}
      <motion.div
        key={activeDom.id}
        initial={safe.initial}
        animate={safe.animate}
        transition={safe.transition}
      >
        <Card className="flex flex-col gap-4 border-[var(--accent-border)]">
          <div className="flex flex-col gap-1.5">
            <h2 className="m-0 text-[18px] font-semibold leading-snug text-[var(--ink)]">{activeDom.category}</h2>
            <div className="text-[12.5px] text-[var(--ink-3)]">{activeDom.examples}</div>
            {activeDom.syllables && (
              <SyllableScoopWord
                word={activeDom.category.split('（')[0]}
                syllables={parseSyllablesToScoops(activeDom.category, activeDom.syllables)}
                compact
                className="mt-1"
              />
            )}
          </div>

          <p className="m-0 text-[14.5px] leading-relaxed text-[var(--ink)]">{activeDom.zh}</p>

          <div className="rounded-[12px] bg-[var(--surface-tint)] px-4 py-3 text-[13.5px] text-[var(--ink-2)]">
            <strong className="font-semibold text-[var(--ink)]">白話比喻：</strong>
            {activeDom.analogy}
          </div>

          <div className="border-t border-[var(--border)] pt-4">
            <KaraokeTranscript
              audioId={activeDom.audioId}
              text={activeDom.spokenEn}
              zh={activeDom.spokenZh}
              voice="mentor_f_calm"
              manifest={data.manifest}
              label="聽產業解說"
            />
          </div>
        </Card>
      </motion.div>

      {/* Reference Vendors */}
      <Card>
        <div className="mb-3 flex items-center gap-2 text-[15.5px] font-semibold text-[var(--ink)]">
          <Layers className="size-4 text-[var(--accent)]" />
          <span>常見外商設備原廠參考</span>
        </div>
        <div className="divide-y divide-[var(--border)]">
          {ind.referenceVendors.map((v) => (
            <div key={v.vendor} className="py-3 first:pt-0 last:pb-0">
              <div className="text-[14.5px] font-semibold text-[var(--ink)]">{v.vendor}</div>
              <div className="mt-0.5 text-[13.5px] text-[var(--ink-2)]">{v.focus}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Fab Glossary */}
      <Card>
        <h2 className="mt-0 mb-3 text-[15.5px] font-semibold text-[var(--ink)]">無塵室高頻縮寫速查</h2>
        <div className="divide-y divide-[var(--border)]">
          {ind.fabGlossary.map((g) => (
            <div key={g.term} className="py-3 first:pt-0 last:pb-0">
              <div className="font-mono text-[14px] font-semibold text-[var(--accent)]">{g.term}</div>
              <div className="mt-0.5 text-[13.5px] text-[var(--ink-2)]">{g.zh}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="secondary" onClick={() => onGo('#/catalog')}>
          <ArrowLeft className="size-4" />
          <span>12 週課程</span>
        </Button>
        <Button type="button" variant="primary" onClick={() => onGo('#/week/w01/vocab/0')}>
          <span>開始第 1 週</span>
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
