'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Toaster, toast } from 'sonner';
import {
  BookOpen,
  Brain,
  FileCheck2,
  Headphones,
  Home,
  Image as ImageIcon,
  Layers,
  Mail,
  Mic,
  Puzzle,
  Search,
  Volume2,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioEngine } from '@/lib/audio';
import { loadTimestamps } from '@/lib/data';
import { motionTokens, springs } from '@/lib/motion-tokens';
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
import { BeginnerCoachTour } from '@/components/onboarding/BeginnerCoachTour';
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
  if (head === 'phonics') {
    const validSub = ['soundwall', 'elkonin', 'clover', 'hearts', 'traps', 'syllables', 'alphabet'].includes(parts[1])
      ? parts[1]
      : 'soundwall';
    return { view: 'phonics', sub: validSub, id: '', idx: 0 };
  }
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
  const [tourOpen, setTourOpen] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const autoTourCheckedRef = useRef(false);

  const openDrawerFrom = useCallback((el?: HTMLElement | null) => {
    lastTriggerRef.current = el ?? (document.activeElement as HTMLElement | null);
    setDrawerOpen(true);
  }, []);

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

  const loadCurriculum = useCallback(async () => {
    setLoadErr(null);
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

      // Warm up KTV timestamps asynchronously in the background
      void loadTimestamps();
    } catch (err) {
      setLoadErr(String(err));
    }
  }, []);

  useEffect(() => {
    void loadCurriculum();
  }, [loadCurriculum]);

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

  const routeKey = `${route.view}-${route.sub}-${route.id}-${route.idx}`;

  useEffect(() => {
    const onHash = () => {
      audioEngine.stop();
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [routeKey]);

  const go = useCallback((hash: string) => {
    audioEngine.stop();
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute(parseHash(hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const markTourComplete = useCallback(() => {
    setTourOpen(false);
    setStore((prev) => {
      const next = cloneStore(prev);
      getActiveProfile(next).data.tourCompleted = true;
      saveStore(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (autoTourCheckedRef.current || !data) return;
    autoTourCheckedRef.current = true;
    if (route.view === 'home' && !pdata.tourCompleted && !pdata.lastRead) {
      setTourOpen(true);
    }
  }, [data, route.view, pdata.tourCompleted, pdata.lastRead]);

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

  const getPhasePct = useCallback(
    (phaseId: string) => {
      if (!data) return 0;
      const phase = data.roadmap.phases.find((p) => p.id === phaseId);
      if (!phase || !phase.weeks.length) return 0;
      const sum = phase.weeks.reduce((acc, w) => acc + (data.weekMap[w.id] ? getWeekPct(data.weekMap[w.id]) : 0), 0);
      return Math.round(sum / phase.weeks.length);
    },
    [data, getWeekPct]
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
        next = markVisited(next, 'phonics', r.sub || 'soundwall', 5);
        const pct = getChapterPct(getActiveProfile(next).data, 'phonics', 5);
        next = recordLastRead(next, {
          route: `#/phonics/${r.sub || 'soundwall'}`,
          title: '美式自然拼讀 Lab',
          subtitle: '發音牆・Elkonin 推音格・CLOVER 畫弧・愛心字',
          progressPct: pct,
        });
      } else if (r.view === 'memory') {
        next = markVisited(next, 'memory', r.sub || 'methods', 3);
        const pct = getChapterPct(getActiveProfile(next).data, 'memory', 3);
        next = recordLastRead(next, {
          route: `#/memory/${r.sub || 'methods'}`,
          title: '記單字方法與字根樹',
          subtitle: '16 組字根積木、12 組反義詞',
          progressPct: pct,
        });
      } else if (r.view === 'grammar') {
        const idx = Math.min(r.idx, data.grammar.lessons.length - 1);
        const l = data.grammar.lessons[idx];
        next = markVisited(next, 'grammar', l.id, data.grammar.lessons.length);
        const pct = getChapterPct(getActiveProfile(next).data, 'grammar', data.grammar.lessons.length);
        next = recordLastRead(next, {
          route: `#/grammar/${idx}`,
          title: `常用句型｜${l.short}`,
          subtitle: l.title,
          progressPct: pct,
        });
      } else if (r.view === 'office') {
        next = markVisited(next, 'office', r.sub, 4);
        const pct = getChapterPct(getActiveProfile(next).data, 'office', 4);
        next = recordLastRead(next, {
          route: r.sub === 'emails' ? '#/office/emails' : `#/office/${r.sub}/${r.idx}`,
          title: '辦公室與日常英文',
          subtitle: '日常對話、視訊會議、英文信、出差',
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
            subtitle: `${wk.vocab[i].en} · ${wk.vocab[i].zh}`,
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
    toast.success(res.added ? '已加入個人書籤' : '已移除書籤', { id: 'bookmark-toggle' });
  };

  const handleCycleSpeed = () => {
    const speeds = [0.75, 0.9, 1.0];
    const curIdx = speeds.indexOf(pdata.speed);
    const nextSpeed = speeds[(curIdx + 1) % speeds.length] ?? 0.9;
    const next = cloneStore(store);
    getActiveProfile(next).data.speed = nextSpeed;
    saveStore(next);
    setStore(next);
    audioEngine.setSpeed(nextSpeed);
    toast.info(`語速已切換為 ${nextSpeed}x`, { id: 'speed-change' });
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
        toast.info(`偵測到新版教材 v${fresh.version}`, { id: 'update-check' });
      } else {
        toast.success(`目前已是最新版 v${data?.manifest.version || '6.0.0'}`, { id: 'update-check' });
      }
    } catch {
      toast.info('目前為離線模式，連線後自動檢查更新', { id: 'update-check' });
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
      label: '基礎拼讀與口說',
      items: [
        { hash: '#/phonics/soundwall', label: '美式自然拼讀 Lab', icon: Volume2, active: route.view === 'phonics' },
        { hash: '#/memory/methods', label: '字根樹記憶法', icon: Brain, active: route.view === 'memory' },
        { hash: '#/grammar/0', label: '常用句型與排句', icon: Puzzle, active: route.view === 'grammar' },
        { hash: '#/office/office/0', label: '辦公室與日常英文', icon: Mail, active: route.view === 'office' },
      ],
    },
    {
      label: '詞庫與互動實驗室',
      items: [
        { hash: '#/glossary', label: '300 常用詞表', icon: Search, active: route.view === 'glossary' },
        { hash: '#/practice/pictures', label: '3D 看圖認字 (5場景)', icon: ImageIcon, active: route.view === 'practice' && route.sub === 'pictures' },
        { hash: '#/practice/match', label: '詞彙配對挑戰', icon: Zap, active: route.view === 'practice' && route.sub === 'match' },
        { hash: '#/practice/listen', label: '聽音選字', icon: Headphones, active: route.view === 'practice' && route.sub === 'listen' },
        { hash: '#/practice/cards', label: '72 張 3D 滑動閃卡', icon: Layers, active: route.view === 'practice' && route.sub === 'cards' },
      ],
    },
    {
      label: '課程與外商面試',
      items: [
        { hash: '#/industry', label: '半導體產業地圖', icon: Layers, active: route.view === 'industry' },
        { hash: '#/catalog', label: '12 週實戰課程', icon: BookOpen, active: route.view === 'catalog' || route.view === 'week' },
        { hash: '#/interview/0', label: '外商一面 32 題', icon: Mic, active: route.view === 'interview' },
        { hash: '#/sop/0', label: '英文 SOP 6 份', icon: FileCheck2, active: route.view === 'sop' },
      ],
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Toaster
        position="top-center"
        offset={showScaffoldBar && !drawerOpen ? 130 : 68}
        mobileOffset={showScaffoldBar && !drawerOpen ? 130 : 68}
        duration={1800}
        visibleToasts={2}
        theme={pdata.look === 'night' ? 'dark' : 'light'}
        richColors
      />

      <div className="flex min-h-dvh w-full bg-[var(--bg)] text-[var(--ink)]">
        {/* Desktop Book TOC Sidebar */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[276px] lg:shrink-0 lg:flex-col lg:border-r lg:border-[var(--border)] lg:bg-[var(--surface)]">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] p-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-[#FFFFFF]"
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
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              onClick={(e) => openDrawerFrom(e.currentTarget)}
              className="min-h-[44px] shrink-0 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 text-[12px] font-semibold text-[var(--ink)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              切換
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-3" aria-label="教材側邊目錄">
            <button
              type="button"
              onClick={() => go('#/home')}
              className={cn(
                'mb-2 flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-[13.5px] font-semibold cursor-pointer transition-colors',
                route.view === 'home'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--ink-2)] hover:bg-[var(--surface-tint)]'
              )}
            >
              <span className="inline-flex items-center gap-2">
                <Home className="size-4" />
                <span>學習工作室主頁</span>
              </span>
              <span className="font-mono text-[12px] tabular-nums">{pdata.bookmarks.length}</span>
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
                          'flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium cursor-pointer transition-colors',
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

          <div className="border-t border-[var(--border)] px-4 py-3 font-mono text-[11.5px] text-[var(--ink-3)] tabular-nums">
            FabVoice v{data?.manifest.version || '6.0.0'} · 6 位聲線
          </div>
        </aside>

        {/* Main Reading Column Shell */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sticky Native Topbar */}
          <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/92 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
            <div className="mx-auto flex w-full max-w-[740px] flex-col gap-2 px-4 py-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => go('#/home')}
                  className="flex min-h-[44px] items-center gap-2.5 min-w-0 cursor-pointer transition-transform duration-100 ease-out active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-ink)]">
                    <BookOpen className="size-4" />
                  </span>
                  <div className="flex min-w-0 flex-col text-left">
                    <span className="truncate text-[14.5px] font-semibold leading-tight text-[var(--ink)]">
                      FabVoice Studio
                    </span>
                    <span className="truncate text-[11px] leading-tight text-[var(--ink-3)]">
                      FSE 半導體英文手冊
                    </span>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    id="btn-speed"
                    onClick={handleCycleSpeed}
                    aria-label="切換播放語速"
                    className="min-h-[44px] rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 font-mono text-[12.5px] font-semibold text-[var(--ink)] tabular-nums cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
                  >
                    {pdata.speed}x
                  </button>
                  <button
                    type="button"
                    id="btn-profile-open"
                    aria-haspopup="dialog"
                    aria-expanded={drawerOpen}
                    onClick={(e) => openDrawerFrom(e.currentTarget)}
                    aria-label="切換使用者與外觀"
                    className="inline-flex min-h-[44px] max-w-[140px] items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] py-1 pr-3 pl-2 text-[12.5px] font-semibold text-[var(--ink)] cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 lg:hidden"
                  >
                    <span
                      className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-[#FFFFFF]"
                      style={{ backgroundColor: profile.color }}
                    >
                      {profile.name.slice(0, 1)}
                    </span>
                    <span className="truncate">{profile.name}</span>
                  </button>
                </div>
              </div>

              {/* Inline Single-Line Update Strip */}
              <div
                id="update-banner"
                hidden={!updateReady}
                role="status"
                aria-live="polite"
                className="flex items-center justify-between gap-2 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-[var(--accent-ink)]"
              >
                <span className="truncate text-[12.5px] font-medium whitespace-nowrap">
                  新版教材已就緒，進度會保留
                </span>
                <button
                  type="button"
                  onClick={handleApplyUpdate}
                  className="min-h-[44px] shrink-0 rounded-full border border-[var(--accent-ink)]/40 bg-[var(--accent-ink)]/15 px-3.5 text-[12px] font-semibold text-[var(--accent-ink)] whitespace-nowrap cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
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
          <main className="mx-auto w-full max-w-[740px] flex-1 px-4 pt-5 pb-[calc(92px+env(safe-area-inset-bottom,0px))] lg:pb-16">
            {loadErr ? (
              <div className="flex flex-col items-start gap-3 rounded-[20px] border border-[var(--danger-border)] bg-[var(--danger-soft)] p-5 text-[14px] text-[var(--danger)]">
                <div>教材載入失敗：{loadErr}</div>
                <button
                  type="button"
                  onClick={() => void loadCurriculum()}
                  className="min-h-[44px] rounded-xl bg-[var(--danger)] px-4 text-[13.5px] font-semibold text-[var(--danger-ink)] cursor-pointer"
                >
                  重新載入教材
                </button>
              </div>
            ) : !data ? (
              <div className="flex flex-col gap-4 py-6" aria-label="載入教材中">
                <div className="h-8 w-56 rounded-xl bg-[var(--surface-tint)]" />
                <div className="h-52 w-full rounded-[20px] bg-[var(--surface-tint)]" />
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-32 rounded-[20px] bg-[var(--surface-tint)]" />
                  <div className="h-32 rounded-[20px] bg-[var(--surface-tint)]" />
                </div>
              </div>
            ) : (
              <motion.div
                key={routeKey}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: motionTokens.duration.fast }}
              >
                {route.view === 'home' && (
                  <HomeView
                    data={data}
                    store={store}
                    profile={profile}
                    overallPct={overallPct}
                    getPhasePct={getPhasePct}
                    onGo={go}
                    onOpenProfile={() => openDrawerFrom()}
                    onOpenTour={() => setTourOpen(true)}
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
                      handleToggleBookmark('ch_phonics', '#/phonics/soundwall', '美式自然拼讀 Lab', '基礎')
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
                      handleToggleBookmark('ch_memory', '#/memory/methods', '字根樹記憶法', '基礎')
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
                      handleToggleBookmark(`gram_${route.idx}`, `#/grammar/${route.idx}`, `常用句型：${l.short}`, '基礎');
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
                      handleToggleBookmark(`off_${route.sub}`, `#/office/${route.sub}`, '辦公室與日常英文', '基礎')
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
                      toast.success('已移出錯題本', { id: 'mistake-clear' });
                    }}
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
            )}
          </main>
        </div>
      </div>

      {/* Mobile Native 4-Tab Bottom Navigation with Spring layoutId Pill */}
      <nav
        aria-label="主導覽列"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 gap-1 border-t border-[var(--border)] bg-[var(--surface)]/95 px-2 pt-1.5 pb-[calc(10px+env(safe-area-inset-bottom,0px))] backdrop-blur-md lg:hidden"
      >
        {(
          [
            { id: 'home', hash: '#/home', label: '主頁', icon: Home, badge: 0 },
            { id: 'learn', hash: '#/catalog', label: '課程', icon: BookOpen, badge: 0 },
            { id: 'practice', hash: '#/practice/pictures', label: '練習', icon: Zap, badge: dueCount },
            { id: 'interview', hash: '#/interview/0', label: '面試', icon: Mic, badge: 0 },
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
                'relative flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                active ? 'text-[var(--accent)]' : 'text-[var(--ink-2)]'
              )}
            >
              {active && (
                <motion.span
                  layoutId="bottom-nav-pill"
                  transition={springs.snappy}
                  className="absolute inset-0 -z-10 rounded-xl bg-[var(--accent-soft)]"
                />
              )}
              <Icon className="size-5" />
              <span className="whitespace-nowrap">{tab.label}</span>
              {'badge' in tab && tab.badge > 0 && (
                <span className="absolute top-1 right-2.5 rounded-full bg-[var(--warm)] px-1.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--warm-ink)]">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Vaul Native Drag-to-Dismiss Bottom Sheet Drawer */}
      <ProfileDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        store={store}
        returnFocusRef={lastTriggerRef}
        version={data?.manifest.version}
        updatedAt={data?.manifest.updatedAt}
        onCheckUpdate={handleCheckUpdate}
        onReplayTour={() => {
          setDrawerOpen(false);
          setTourOpen(true);
        }}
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

      {/* 3-Step Interactive Beginner Coach Spotlight */}
      <BeginnerCoachTour
        open={tourOpen}
        onClose={markTourComplete}
        onComplete={markTourComplete}
        onGo={(hash) => {
          markTourComplete();
          go(hash);
        }}
      />
    </MotionConfig>
  );
}
