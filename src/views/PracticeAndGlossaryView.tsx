import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  RefreshCw,
  RotateCw,
  Search,
  Trash2,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { audioEngine, celebrateWin } from '@/lib/audio';
import { getDueCards } from '@/lib/profiles';
import {
  AlertBox,
  AudioBar,
  Badge,
  Button,
  Card,
  PlayIconButton,
  SegmentedTabs,
} from '@/components/ui/primitives';
import { InteractivePictureLab, PICTURE_SCENES } from '@/components/visuals/InteractivePictureLab';
import type { AllCurriculumData, ProfileData, UnifiedWord } from '@/lib/types';

function shuffleArr<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function conciseZhLabel(zh: string): string {
  const base = String(zh || '').split(/[（(]/)[0];
  const first = base.split(/[、，/\uFF0F]/)[0].trim();
  return first || base.trim();
}

interface MatchTile {
  tid: string;
  pairId: number;
  kind: 'en' | 'zh';
  label: string;
  audio: string;
}

function buildMatchRound(all300: UnifiedWord[], cat: string) {
  let pool = all300;
  if (cat === 'industry') pool = pool.filter((w) => ['week', 'fab', 'optics_mech'].includes(w.catGroup));
  else if (cat === 'office') pool = pool.filter((w) => ['office', 'meeting_email'].includes(w.catGroup));
  else if (cat === 'daily') pool = pool.filter((w) => ['daily_travel', 'verbs_interview'].includes(w.catGroup));

  const seenZh = new Set<string>();
  const picked: (UnifiedWord & { shortLabel: string })[] = [];
  for (const w of shuffleArr(pool)) {
    const lbl = conciseZhLabel(w.zh);
    if (!lbl || seenZh.has(lbl)) continue;
    seenZh.add(lbl);
    picked.push({ ...w, shortLabel: lbl });
    if (picked.length === 6) break;
  }

  const tiles: MatchTile[] = shuffleArr([
    ...picked.map((w, i) => ({ tid: `en_${i}`, pairId: i, kind: 'en' as const, label: w.en, audio: w.audioWord })),
    ...picked.map((w, i) => ({ tid: `zh_${i}`, pairId: i, kind: 'zh' as const, label: w.shortLabel, audio: w.audioWord })),
  ]);

  return {
    cat,
    tiles,
    selectedId: null as string | null,
    matchedIds: [] as number[],
    wrongPair: [] as string[],
    moves: 0,
    startedAt: Date.now(),
    finishedSec: null as number | null,
  };
}

function buildListenRound(all300: UnifiedWord[], streak = 0) {
  const pool = shuffleArr(all300);
  const cur = pool[0];
  const distractors = pool.filter((w) => w.en !== cur.en).slice(0, 3);
  return {
    cur,
    options: shuffleArr([cur, ...distractors]),
    picked: null as number | null,
    streak,
  };
}

export function PracticeView({
  data,
  sub,
  profileData,
  onGradeCard,
  onResetDue,
  onClearMistake,
  onGo,
}: {
  data: AllCurriculumData;
  sub: string;
  profileData: ProfileData;
  onGradeCard: (cardId: string, rating: 1 | 2 | 3 | 4) => string;
  onResetDue: (cardIds: string[]) => void;
  onClearMistake: (id: string) => void;
  onGo: (hash: string) => void;
}) {
  const tab = (['pictures', 'match', 'listen', 'cards'].includes(sub) ? sub : 'pictures') as
    | 'pictures'
    | 'match'
    | 'listen'
    | 'cards';

  // Picture Lab State
  const [picScene, setPicScene] = useState<'tools' | 'machine' | 'office'>('tools');
  const [picSpot, setPicSpot] = useState<string>(PICTURE_SCENES.tools.defaultKey);

  // Match Pairs Game State
  const [matchState, setMatchState] = useState(() => buildMatchRound(data.all300, 'all'));
  const wrongTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
    };
  }, []);

  // Blind Listen State
  const [listenState, setListenState] = useState(() => buildListenRound(data.all300, 0));

  // Flashcard 3D Flip State
  const [fcWeek, setFcWeek] = useState('all');
  const [fcLayer, setFcLayer] = useState<'all' | 'L1' | 'L2' | 'L3'>('all');
  const [fcFlipped, setFcFlipped] = useState(false);

  const handleMatchPick = (tile: MatchTile) => {
    if (matchState.matchedIds.includes(tile.pairId) || matchState.wrongPair.length > 0) return;
    if (tile.kind === 'en') audioEngine.play(tile.audio, tile.label, false);

    if (!matchState.selectedId) {
      setMatchState((s) => ({ ...s, selectedId: tile.tid }));
      return;
    }
    if (matchState.selectedId === tile.tid) {
      setMatchState((s) => ({ ...s, selectedId: null }));
      return;
    }

    const first = matchState.tiles.find((t) => t.tid === matchState.selectedId);
    if (!first) return;
    const moves = matchState.moves + 1;

    if (first.pairId === tile.pairId && first.kind !== tile.kind) {
      const nextMatched = [...matchState.matchedIds, tile.pairId];
      const finishedSec =
        nextMatched.length === 6 ? Math.max(1, Math.round((Date.now() - matchState.startedAt) / 1000)) : null;
      setMatchState((s) => ({
        ...s,
        selectedId: null,
        matchedIds: nextMatched,
        moves,
        finishedSec,
      }));
      if (finishedSec !== null) {
        celebrateWin();
        toast.success(`全部配對完成，共花 ${finishedSec} 秒`, { id: 'match-win' });
      }
    } else {
      setMatchState((s) => ({
        ...s,
        selectedId: null,
        wrongPair: [first.tid, tile.tid],
        moves,
      }));
      if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = window.setTimeout(() => {
        setMatchState((s) => ({ ...s, wrongPair: [] }));
      }, 460);
    }
  };

  // Flashcards derived
  const byWeek =
    fcWeek === 'all' ? data.flashcards.cards : data.flashcards.cards.filter((c) => String(c.week) === fcWeek);
  const filteredCards = fcLayer === 'all' ? byWeek : byWeek.filter((c) => c.layer === fcLayer);
  const dueCards = getDueCards(profileData, filteredCards);
  const curCard = dueCards[0] || null;
  const mistakes = Object.values(profileData.mistakes || {});

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" className="lg:hidden" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <Button type="button" variant="soft" size="sm" className="ml-auto" onClick={() => onGo('#/glossary')}>
          <Search className="size-4" />
          <span>查 300 詞</span>
        </Button>
      </div>

      <h1 className="m-0 text-[22px] font-semibold text-[var(--ink)]">練習與看圖認字</h1>

      <SegmentedTabs
        layoutGroup="practice-main-tab"
        value={tab}
        onChange={(t) => onGo(`#/practice/${t}`)}
        items={[
          { id: 'pictures', label: '看圖認字' },
          { id: 'match', label: '詞彙配對' },
          { id: 'listen', label: '聽音選字' },
          { id: 'cards', label: '72 張閃卡' },
        ]}
      />

      {tab === 'pictures' && (
        <div className="flex flex-col gap-3">
          <SegmentedTabs
            layoutGroup="pic-scene-tab"
            value={picScene}
            onChange={(sc) => {
              setPicScene(sc);
              setPicSpot(PICTURE_SCENES[sc].defaultKey);
            }}
            items={[
              { id: 'tools', label: '工具安全' },
              { id: 'machine', label: '機台構造' },
              { id: 'office', label: '辦公室桌' },
            ]}
          />
          <InteractivePictureLab sceneKey={picScene} activeSpotKey={picSpot} onSelectSpot={setPicSpot} />
        </div>
      )}

      {tab === 'match' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-4 gap-1.5">
            {(
              [
                ['all', '全 300 詞'],
                ['industry', '設備專業'],
                ['office', '辦公會議'],
                ['daily', '生活動詞'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMatchState(buildMatchRound(data.all300, k))}
                className={cn(
                  'min-h-[44px] rounded-xl border text-[12.5px] font-semibold whitespace-nowrap cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                  matchState.cat === k
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'
                )}
              >
                {lbl}
              </button>
            ))}
          </div>

          <Card className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="accent" className="font-mono tabular-nums">
                已配對 {matchState.matchedIds.length} / 6
              </Badge>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setMatchState(buildMatchRound(data.all300, matchState.cat))}
              >
                <RefreshCw className="size-3.5" />
                <span>換新 6 組</span>
              </Button>
            </div>

            {matchState.matchedIds.length === 6 ? (
              <div className="flex flex-col gap-3 py-2">
                <AlertBox tone="ok" inline>
                  <strong className="font-semibold text-[var(--ok)]">完成。</strong>共花{' '}
                  <strong className="tabular-nums">{matchState.finishedSec} 秒</strong>，點擊{' '}
                  <span className="tabular-nums">{matchState.moves}</span> 次。
                </AlertBox>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={() => setMatchState(buildMatchRound(data.all300, matchState.cat))}
                >
                  <RefreshCw className="size-4" />
                  <span>再來一局</span>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {matchState.tiles.map((t) => {
                  const matched = matchState.matchedIds.includes(t.pairId);
                  const selected = matchState.selectedId === t.tid;
                  const wrong = matchState.wrongPair.includes(t.tid);
                  return (
                    <motion.button
                      key={t.tid}
                      type="button"
                      disabled={matched}
                      onClick={() => handleMatchPick(t)}
                      animate={
                        wrong
                          ? { x: [0, -6, 6, -4, 4, 0] }
                          : matched
                            ? { scale: 0.94, opacity: 0.28 }
                            : { scale: 1, opacity: 1, x: 0 }
                      }
                      transition={{ duration: wrong ? 0.24 : 0.18 }}
                      className={cn(
                        'match-tile flex min-h-[58px] min-w-0 items-center justify-center rounded-xl px-3 py-2 text-center text-[14px] font-semibold leading-snug break-words cursor-pointer transition-colors duration-100 active:scale-[0.97] motion-reduce:active:scale-100',
                        matched
                          ? 'bg-[var(--ok-soft)] text-[var(--ok)] pointer-events-none'
                          : wrong
                            ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                            : selected
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-2 ring-[var(--accent)]'
                              : 'bg-[var(--surface-tint)] text-[var(--ink)]'
                      )}
                    >
                      <span className="line-clamp-2">{t.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'listen' && (
        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="accent">盲聽 4 選 1</Badge>
            <Badge variant="ok" className="font-mono tabular-nums">
              連對 {listenState.streak} 題
            </Badge>
          </div>
          <p className="m-0 text-[14px] text-[var(--ink-2)]">先聽女老師唸出英文，再選出正確意思：</p>
          <AudioBar
            audioId={listenState.cur.audioWord}
            fallbackText={listenState.cur.en}
            showLoop={false}
            label="聽發音"
          />
          <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
            {listenState.options.map((opt, oi) => {
              const isRight = opt.en === listenState.cur.en;
              const picked = listenState.picked;
              const stateCls =
                picked !== null && isRight
                  ? 'bg-[var(--ok-soft)]/55'
                  : picked === oi
                    ? 'bg-[var(--warm-soft)]/55'
                    : '';
              const circleCls =
                picked !== null && isRight
                  ? 'bg-[var(--ok)] text-[var(--ok-ink)]'
                  : picked === oi
                    ? 'bg-[var(--warm)] text-[var(--warm-ink)]'
                    : 'bg-[var(--surface-tint)] text-[var(--ink)]';
              return (
                <button
                  key={opt.en}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => {
                    const ok = opt.en === listenState.cur.en;
                    if (ok && (listenState.streak + 1) % 3 === 0) celebrateWin();
                    setListenState((s) => ({ ...s, picked: oi, streak: ok ? s.streak + 1 : 0 }));
                  }}
                  className={cn(
                    'flex min-h-[52px] w-full items-start gap-3 px-2 py-3 text-left text-[14px] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100',
                    stateCls
                  )}
                >
                  <span className={cn('mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[12px] font-semibold', circleCls)}>
                    {['A', 'B', 'C', 'D'][oi]}
                  </span>
                  <span className="min-w-0">
                    <strong className="font-semibold text-[var(--ink)]">{opt.zh}</strong>
                    {picked !== null && (
                      <div className="mt-0.5 font-mono text-[12px] text-[var(--accent)]">
                        {opt.en} · {opt.syllables}
                      </div>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          {listenState.picked !== null && (
            <>
              <AlertBox tone={listenState.options[listenState.picked].en === listenState.cur.en ? 'ok' : 'warm'} inline>
                <strong>
                  {listenState.options[listenState.picked].en === listenState.cur.en ? '答對了：' : '這題記起來：'}
                </strong>{' '}
                {listenState.cur.en}（{listenState.cur.syllables}）＝ {listenState.cur.zh}
              </AlertBox>
              <Button
                type="button"
                variant="primary"
                onClick={() => setListenState(buildListenRound(data.all300, listenState.streak))}
              >
                <span>下一題聽力挑戰</span>
                <ArrowRight className="size-4" />
              </Button>
            </>
          )}
        </Card>
      )}

      {tab === 'cards' && (
        <div className="flex flex-col gap-3.5">
          <select
            value={fcWeek}
            onChange={(e) => {
              setFcWeek(e.target.value);
              setFcFlipped(false);
            }}
            aria-label="依週次篩選閃卡"
            className="min-h-[46px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[16px] font-medium text-[var(--ink)]"
          >
            <option value="all">全部 12 週（72 張）</option>
            {data.weeks.map((wk) => (
              <option key={wk.id} value={String(wk.week)}>
                第 {wk.week} 週（6 張）
              </option>
            ))}
          </select>

          <div className="grid grid-cols-4 gap-1.5">
            {(
              [
                ['all', `全部(${byWeek.length})`],
                ['L1', 'L1 認詞'],
                ['L2', 'L2 句骨'],
                ['L3', 'L3 陷阱'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setFcLayer(k);
                  setFcFlipped(false);
                }}
                className={cn(
                  'min-h-[44px] rounded-xl border text-[12px] font-semibold cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                  fcLayer === k
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'
                )}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* TRUE 3D Perspective-Flip Flashcard using shared CSS Grid cell (no clipping on 360px) */}
          {curCard ? (
            <div style={{ perspective: '1100px' }}>
              <motion.div
                animate={{ rotateY: fcFlipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                style={{ transformStyle: 'preserve-3d' }}
                className="grid"
              >
                {/* Front Face */}
                <Card
                  style={{ backfaceVisibility: 'hidden' }}
                  className={cn(
                    'col-start-1 row-start-1 flex min-h-[240px] flex-col justify-between gap-3 p-5',
                    fcFlipped && 'pointer-events-none'
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={curCard.layer === 'L3' ? 'warm' : 'accent'}>
                        W{curCard.week} · {curCard.layerName}
                      </Badge>
                      <Badge variant="default" className="font-mono tabular-nums">
                        待刷 {dueCards.length}
                      </Badge>
                    </div>
                    <div className="mt-4 text-[21px] font-semibold leading-snug text-[var(--ink)]">
                      {curCard.front}
                    </div>
                    <div className="mt-1.5 text-[13.5px] text-[var(--ink-2)]">{curCard.frontHint}</div>
                    {curCard.audio && (
                      <AudioBar audioId={curCard.audio} fallbackText={curCard.front} showLoop={false} compact label="聽發音" />
                    )}
                  </div>
                  <Button type="button" variant="primary" size="lg" onClick={() => setFcFlipped(true)}>
                    <RotateCw className="size-4" />
                    <span>看答案</span>
                  </Button>
                </Card>

                {/* Back Face */}
                <Card
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                  className={cn(
                    'col-start-1 row-start-1 flex min-h-[240px] flex-col justify-between gap-4 border-[var(--accent-border)] p-5',
                    !fcFlipped && 'pointer-events-none'
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="ok">解答與記憶點</Badge>
                      <button
                        type="button"
                        onClick={() => setFcFlipped(false)}
                        className="min-h-[44px] px-2 text-[12.5px] font-semibold text-[var(--accent)] cursor-pointer"
                      >
                        翻回題目
                      </button>
                    </div>
                    <div className="mt-2 text-[16.5px] font-semibold leading-snug text-[var(--ink)]">{curCard.back}</div>
                    <div className="mt-2 text-[13px] leading-relaxed text-[var(--ink-2)]">{curCard.note}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        [1, '再練（10分）', 'bg-[var(--danger-soft)] text-[var(--danger)]'],
                        [2, '有點卡（半天）', 'bg-[var(--warm-soft)] text-[var(--warm)]'],
                        [3, '記住（1–3天）', 'bg-[var(--accent-soft)] text-[var(--accent)]'],
                        [4, '秒答（3–7天）', 'bg-[var(--ok-soft)] text-[var(--ok)]'],
                      ] as const
                    ).map(([rating, lbl, tone]) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => {
                          const msg = onGradeCard(curCard.id, rating);
                          setFcFlipped(false);
                          toast.success(`已排程：${msg}`, { id: 'flashcard-grade' });
                        }}
                        className={cn(
                          'min-h-[44px] rounded-xl px-2 text-[13px] font-semibold cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                          tone
                        )}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </Card>
              </motion.div>
            </div>
          ) : (
            <Card className="flex flex-col gap-3">
              <AlertBox tone="ok">這組到期閃卡已全數清零！</AlertBox>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  onResetDue(filteredCards.map((c) => c.id));
                  toast.info('已重置本組閃卡', { id: 'flashcard-reset' });
                }}
              >
                立刻重刷這組
              </Button>
            </Card>
          )}

          {/* Mistake Notebook */}
          <h2 className="mt-2 mb-0 text-[15.5px] font-semibold text-[var(--ink)] tabular-nums">
            自動錯題本（{mistakes.length} 題）
          </h2>
          {mistakes.length > 0 ? (
            mistakes.map((m) => (
              <Card key={m.id} className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="warm" className="tabular-nums">錯 {m.count} 次</Badge>
                  <Button type="button" variant="secondary" size="sm" onClick={() => onClearMistake(m.id)}>
                    <Trash2 className="size-3.5" />
                    <span>已懂移出</span>
                  </Button>
                </div>
                <div className="text-[14.5px] font-semibold text-[var(--ink)]">{m.prompt}</div>
                <AlertBox tone="ok" inline>
                  <strong>正解：</strong>
                  {m.rightAnswer}
                  <div className="mt-1 text-[13px] text-[var(--ink-2)]">{m.tip}</div>
                </AlertBox>
              </Card>
            ))
          ) : (
            <div className="rounded-xl bg-[var(--surface-tint)] px-3.5 py-3 text-[13.5px] text-[var(--ink-2)]">
              目前沒有錯題！各週小測答錯會自動收集在這裡。
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const GLOSSARY_PAGE_SIZE = 60;

export function GlossaryView({
  data,
  onGo,
}: {
  data: AllCurriculumData;
  onGo: (hash: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [visibleLimit, setVisibleLimit] = useState(GLOSSARY_PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.all300.filter((item) => {
      if (cat !== 'all' && item.catGroup !== cat) return false;
      if (!q) return true;
      return (
        item.en.toLowerCase().includes(q) ||
        item.zh.toLowerCase().includes(q) ||
        item.syllables.toLowerCase().includes(q) ||
        item.memoryTip.toLowerCase().includes(q)
      );
    });
  }, [data.all300, query, cat]);

  const shown = filtered.slice(0, visibleLimit);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" className="lg:hidden" onClick={() => onGo('#/home')}>
          <ArrowLeft className="size-4" />
          <span>主頁</span>
        </Button>
        <Button type="button" variant="soft" size="sm" className="ml-auto" onClick={() => onGo('#/practice/match')}>
          <Zap className="size-4" />
          <span>配對練習</span>
        </Button>
      </div>

      <div>
        <h1 className="m-0 text-[22px] font-semibold text-[var(--ink)]">300 常用詞表</h1>
        <p className="mt-1 mb-0 text-[13.5px] text-[var(--ink-2)]">
          涵蓋製程、光學機電、辦公室、會議郵件與出差，點字展開例句與記憶法。
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--ink-3)]" />
          <input
            id="glossary-search"
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleLimit(GLOSSARY_PAGE_SIZE);
            }}
            placeholder="搜英文、中文或音節（如 wafer、agenda）"
            className="min-h-[46px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pr-3 pl-10 text-[16px] text-[var(--ink)] placeholder:text-[var(--ink-2)]"
          />
        </div>
        <select
          value={cat}
          onChange={(e) => {
            setCat(e.target.value);
            setVisibleLimit(GLOSSARY_PAGE_SIZE);
          }}
          aria-label="詞庫分類篩選"
          className="min-h-[46px] w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[16px] font-medium text-[var(--ink)] sm:w-48"
        >
          <option value="all">全部 300 詞</option>
          <option value="week">12 週核心 (144)</option>
          <option value="fab">晶圓封裝製程 (26)</option>
          <option value="optics_mech">光學機電儀表 (22)</option>
          <option value="office">辦公室協作 (30)</option>
          <option value="meeting_email">會議與郵件 (30)</option>
          <option value="daily_travel">生活與出差 (24)</option>
          <option value="verbs_interview">動詞與面試 (24)</option>
        </select>
      </div>

      <div id="glossary-results" className="flex flex-col gap-2.5">
        <div className="text-[13px] text-[var(--ink-2)] tabular-nums">
          顯示 <strong className="font-mono text-[var(--ink)]">{shown.length}</strong> /{' '}
          <strong className="font-mono text-[var(--ink)]">{filtered.length}</strong> 詞 · 點音鈕聽發音，點字看例句
        </div>
        {shown.length === 0 ? (
          <Card className="text-[14px] text-[var(--ink-2)]">
            找不到「{query}」，試試搜英文片段（如 wafer、agenda、torque）或中文。
          </Card>
        ) : (
          <>
            <Card className="divide-y divide-[var(--border)] p-0">
              {shown.map((v) => (
                <details key={`${v.catGroup}_${v.id}`} className="group px-3.5 py-3">
                  <summary className="flex min-h-[44px] list-none items-center gap-3 cursor-pointer [&::-webkit-details-marker]:hidden">
                    <PlayIconButton audioId={v.audioWord} fallbackText={v.en} ariaLabel={`播放 ${v.en}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <strong className="truncate text-[15.5px] font-semibold text-[var(--ink)]">{v.en}</strong>
                        <span className="shrink-0 rounded-md bg-[var(--surface-tint)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-2)]">
                          {v.badgeLabel}
                        </span>
                      </div>
                      <div className="font-mono text-[12.5px] font-semibold text-[var(--accent)]">{v.syllables}</div>
                      <div className="text-[13.5px] text-[var(--ink-2)]">{v.zh}</div>
                    </div>
                    <ChevronDown className="size-4 shrink-0 text-[var(--ink-3)] transition-transform duration-150 motion-reduce:transition-none group-open:rotate-180" />
                  </summary>
                  <div className="mt-2.5 flex flex-col gap-2 pl-[56px]">
                    <div className="rounded-xl bg-[var(--surface-tint)] px-3 py-2 text-[13px] text-[var(--ink-2)]">
                      <strong className="font-semibold text-[var(--ink)]">記憶法：</strong>
                      {v.memoryTip}
                    </div>
                    <div className="text-[13.5px] font-medium text-[var(--ink)]">{v.exampleEn}</div>
                    <div className="text-[12.5px] text-[var(--ink-2)]">{v.exampleZh}</div>
                    <AudioBar audioId={v.audioEx} fallbackText={v.exampleEn} showLoop={false} compact label="聽發音" />
                  </div>
                </details>
              ))}
            </Card>
            {shown.length < filtered.length && (
              <Button
                type="button"
                variant="secondary"
                className="w-full tabular-nums"
                onClick={() => setVisibleLimit((prev) => prev + GLOSSARY_PAGE_SIZE)}
              >
                載入更多（目前已顯示 {shown.length} / {filtered.length} 詞）
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
