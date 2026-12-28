import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Toaster, toast } from 'sonner';
import {
  BookOpen,
  Brain,
  FileCheck2,
  Home,
  Image as ImageIcon,
  Layers,
  Mail,
  Mic,
  Puzzle,
  Search,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioEngine } from '@/lib/audio';
import {
  addProfileToStore,
  applyLookToDom,
  cloneStore,
  getActiveProfile,
  getChapterPct,
  getDueCards,
  gradeFlashcardInStore,
  isBookmarked,
  loadStore,
  markVisited,
  recordLastRead,
  renameProfileInStore,
  saveStore,
  toggleBookmarkInStore,
  touchActivity,
} from '@/lib/profiles';
import { SegmentedTabs } from '@/components/ui/primitives';
import { ProfileDrawer } from '@/components/ProfileDrawer';
import { HomeView } from '@/views/HomeView';
import { CatalogView, IndustryView } from '@/views/CatalogAndIndustryView';
import { MemoryView, PhonicsView } from '@/views/PhonicsAndMemoryView';
import { GrammarView, OfficeView } from '@/views/GrammarAndOfficeView';
import { GlossaryView, PracticeView } from '@/views/PracticeAndGlossaryView';
import { InterviewView, SopView, WeekView } from '@/views/WeekInterviewSopView';
import type {
  AllCurriculumData,
  LookId,
  ManifestData,
  ProfileStore,
  RouteState,
  ScaffoldMode,
  UnifiedWord,
  WeekData,
} from '@/lib/types';

const EXTRA_CAT_BADGE: Record<string, string> = {
  fab: '製程',
  optics_mech: '光學機電',
  office: '辦公',
  meeting_email: '會議信件',
  daily_travel: '生活出差',
  verbs_interview: '動詞面試',
};

function parseHash(raw: string): RouteState {
  const clean = (raw || '#/home').replace(/^#\/?/, '');
  const parts = clean.split('/').filter(Boolean);
  const head = parts[0] || 'home';
  if (head === 'home') return { view: 'home', sub: '', id: '', idx: 0 };
  if (head === 'catalog') return { view: 'catalog', sub: '', id: '', idx: 0 };
  if (head === 'industry') return { view: 'industry', sub: '', id: '', idx: 0 };
  if (head === 'glossary') return { view: 'glossary', sub: '', id: '', idx: 0 };
  if (head === 'phonics') return { view: 'phonics', sub: parts[1] || 'syllables', id: '', idx: 0 };
  if (head === 'memory') return { view: 'memory', sub: parts[1] || 'methods', id: '', idx: 0 };
  if (head === 'grammar') return { view: 'grammar', sub: '', id: '', idx: Math.max(0, Number(parts[1] || 0) || 0) };
  if (head === 'office') {
    const sub = ['office', 'meeting', 'emails', 'daily'].includes(parts[1]) ? parts[1] : 'office';
    return { view: 'office', sub, id: '', idx: Math.max(0, Number(parts[2] || 0) || 0) };
  }
  if (head === 'practice') {
    const sub = ['pictures', 'match', 'listen', 'cards'].includes(parts[1]) ? parts[1] : 'pictures';
    return { view: 'practice', sub, id: '', idx: 0 };
  }
  if (head === 'review') return { view: 'practice', sub: 'cards', id: '', idx: 0 };
  if (head === 'week' && parts[1]) {
    const wkId = /^w\d{2}$/.test(parts[1]) ? parts[1] : 'w01';
    const sub = ['vocab', 'frames', 'spoken', 'quiz'].includes(parts[2]) ? parts[2] : 'vocab';
    return { view: 'week', sub, id: wkId, idx: Math.max(0, Number(parts[3] || 0) || 0) };
  }
  if (head === 'interview') return { view: 'interview', sub: '', id: '', idx: Math.max(0, Number(parts[1] || 0) || 0) };
  if (head === 'sop') return { view: 'sop', sub: '', id: '', idx: Math.max(0, Number(parts[1] || 0) || 0) };

  // Legacy v2 #/ch/... bookmark compatibility
  if (head === 'ch' && parts[1]) {
    const idx = Math.max(0, Number(parts[2] || 0) || 0);
    if (parts[1] === 'onto') return { view: 'industry', sub: '', id: '', idx: 0 };
    if (parts[1] === 'vocab') return { view: 'week', sub: 'vocab', id: 'w01', idx };
    if (parts[1] === 'frames') return { view: 'week', sub: 'frames', id: 'w01', idx };
    if (parts[1] === 'rescue') return { view: 'week', sub: 'spoken', id: 'w01', idx };
    if (parts[1] === 'quiz') return { view: 'week', sub: 'quiz', id: 'w01', idx: 0 };
    if (parts[1] === 'interview') return { view: 'interview', sub: '', id: '', idx };
    if (parts[1] === 'sop') return { view: 'sop', sub: '', id: '', idx };
    if (parts[1] === 'flashcards') return { view: 'practice', sub: 'cards', id: '', idx: 0 };
  }
  return { view: 'home', sub: '', id: '', idx: 0 };
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`./${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} loading ${path}`);
  return res.json() as Promise<T>;
}

export default function App() {
  const [store, setStore] = useState<ProfileStore>(() => loadStore());
  const [data, setData] = useState<AllCurriculumData | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [route, setRoute] = useState<RouteState>(() => parseHash(window.location.hash));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  const profile = getActiveProfile(store);
  const pdata = profile.data;

  // Apply theme & audio speed whenever active profile changes
  useEffect(() => {
    applyLookToDom(pdata.look);
    audioEngine.setSpeed(pdata.speed);
  }, [pdata.look, pdata.speed]);

  useEffect(() => {
    audioEngine.setOnPlayed((audioId) => {
      setStore((prev) => {
        const next = touchActivity(prev);
        const d = getActiveProfile(next).data;
        d.listened[audioId] = (d.listened[audioId] || 0) + 1;
        saveStore(next);
        return next;
      });
    });
  }, []);

  // Load all curriculum JSON bundles in parallel
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const manifest = await fetchJson<ManifestData>('data/manifest.json');
        const [industry, roadmap, phonics, memory, grammar, office, vocabExtra, interview, sop, flashcards, ...weeks] =
          await Promise.all([
            fetchJson<AllCurriculumData['industry']>(manifest.modules.industry),
            fetchJson<AllCurriculumData['roadmap']>(manifest.modules.roadmap),
            fetchJson<AllCurriculumData['phonics']>(manifest.modules.phonics),
            fetchJson<AllCurriculumData['memory']>(manifest.modules.memory),
            fetchJson<AllCurriculumData['grammar']>(manifest.modules.grammar),
            fetchJson<AllCurriculumData['office']>(manifest.modules.office),
            fetchJson<AllCurriculumData['vocabExtra']>(manifest.modules.vocabExtra),
            fetchJson<AllCurriculumData['interview']>(manifest.modules.interview),
            fetchJson<AllCurriculumData['sop']>(manifest.modules.sop),
            fetchJson<AllCurriculumData['flashcards']>(manifest.modules.flashcards),
            ...manifest.modules.weeks.map((w) => fetchJson<WeekData>(w.file)),
          ]);

        if (!alive) return;
        const weekMap: Record<string, WeekData> = {};
        const all300: UnifiedWord[] = [];
        for (const wk of weeks) {
          weekMap[wk.id] = wk;
          for (const v of wk.vocab) {
            all300.push({
              ...v,
              catGroup: 'week',
              badgeLabel: `W${String(wk.week).padStart(2, '0')}`,
              memoryTip: v.mouthTip || v.analogy || '',
            });
          }
        }
        for (const v of vocabExtra.words) {
          all300.push({
            ...v,
            catGroup: v.cat,
            badgeLabel: EXTRA_CAT_BADGE[v.cat] || '行業',
            memoryTip: v.memoryTip || '',
          });
        }

        setData({
          manifest,
          industry,
          roadmap,
          phonics,
          memory,
          grammar,
          office,
          vocabExtra,
          weeks,
          weekMap,
          interview,
          sop,
          flashcards,
          all300,
        });
      } catch (err) {
        if (alive) setLoadErr(String(err));
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Register Service Worker for offline + non-blocking update strip
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const hadController = !!navigator.serviceWorker.controller;
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        if (reg.waiting) {
          setWaitingWorker(reg.waiting);
          setUpdateReady(true);
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              setWaitingWorker(nw);
              setUpdateReady(true);
            }
          });
        });
      })
      .catch(() => {});
  }, []);

  // Hash routing sync
  useEffect(() => {
    const onHash = () => {
      audioEngine.stop();
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((hash: string) => {
    audioEngine.stop();
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute(parseHash(hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const getWeekPct = useCallback(
    (wk: WeekData) => {
      const total = wk.vocab.length + wk.frames.length + wk.spoken.length + wk.quickCheck.length;
      if (!total) return 0;
      const seen = (pdata.visitedChapters?.[wk.id]?.seen || []).length;
      const qDone = wk.quickCheck.filter((q) => pdata.quizDone?.[`${wk.id}_${q.id}`]?.ok).length;
      return Math.min(100, Math.round(((seen + qDone) / total) * 100));
    },
    [pdata.visitedChapters, pdata.quizDone]
  );

  // Track lastRead & visited automatically whenever route changes
  useEffect(() => {
    if (!data) return;
    const r = route;
    if (r.view === 'home' || r.view === 'catalog' || r.view === 'practice' || r.view === 'glossary') return;

    setStore((prev) => {
      let next = prev;
      if (r.view === 'industry') {
        next = markVisited(next, 'industry', 'read', 1);
        next = recordLastRead(next, {
          route: '#/industry',
          title: '半導體產業地圖',
          subtitle: '檢測・量測・微影製程・良率控制',
          progressPct: 100,
        });
      } else if (r.view === 'phonics') {
        next = markVisited(next, 'phonics', r.sub || 'syllables', 3);
        const pct = getChapterPct(getActiveProfile(next).data, 'phonics', 3);
        next = recordLastRead(next, {
          route: `#/phonics/${r.sub || 'syllables'}`,
          title: '發音與音節特訓館',
          subtitle: '拆音節拍點・26 字母・8 大雷區',
          progressPct: pct,
        });
      } else if (r.view === 'memory') {
        next = markVisited(next, 'memory', r.sub || 'methods', 3);
        const pct = getChapterPct(getActiveProfile(next).data, 'memory', 3);
        next = recordLastRead(next, {
          route: `#/memory/${r.sub || 'methods'}`,
          title: '科學記單字教學館',
          subtitle: '4 大記憶法・16 字根積木・12 組反義詞',
          progressPct: pct,
        });
      } else if (r.view === 'grammar') {
        const idx = Math.min(r.idx, data.grammar.lessons.length - 1);
        const l = data.grammar.lessons[idx];
        next = markVisited(next, 'grammar', l.id, data.grammar.lessons.length);
        const pct = getChapterPct(getActiveProfile(next).data, 'grammar', data.grammar.lessons.length);
        next = recordLastRead(next, {
          route: `#/grammar/${idx}`,
          title: `圖解文法｜${l.short}`,
          subtitle: l.title,
          progressPct: pct,
        });
      } else if (r.view === 'office') {
        next = markVisited(next, 'office', r.sub, 4);
        const pct = getChapterPct(getActiveProfile(next).data, 'office', 4);
        next = recordLastRead(next, {
          route: r.sub === 'emails' ? '#/office/emails' : `#/office/${r.sub}/${r.idx}`,
          title: '辦公室與日常溝通館',
          subtitle: '辦公室・視訊會議・英文信件・生活出差',
          progressPct: pct,
        });
      } else if (r.view === 'week') {
        const wk = data.weekMap[r.id] || data.weeks[0];
        if (!wk) return prev;
        const totalTrack = wk.vocab.length + wk.frames.length + wk.spoken.length;
        if (r.sub === 'vocab') {
          const i = Math.min(r.idx, wk.vocab.length - 1);
          next = markVisited(next, wk.id, `v_${wk.vocab[i].id}`, totalTrack);
          next = recordLastRead(next, {
            route: `#/week/${wk.id}/vocab/${i}`,
            title: `W${wk.week} 詞彙（${i + 1}/${wk.vocab.length}）`,
            subtitle: `${wk.vocab[i].en} — ${wk.vocab[i].zh}`,
            progressPct: getChapterPct(getActiveProfile(next).data, wk.id, totalTrack),
          });
        } else if (r.sub === 'frames') {
          const i = Math.min(r.idx, wk.frames.length - 1);
          next = markVisited(next, wk.id, `f_${wk.frames[i].id}`, totalTrack);
          next = recordLastRead(next, {
            route: `#/week/${wk.id}/frames/${i}`,
            title: `W${wk.week} 積木句骨`,
            subtitle: wk.frames[i].pattern,
            progressPct: getChapterPct(getActiveProfile(next).data, wk.id, totalTrack),
          });
        } else if (r.sub === 'spoken') {
          const i = Math.min(r.idx, wk.spoken.length - 1);
          next = markVisited(next, wk.id, `s_${wk.spoken[i].id}`, totalTrack);
          next = recordLastRead(next, {
            route: `#/week/${wk.id}/spoken/${i}`,
            title: `W${wk.week} 實戰口語`,
            subtitle: wk.spoken[i].en,
            progressPct: getChapterPct(getActiveProfile(next).data, wk.id, totalTrack),
          });
        } else {
          next = recordLastRead(next, {
            route: `#/week/${wk.id}/quiz/0`,
            title: `W${wk.week} 解析小測`,
            subtitle: wk.title,
            progressPct: getChapterPct(getActiveProfile(next).data, wk.id, totalTrack),
          });
        }
      } else if (r.view === 'interview') {
        const i = Math.min(r.idx, data.interview.questions.length - 1);
        const q = data.interview.questions[i];
        next = markVisited(next, 'interview', q.id, data.interview.questions.length);
        const pct = getChapterPct(getActiveProfile(next).data, 'interview', data.interview.questions.length);
        next = recordLastRead(next, {
          route: `#/interview/${i}`,
          title: `外商一面 ${q.id}（${i + 1}/${data.interview.questions.length}）`,
          subtitle: q.questionEn,
          progressPct: pct,
        });
      } else if (r.view === 'sop') {
        const i = Math.min(r.idx, data.sop.procedures.length - 1);
        const proc = data.sop.procedures[i];
        next = markVisited(next, 'sop', proc.id, data.sop.procedures.length);
        const pct = getChapterPct(getActiveProfile(next).data, 'sop', data.sop.procedures.length);
        next = recordLastRead(next, {
          route: `#/sop/${i}`,
          title: `英文 SOP ${proc.shortTitle}`,
          subtitle: proc.titleZh,
          progressPct: pct,
        });
      }
      return next;
    });
  }, [data, route]);

  const handleToggleBookmark = (id: string, bmRoute: string, title: string, category: string) => {
    const res = toggleBookmarkInStore(store, { id, route: bmRoute, title, category });
    setStore(res.store);
    toast.success(res.added ? '已加入個人書籤' : '已移除書籤');
  };

  const handleCycleSpeed = () => {
    const speeds = [0.75, 0.85, 1.0];
    const nextSpeed = speeds[(speeds.indexOf(pdata.speed) + 1) % speeds.length] ?? 0.85;
    const next = cloneStore(store);
    getActiveProfile(next).data.speed = nextSpeed;
    saveStore(next);
    setStore(next);
    audioEngine.setSpeed(nextSpeed);
    toast.info(`語速已切換為 ${nextSpeed}x`);
  };

  const handleSetScaffold = (mode: ScaffoldMode) => {
    const next = cloneStore(store);
    getActiveProfile(next).data.scaffold = mode;
    saveStore(next);
    setStore(next);
  };

  const handleApplyUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  };

  const handleCheckUpdate = async () => {
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) await reg.update();
      const fresh = await fetch(`./data/manifest.json?t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json());
      if (data && fresh.version !== data.manifest.version) {
        setUpdateReady(true);
        toast.info(`偵測到新版教材 v${fresh.version}！`);
      } else {
        toast.success(`目前已是最新版 v${data?.manifest.version || '5.0.0'}`);
      }
    } catch {
      toast.info('目前為離線模式，連線後自動檢查更新');
    }
  };

  const overallPct = data
    ? Math.round(data.weeks.reduce((acc, w) => acc + getWeekPct(w), 0) / Math.max(1, data.weeks.length))
    : 0;
  const dueCount = data ? getDueCards(pdata, data.flashcards.cards).length : 0;

  const showScaffoldBar =
    route.view === 'grammar' ||
    route.view === 'office' ||
    route.view === 'week' ||
    route.view === 'interview' ||
    route.view === 'sop';

  const activeNavTab =
    route.view === 'home'
      ? 'home'
      : route.view === 'practice'
        ? 'practice'
        : route.view === 'interview' || route.view === 'sop'
          ? 'interview'
          : 'learn';

  const sidebarGroups = [
    {
      label: '基礎功四大專館',
      items: [
        { hash: '#/phonics/syllables', label: '發音與音節特訓', icon: Volume2, active: route.view === 'phonics' },
        { hash: '#/memory/methods', label: '科學記單字法', icon: Brain, active: route.view === 'memory' },
        { hash: '#/grammar/0', label: '8 套圖解文法', icon: Puzzle, active: route.view === 'grammar' },
        { hash: '#/office/office/0', label: '辦公室與生活口語', icon: Mail, active: route.view === 'office' },
      ],
    },
    {
      label: '詞庫與互動練習',
      items: [
        { hash: '#/glossary', label: '300 核心詞總庫', icon: Search, active: route.view === 'glossary' },
        { hash: '#/practice/pictures', label: '3D 看圖點字實驗室', icon: ImageIcon, active: route.view === 'practice' && route.sub === 'pictures' },
        { hash: '#/practice/match', label: '配對消消樂遊戲', icon: Zap, active: route.view === 'practice' && route.sub === 'match' },
        { hash: '#/practice/listen', label: '聽音辨詞挑戰', icon: Sparkles, active: route.view === 'practice' && route.sub === 'listen' },
        { hash: '#/practice/cards', label: '72 張 3D 閃卡', icon: Layers, active: route.view === 'practice' && route.sub === 'cards' },
      ],
    },
    {
      label: '12 週與面試實戰',
      items: [
        { hash: '#/industry', label: '半導體產業地圖', icon: Layers, active: route.view === 'industry' },
        { hash: '#/catalog', label: '12 週主線課程', icon: BookOpen, active: route.view === 'catalog' || route.view === 'week' },
        { hash: '#/interview/0', label: '外商一面 32 題', icon: Mic, active: route.view === 'interview' },
        { hash: '#/sop/0', label: '英文 SOP 6 套', icon: FileCheck2, active: route.view === 'sop' },
      ],
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Toaster
        position="bottom-center"
        offset={76}
        duration={2200}
        theme={pdata.look === 'night' ? 'dark' : 'light'}
        richColors
      />

      <div className="flex min-h-dvh w-full bg-[var(--bg)] text-[var(--ink)]">
        {/* Desktop Book TOC Sidebar */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[272px] lg:shrink-0 lg:flex-col lg:border-r lg:border-[var(--border)] lg:bg-[var(--surface)]">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] p-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: profile.color }}
              >
                {profile.name.slice(0, 1)}
              </span>
              <div className="min-w-0">
                <div className="truncate text-[14px] font-semibold text-[var(--ink)]">{profile.name}</div>
                <div className="truncate text-[11.5px] text-[var(--ink-2)]">{store.deviceLabel}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer"
            >
              切換
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-3" aria-label="教材側邊目錄">
            <button
              type="button"
              onClick={() => go('#/home')}
              className={cn(
                'mb-2 flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13.5px] font-semibold cursor-pointer transition-colors',
                route.view === 'home'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--ink-2)] hover:bg-[var(--surface-tint)]'
              )}
            >
              <span className="inline-flex items-center gap-2">
                <Home className="size-4" />
                <span>主頁與書籤</span>
              </span>
              <span className="font-mono text-[12px]">{pdata.bookmarks.length}</span>
            </button>

            {sidebarGroups.map((g) => (
              <div key={g.label} className="mt-3">
                <div className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-[var(--ink-3)] uppercase">
                  {g.label}
                </div>
                <div className="flex flex-col gap-0.5">
                  {g.items.map((it) => {
                    const Icon = it.icon;
                    return (
                      <button
                        key={it.hash}
                        type="button"
                        onClick={() => go(it.hash)}
                        className={cn(
                          'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium cursor-pointer transition-colors',
                          it.active
                            ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                            : 'text-[var(--ink-2)] hover:bg-[var(--surface-tint)]'
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="truncate">{it.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-[var(--border)] px-4 py-3 font-mono text-[11.5px] text-[var(--ink-3)]">
            v{data?.manifest.version || '5.0.0'} · 882 雙聲線音檔
          </div>
        </aside>

        {/* Main Reading Column Shell */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sticky Native Topbar */}
          <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/92 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
            <div className="mx-auto flex w-full max-w-[680px] flex-col gap-2 px-4 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => go('#/home')}
                  className="flex items-center gap-2 min-w-0 cursor-pointer"
                >
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs">
                    <Sparkles className="size-4" />
                  </span>
                  <span className="truncate text-[15px] font-semibold text-[var(--ink)]">FSE 英文手冊</span>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    id="btn-speed"
                    onClick={handleCycleSpeed}
                    aria-label="切換播放語速"
                    className="min-h-[36px] rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-[12.5px] font-semibold text-[var(--ink)] cursor-pointer btn-3d-surface"
                  >
                    {pdata.speed}x
                  </button>
                  <button
                    type="button"
                    id="btn-profile-open"
                    onClick={() => setDrawerOpen(true)}
                    aria-label="切換使用者與外觀"
                    className="inline-flex min-h-[36px] max-w-[132px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] py-1 pr-3 pl-1.5 text-[12.5px] font-semibold text-[var(--ink)] cursor-pointer btn-3d-surface"
                  >
                    <span
                      className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                      style={{ backgroundColor: profile.color }}
                    >
                      {profile.name.slice(0, 1)}
                    </span>
                    <span className="truncate">{profile.name}</span>
                  </button>
                </div>
              </div>

              {/* Clean Inline Single-Line Update Strip (NEVER floats over header!) */}
              <div
                id="update-banner"
                hidden={!updateReady}
                role="status"
                aria-live="polite"
                className="flex items-center justify-between gap-2 rounded-xl bg-[var(--accent)] px-3 py-2 text-[var(--accent-ink)]"
              >
                <span className="truncate text-[12.5px] font-medium whitespace-nowrap">
                  新版教材已就緒，進度會保留
                </span>
                <button
                  type="button"
                  onClick={handleApplyUpdate}
                  className="shrink-0 rounded-full border border-white/40 bg-white/15 px-3 py-1 text-[12px] font-semibold whitespace-nowrap cursor-pointer"
                >
                  立即更新
                </button>
              </div>

              {/* 4-Stage Scaffolding Bar */}
              {showScaffoldBar && (
                <SegmentedTabs
                  layoutGroup="scaffold-top-bar"
                  value={pdata.scaffold}
                  onChange={handleSetScaffold}
                  items={[
                    { id: 'full', label: '全輔助' },
                    { id: 'bilingual', label: '中英' },
                    { id: 'en_only', label: '遮中文' },
                    { id: 'blind', label: '盲測' },
                  ]}
                />
              )}
            </div>
          </header>

          {/* Main Content View */}
          <main className="mx-auto w-full max-w-[680px] flex-1 px-4 pt-4 pb-[calc(88px+env(safe-area-inset-bottom,0px))] lg:pb-14">
            {loadErr ? (
              <div className="rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-soft)] p-4 text-[14px] text-[var(--danger)]">
                教材載入失敗：{loadErr}
              </div>
            ) : !data ? (
              <div className="flex flex-col gap-3 py-6">
                <div className="h-8 w-52 animate-pulse rounded-xl bg-[var(--surface-tint)]" />
                <div className="h-44 w-full animate-pulse rounded-2xl bg-[var(--surface-tint)]" />
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-28 animate-pulse rounded-2xl bg-[var(--surface-tint)]" />
                  <div className="h-28 animate-pulse rounded-2xl bg-[var(--surface-tint)]" />
                </div>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${route.view}-${route.sub}-${route.id}-${route.idx}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                >
                  {route.view === 'home' && (
                    <HomeView
                      data={data}
                      store={store}
                      profile={profile}
                      overallPct={overallPct}
                      onGo={go}
                      onOpenProfile={() => setDrawerOpen(true)}
                      onRemoveBookmark={handleToggleBookmark}
                    />
                  )}
                  {route.view === 'catalog' && <CatalogView data={data} getWeekPct={getWeekPct} onGo={go} />}
                  {route.view === 'industry' && (
                    <IndustryView
                      data={data}
                      bookmarked={isBookmarked(pdata, 'ch_industry')}
                      onToggleBookmark={() =>
                        handleToggleBookmark('ch_industry', '#/industry', '半導體產業地圖', '產業背景')
                      }
                      onGo={go}
                    />
                  )}
                  {route.view === 'phonics' && (
                    <PhonicsView
                      data={data}
                      initialTab={route.sub}
                      bookmarked={isBookmarked(pdata, 'ch_phonics')}
                      onToggleBookmark={() =>
                        handleToggleBookmark('ch_phonics', '#/phonics/syllables', '發音與音節特訓館', '基礎特訓')
                      }
                      onGo={go}
                    />
                  )}
                  {route.view === 'memory' && (
                    <MemoryView
                      data={data}
                      initialTab={route.sub}
                      bookmarked={isBookmarked(pdata, 'ch_memory')}
                      onToggleBookmark={() =>
                        handleToggleBookmark('ch_memory', '#/memory/methods', '科學記單字教學館', '記憶方法')
                      }
                      onGo={go}
                    />
                  )}
                  {route.view === 'grammar' && (
                    <GrammarView
                      data={data}
                      idx={route.idx}
                      scaffold={pdata.scaffold}
                      bookmarked={isBookmarked(pdata, `gram_${route.idx}`)}
                      onToggleBookmark={() => {
                        const l = data.grammar.lessons[Math.min(route.idx, data.grammar.lessons.length - 1)];
                        handleToggleBookmark(`gram_${route.idx}`, `#/grammar/${route.idx}`, `圖解文法：${l.short}`, '圖解文法');
                      }}
                      onGo={go}
                    />
                  )}
                  {route.view === 'office' && (
                    <OfficeView
                      data={data}
                      sub={route.sub}
                      idx={route.idx}
                      scaffold={pdata.scaffold}
                      bookmarked={isBookmarked(pdata, `off_${route.sub}`)}
                      onToggleBookmark={() =>
                        handleToggleBookmark(`off_${route.sub}`, `#/office/${route.sub}`, '辦公室與日常溝通館', '職場口語')
                      }
                      onGo={go}
                    />
                  )}
                  {route.view === 'practice' && (
                    <PracticeView
                      data={data}
                      sub={route.sub}
                      profileData={pdata}
                      onGradeCard={(cardId, rating) => {
                        const res = gradeFlashcardInStore(store, cardId, rating);
                        setStore(res.store);
                        return res.label;
                      }}
                      onResetDue={(cardIds) => {
                        const next = cloneStore(store);
                        const d = getActiveProfile(next).data;
                        for (const cid of cardIds) delete d.srs[cid];
                        saveStore(next);
                        setStore(next);
                      }}
                      onClearMistake={(id) => {
                        const next = cloneStore(store);
                        delete getActiveProfile(next).data.mistakes[id];
                        saveStore(next);
                        setStore(next);
                        toast.success('已移出錯題本');
                      }}
                      onCheckUpdate={handleCheckUpdate}
                      onGo={go}
                    />
                  )}
                  {route.view === 'glossary' && <GlossaryView data={data} onGo={go} />}
                  {route.view === 'week' && (
                    <WeekView
                      data={data}
                      week={data.weekMap[route.id] || data.weeks[0]}
                      sub={route.sub}
                      idx={route.idx}
                      scaffold={pdata.scaffold}
                      profileData={pdata}
                      bookmarked={isBookmarked(pdata, `wk_${route.id}`)}
                      onToggleBookmark={() => {
                        const wk = data.weekMap[route.id] || data.weeks[0];
                        handleToggleBookmark(`wk_${wk.id}`, `#/week/${wk.id}/vocab/0`, `第 ${wk.week} 週：${wk.title}`, '12 週主線');
                      }}
                      onRecordQuiz={(qKey, picked, ok, prompt, rightAnswer, tip) => {
                        const next = touchActivity(store);
                        const d = getActiveProfile(next).data;
                        d.quizDone[qKey] = { picked, ok, at: new Date().toISOString() };
                        if (!ok) {
                          const prevM = d.mistakes[qKey];
                          d.mistakes[qKey] = {
                            id: qKey,
                            prompt,
                            rightAnswer,
                            tip,
                            count: (prevM?.count || 0) + 1,
                            updatedAt: new Date().toISOString(),
                          };
                        } else {
                          delete d.mistakes[qKey];
                        }
                        saveStore(next);
                        setStore(next);
                      }}
                      onGo={go}
                    />
                  )}
                  {route.view === 'interview' && (
                    <InterviewView
                      data={data}
                      idx={route.idx}
                      scaffold={pdata.scaffold}
                      profileData={pdata}
                      bookmarked={isBookmarked(pdata, `iv_${route.idx}`)}
                      onToggleBookmark={() => {
                        const q = data.interview.questions[Math.min(route.idx, data.interview.questions.length - 1)];
                        handleToggleBookmark(`iv_${route.idx}`, `#/interview/${route.idx}`, `一面 ${q.id}：${q.questionZh}`, '外商一面');
                      }}
                      onSaveSlot={(key, val) => {
                        const next = cloneStore(store);
                        getActiveProfile(next).data.customSlots[key] = val;
                        saveStore(next);
                        setStore(next);
                      }}
                      onGo={go}
                    />
                  )}
                  {route.view === 'sop' && (
                    <SopView
                      data={data}
                      idx={route.idx}
                      scaffold={pdata.scaffold}
                      bookmarked={isBookmarked(pdata, `sop_${route.idx}`)}
                      onToggleBookmark={() => {
                        const proc = data.sop.procedures[Math.min(route.idx, data.sop.procedures.length - 1)];
                        handleToggleBookmark(`sop_${route.idx}`, `#/sop/${route.idx}`, `SOP：${proc.shortTitle}`, '英文 SOP');
                      }}
                      onGo={go}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Native 4-Tab Bottom Navigation with Spring layoutId Pill */}
      <nav
        aria-label="主導覽列"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 gap-1 border-t border-[var(--border)] bg-[var(--surface)]/95 px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom,0px))] backdrop-blur-md lg:hidden"
      >
        {(
          [
            { id: 'home', hash: '#/home', label: '主頁', icon: Home, badge: 0 },
            { id: 'learn', hash: '#/catalog', label: '課程館', icon: BookOpen, badge: 0 },
            { id: 'practice', hash: '#/practice/pictures', label: '互動練', icon: Zap, badge: dueCount },
            { id: 'interview', hash: '#/interview/0', label: '面試SOP', icon: Mic, badge: 0 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeNavTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => go(tab.hash)}
              className={cn(
                'relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold cursor-pointer transition-colors',
                active ? 'text-[var(--accent)]' : 'text-[var(--ink-2)]'
              )}
            >
              {active && (
                <motion.span
                  layoutId="bottom-nav-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34, mass: 0.7 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-[var(--accent-soft)]"
                />
              )}
              <Icon className="size-5" />
              <span className="whitespace-nowrap">{tab.label}</span>
              {'badge' in tab && tab.badge > 0 && (
                <span className="absolute top-1 right-2.5 rounded-full bg-[var(--warm)] px-1.5 font-mono text-[10px] font-bold text-white">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Emil Kowalski Vaul Native Drag-to-Dismiss Bottom Sheet Drawer */}
      <ProfileDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        store={store}
        onSelectProfile={(id) => {
          const next = cloneStore(store);
          next.activeProfileId = id;
          saveStore(next);
          setStore(next);
        }}
        onAddProfile={(name) => setStore((s) => addProfileToStore(s, name))}
        onRenameProfile={(id, name) => setStore((s) => renameProfileInStore(s, id, name))}
        onChangeLook={(look: LookId) => {
          const next = cloneStore(store);
          getActiveProfile(next).data.look = look;
          saveStore(next);
          setStore(next);
        }}
      />
    </MotionConfig>
  );
}
