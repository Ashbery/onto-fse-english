import { icons } from './icons.js';
import {
  loadStore,
  saveStore,
  getActiveProfile,
  switchProfile,
  addProfile,
  renameProfile,
  deleteProfile,
  touchActivity,
  getStreakDays,
  recordLastRead,
  markVisited,
  getChapterPct,
  isBookmarked,
  toggleBookmark,
  gradeCard,
  getDueCards,
  formatNextInterval,
  recordMistake,
  clearMistake,
  exportActiveProfileJSON,
  importProfileIntoActive,
  formatRelativeTime,
} from './profiles.js';
import {
  svgIndustryPipeline,
  svgLegoFormula,
  svgEsdLoto,
  svgSensorActuator,
  svgYieldTrap,
  svgOpticalFlow,
  svgSopBlueprint,
} from './diagrams.js';

const SPEEDS = [0.75, 0.85, 1.0];

const DIAGRAMS = {
  industry: svgIndustryPipeline,
  lego: svgLegoFormula,
  esd: svgEsdLoto,
  sensor: svgSensorActuator,
  yield: svgYieldTrap,
  optical: svgOpticalFlow,
  sop: svgSopBlueprint,
};

const app = {
  store: loadStore(),
  route: { view: 'home', weekId: 'w01', tab: 'vocab', idx: 0 },
  listMode: {}, // { vocab: false, frames: false, spoken: false }
  glossaryQuery: '',
  glossaryWeek: 'all',
  ivCat: 'all',
  fcFilter: 'all',
  fcWeek: 'all',
  fcFlipped: false,
  fcLastMsg: '',
  tierByQ: {},
  timers: {},
  data: {
    manifest: null,
    industry: null,
    roadmap: null,
    weeks: [],      // ordered w01..w12 objects
    weekMap: {},    // { w01: obj, ... }
    allVocab: [],   // flat 144 entries with weekId, weekNum, vIdx
    interview: null,
    sop: null,
    flashcards: null,
  },
  audio: {
    el: new Audio(),
    activeId: null,
    loopId: null,
    loopTimer: null,
  },
  swReg: null,
};

app.audio.el.preload = 'auto';

function prof() {
  return getActiveProfile(app.store);
}

function pdata() {
  return prof().data;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg, ms = 2400) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, ms);
}

function applyLookAndControls() {
  const d = pdata();
  const p = prof();
  document.documentElement.setAttribute('data-look', d.look || 'field');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.content = d.look === 'night' ? '#0E151B' : d.look === 'paper' ? '#1D4E7A' : '#0D6E6E';
  }
  const speedBtn = document.getElementById('btn-speed');
  speedBtn.textContent = d.speed === 0.75 ? '0.75x 慢' : d.speed === 0.85 ? '0.85x' : '1.0x';
  app.audio.el.playbackRate = d.speed;
  app.audio.el.preservesPitch = true;
  app.audio.el.webkitPreservesPitch = true;

  const av = document.getElementById('top-avatar');
  av.style.background = p.color;
  av.textContent = p.name.slice(0, 1).toUpperCase();
  document.getElementById('top-username').textContent = p.name;

  document.querySelectorAll('.scaffold-opt').forEach((b) => {
    b.setAttribute('aria-checked', String(b.dataset.scaffold === d.scaffold));
  });
}

// ==========================================
// ROUTER (v3.0 + seamless v2 bookmark redirect)
// ==========================================
function parseHash(hash) {
  const clean = (hash || '#/home').replace(/^#\/?/, '');
  const parts = clean.split('/').filter(Boolean);
  if (!parts.length || parts[0] === 'home') return { view: 'home', weekId: 'w01', tab: 'vocab', idx: 0 };
  if (parts[0] === 'industry') return { view: 'industry', weekId: 'w01', tab: 'vocab', idx: 0 };
  if (parts[0] === 'catalog' || parts[0] === 'roadmap') return { view: 'catalog', weekId: 'w01', tab: 'vocab', idx: 0 };
  if (parts[0] === 'glossary') return { view: 'glossary', weekId: 'w01', tab: 'vocab', idx: 0 };
  if (parts[0] === 'week' && parts[1]) {
    const wkId = /^w\d{2}$/.test(parts[1]) ? parts[1] : 'w01';
    const tab = ['vocab', 'frames', 'spoken', 'quiz'].includes(parts[2]) ? parts[2] : 'vocab';
    return { view: 'week', weekId: wkId, tab, idx: Math.max(0, Number(parts[3] || 0) || 0) };
  }
  if (parts[0] === 'interview') {
    return { view: 'interview', weekId: 'w01', tab: 'vocab', idx: Math.max(0, Number(parts[1] || 0) || 0) };
  }
  if (parts[0] === 'sop') {
    return { view: 'sop', weekId: 'w01', tab: 'vocab', idx: Math.max(0, Number(parts[1] || 0) || 0) };
  }
  if (parts[0] === 'review') {
    return { view: 'review', weekId: 'w01', tab: 'vocab', idx: 0 };
  }
  // Backward compatibility for v2 bookmarks (#/ch/...)
  if (parts[0] === 'ch' && parts[1]) {
    const idx = Math.max(0, Number(parts[2] || 0) || 0);
    if (parts[1] === 'onto') return { view: 'industry', weekId: 'w01', tab: 'vocab', idx: 0 };
    if (parts[1] === 'vocab') return { view: 'week', weekId: 'w01', tab: 'vocab', idx };
    if (parts[1] === 'frames') return { view: 'week', weekId: 'w01', tab: 'frames', idx };
    if (parts[1] === 'rescue') return { view: 'week', weekId: 'w01', tab: 'spoken', idx };
    if (parts[1] === 'quiz') return { view: 'week', weekId: 'w01', tab: 'quiz', idx: 0 };
    if (parts[1] === 'interview') return { view: 'interview', weekId: 'w01', tab: 'vocab', idx };
    if (parts[1] === 'sop') return { view: 'sop', weekId: 'w01', tab: 'vocab', idx };
    if (parts[1] === 'flashcards') return { view: 'review', weekId: 'w01', tab: 'vocab', idx: 0 };
  }
  return { view: 'home', weekId: 'w01', tab: 'vocab', idx: 0 };
}

function go(hashStr) {
  stopAudio();
  if (window.location.hash !== hashStr) {
    window.location.hash = hashStr;
  } else {
    onRouteChange();
  }
}

function onRouteChange() {
  stopAudio();
  app.route = parseHash(window.location.hash);
  if (app.data.manifest) {
    trackReadingProgress();
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function getWeekProgressPct(wk) {
  const d = pdata();
  const total = wk.vocab.length + wk.frames.length + wk.spoken.length + wk.quickCheck.length;
  if (!total) return 0;
  const seen = (d.visitedChapters?.[wk.id]?.seen || []).length;
  const qDone = wk.quickCheck.filter((q) => d.quizDone?.[`${wk.id}_${q.id}`]?.ok).length;
  return Math.min(100, Math.round(((seen + qDone) / total) * 100));
}

function trackReadingProgress() {
  const r = app.route;
  if (r.view === 'industry') {
    markVisited(app.store, 'industry', 'read', 1);
    recordLastRead(app.store, {
      route: '#/industry',
      title: '半導體設備產業全景地圖',
      subtitle: '檢測・量測・微影製程・良率控制四大領域',
      progressPct: 100,
    });
    return;
  }
  if (r.view === 'week') {
    const wk = app.data.weekMap[r.weekId] || app.data.weeks[0];
    if (!wk) return;
    const totalTrack = wk.vocab.length + wk.frames.length + wk.spoken.length;
    if (r.tab === 'vocab') {
      const idx = Math.min(r.idx, wk.vocab.length - 1);
      const v = wk.vocab[idx];
      markVisited(app.store, wk.id, `v_${v.id}`, totalTrack);
      recordLastRead(app.store, {
        route: `#/week/${wk.id}/vocab/${idx}`,
        title: `第 ${wk.week} 週｜詞彙（${idx + 1}/${wk.vocab.length}）`,
        subtitle: `${v.en} — ${v.zh}`,
        progressPct: getWeekProgressPct(wk),
      });
    } else if (r.tab === 'frames') {
      const idx = Math.min(r.idx, wk.frames.length - 1);
      const f = wk.frames[idx];
      markVisited(app.store, wk.id, `f_${f.id}`, totalTrack);
      recordLastRead(app.store, {
        route: `#/week/${wk.id}/frames/${idx}`,
        title: `第 ${wk.week} 週｜積木句骨（${idx + 1}/${wk.frames.length}）`,
        subtitle: f.pattern,
        progressPct: getWeekProgressPct(wk),
      });
    } else if (r.tab === 'spoken') {
      const idx = Math.min(r.idx, wk.spoken.length - 1);
      const s = wk.spoken[idx];
      markVisited(app.store, wk.id, `s_${s.id}`, totalTrack);
      recordLastRead(app.store, {
        route: `#/week/${wk.id}/spoken/${idx}`,
        title: `第 ${wk.week} 週｜實戰口語（${idx + 1}/${wk.spoken.length}）`,
        subtitle: `${s.situation}：${s.en}`,
        progressPct: getWeekProgressPct(wk),
      });
    } else {
      recordLastRead(app.store, {
        route: `#/week/${wk.id}/quiz`,
        title: `第 ${wk.week} 週｜4 題零壓力小測`,
        subtitle: wk.title,
        progressPct: getWeekProgressPct(wk),
      });
    }
    return;
  }
  if (r.view === 'interview') {
    const iv = app.data.interview;
    const idx = Math.min(r.idx, iv.questions.length - 1);
    const q = iv.questions[idx];
    markVisited(app.store, 'interview', q.id, iv.questions.length);
    recordLastRead(app.store, {
      route: `#/interview/${idx}`,
      title: `外商一面 ${q.id}（${idx + 1}/${iv.questions.length}）`,
      subtitle: q.questionEn,
      progressPct: getChapterPct(pdata(), 'interview', iv.questions.length),
    });
    return;
  }
  if (r.view === 'sop') {
    const sop = app.data.sop;
    const idx = Math.min(r.idx, sop.procedures.length - 1);
    const proc = sop.procedures[idx];
    markVisited(app.store, 'sop', proc.id, sop.procedures.length);
    recordLastRead(app.store, {
      route: `#/sop/${idx}`,
      title: `英文 SOP 速讀（${idx + 1}/${sop.procedures.length}）`,
      subtitle: proc.titleZh,
      progressPct: getChapterPct(pdata(), 'sop', sop.procedures.length),
    });
    return;
  }
  if (r.view === 'review') {
    const total = app.data.flashcards.cards.length;
    const due = getDueCards(pdata(), app.data.flashcards.cards).length;
    recordLastRead(app.store, {
      route: '#/review',
      title: `72 張科學閃卡與錯題本`,
      subtitle: `待複習 ${due} 張・已掌握 ${total - due} 張`,
      progressPct: Math.round(((total - due) / total) * 100),
    });
  }
}

// ==========================================
// DUAL-VOICE AUDIO ENGINE (VoxCPM2 MP3 + Web Speech fallback)
// ==========================================
function stopAudio() {
  clearTimeout(app.audio.loopTimer);
  app.audio.loopTimer = null;
  app.audio.loopId = null;
  app.audio.el.pause();
  app.audio.el.currentTime = 0;
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  app.audio.activeId = null;
  syncAudioButtons();
}

function syncAudioButtons() {
  document.querySelectorAll('[data-audio-play]').forEach((btn) => {
    const playing = app.audio.activeId === btn.dataset.audioPlay;
    btn.classList.toggle('playing', playing);
    const ic = btn.querySelector('.a-ic');
    if (ic) ic.innerHTML = playing ? icons.pause(15) : icons.play(15);
  });
  document.querySelectorAll('[data-audio-loop]').forEach((btn) => {
    btn.classList.toggle('active', app.audio.loopId === btn.dataset.audioLoop);
  });
}

function speakFallback(text) {
  if (!('speechSynthesis' in window) || !text) {
    showToast('音檔載入失敗，請確認網路連線');
    stopAudio();
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = pdata().speed;
  u.onend = () => { app.audio.activeId = null; syncAudioButtons(); };
  window.speechSynthesis.speak(u);
}

function playClip(audioId, fallbackText = '', loop = false) {
  const wasSame = app.audio.activeId === audioId && !loop;
  stopAudio();
  if (wasSame) return;

  const speed = pdata().speed;
  app.audio.activeId = audioId;
  if (loop) app.audio.loopId = audioId;
  syncAudioButtons();

  app.audio.el.src = `./audio/mp3/${encodeURIComponent(audioId)}.mp3`;
  app.audio.el.playbackRate = speed;
  app.audio.el.preservesPitch = true;
  app.audio.el.webkitPreservesPitch = true;

  app.audio.el.onended = () => {
    if (app.audio.loopId === audioId) {
      app.audio.loopTimer = setTimeout(() => {
        if (app.audio.loopId === audioId) {
          app.audio.el.currentTime = 0;
          app.audio.el.playbackRate = pdata().speed;
          app.audio.el.play().catch(() => stopAudio());
        }
      }, 1600);
    } else {
      app.audio.activeId = null;
      syncAudioButtons();
    }
  };

  app.audio.el.onerror = () => speakFallback(fallbackText);
  app.audio.el.play().then(() => {
    const d = pdata();
    d.listened[audioId] = (d.listened[audioId] || 0) + 1;
    touchActivity(app.store);
  }).catch(() => speakFallback(fallbackText));
}

function audioControlsHTML(audioId, voice, fallbackText, { showLoop = true, label } = {}) {
  const isInterviewer = voice === 'interviewer_m';
  const btnText = label || (isInterviewer ? '美式男主管發問' : '美式女老師示範');
  return `
    <div class="audio-bar">
      <button class="audio-btn ${isInterviewer ? 'interviewer' : ''}" type="button"
        data-audio-play="${esc(audioId)}" data-fallback="${esc(fallbackText)}">
        <span class="a-ic">${icons.play(15)}</span>
        <span>${esc(btnText)}</span>
      </button>
      ${showLoop ? `
        <button class="loop-btn" type="button"
          data-audio-loop="${esc(audioId)}" data-fallback="${esc(fallbackText)}">
          ${icons.repeat(15)}
          <span>循環跟讀</span>
        </button>` : ''}
    </div>`;
}

function bookmarkBtnHTML(id, route, title, category) {
  const active = isBookmarked(pdata(), id);
  return `
    <button class="icon-btn ${active ? 'bookmarked' : ''}" type="button"
      data-bm-id="${esc(id)}" data-bm-route="${esc(route)}"
      data-bm-title="${esc(title)}" data-bm-cat="${esc(category)}"
      aria-label="${active ? '移除書籤' : '加入書籤'}" title="${active ? '已收藏書籤' : '加入書籤'}">
      ${active ? icons.bookmarkFill(18) : icons.bookmark(18)}
    </button>`;
}

function bilingualBlockHTML({ en, zh, syllables = '', cueZh = '' }) {
  const mode = pdata().scaffold;
  if (mode === 'full') {
    return `
      <div class="en-sentence">${esc(en)}</div>
      ${syllables ? `<div class="syllable-pill">${esc(syllables)}</div>` : ''}
      <div class="zh-line">${esc(zh)}</div>`;
  }
  if (mode === 'bilingual') {
    return `
      <div class="en-sentence">${esc(en)}</div>
      <div class="zh-line">${esc(zh)}</div>`;
  }
  if (mode === 'en_only') {
    return `
      <div class="en-sentence">${esc(en)}</div>
      <div class="veil" data-veil>
        <div class="veil-label">輕點偷看中文意思</div>
        <div class="veil-content"><div class="zh-line">${esc(zh)}</div></div>
      </div>`;
  }
  return `
    ${cueZh ? `<div class="zh-line"><strong>中文提示：</strong>${esc(cueZh)}</div>` : ''}
    <div class="veil" data-veil>
      <div class="veil-label">盲測模式：先聽音或自己唸，再輕點展開中英原文</div>
      <div class="veil-content">
        <div class="en-sentence">${esc(en)}</div>
        ${syllables ? `<div class="syllable-pill">${esc(syllables)}</div>` : ''}
        <div class="zh-line">${esc(zh)}</div>
      </div>
    </div>`;
}

function resolveSlots(text, slots) {
  const d = pdata();
  let out = text;
  for (const s of slots || []) {
    const val = (d.customSlots?.[s.key] || '').trim() || s.defaultVal;
    out = out.replaceAll(`{{${s.key}}}`, val);
  }
  return out;
}

function overallWeeksPct() {
  if (!app.data.weeks.length) return 0;
  const sum = app.data.weeks.reduce((acc, wk) => acc + getWeekProgressPct(wk), 0);
  return Math.round(sum / app.data.weeks.length);
}

// ==========================================
// SIDEBAR (Desktop / iPad Book TOC)
// ==========================================
function renderSidebar() {
  const el = document.getElementById('sidebar');
  if (!el || !app.data.manifest) return;
  const p = prof();
  const d = pdata();
  const r = app.route;

  el.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:14px">
      <div style="display:flex;align-items:center;gap:8px;min-width:0">
        <span class="avatar-dot" style="background:${p.color}">${esc(p.name.slice(0, 1).toUpperCase())}</span>
        <div style="min-width:0">
          <div style="font-weight:700;font-size:0.92rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.name)}</div>
          <div style="font-size:0.74rem;color:var(--ink-3)">${esc(app.store.deviceLabel)}</div>
        </div>
      </div>
      <button class="chip-ctrl" type="button" id="sb-open-profile">切換</button>
    </div>

    <button class="toc-link ${r.view === 'home' ? 'active' : ''}" type="button" data-go="#/home">
      <span>${icons.home(15)} 主頁與書籤</span>
      <span class="mono" style="font-size:0.74rem">${(d.bookmarks || []).length}</span>
    </button>
    <button class="toc-link ${r.view === 'industry' ? 'active' : ''}" type="button" data-go="#/industry">
      <span>${icons.layers(15)} 產業全景地圖</span>
    </button>
    <button class="toc-link ${r.view === 'glossary' ? 'active' : ''}" type="button" data-go="#/glossary">
      <span>${icons.search(15)} 144 詞全書速查</span>
    </button>

    <div class="toc-group">12 週零基礎課程（${overallWeeksPct()}%）</div>
    <button class="toc-link ${r.view === 'catalog' ? 'active' : ''}" type="button" data-go="#/catalog">
      <span>${icons.grid(15)} 全部 12 週總覽</span>
    </button>
    ${app.data.weeks.map((wk) => `
      <button class="toc-link ${r.view === 'week' && r.weekId === wk.id ? 'active' : ''}" type="button" data-go="#/week/${wk.id}/vocab/0">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">W${String(wk.week).padStart(2, '0')} · ${esc(wk.title.slice(0, 11))}</span>
        <span class="mono" style="font-size:0.72rem">${getWeekProgressPct(wk)}%</span>
      </button>`).join('')}

    <div class="toc-group">面試與 SOP 實戰</div>
    <button class="toc-link ${r.view === 'interview' ? 'active' : ''}" type="button" data-go="#/interview/0">
      <span>${icons.mic(15)} 外商一面 32 題</span>
      <span class="mono" style="font-size:0.72rem">${getChapterPct(d, 'interview', app.data.interview.questions.length)}%</span>
    </button>
    <button class="toc-link ${r.view === 'sop' ? 'active' : ''}" type="button" data-go="#/sop/0">
      <span>${icons.shield(15)} 英文 SOP 6 套</span>
      <span class="mono" style="font-size:0.72rem">${getChapterPct(d, 'sop', app.data.sop.procedures.length)}%</span>
    </button>
    <button class="toc-link ${r.view === 'review' ? 'active' : ''}" type="button" data-go="#/review">
      <span>${icons.cards(15)} 72 張科學閃卡</span>
      <span class="mono" style="font-size:0.72rem">${getDueCards(d, app.data.flashcards.cards).length}</span>
    </button>

    <div style="margin-top:auto;padding-top:16px;font-size:0.75rem;color:var(--ink-3)">
      版本 <span class="mono">${esc(app.data.manifest.version)}</span>
    </div>`;
}

// ==========================================
// VIEW 1: HOME (Multi-User + Resume Bookmark + Bookmarks Shelf + 6 Clean Entry Tiles)
// ==========================================
function renderHome() {
  const p = prof();
  const d = pdata();
  const lr = d.lastRead;
  const bms = d.bookmarks || [];
  const totalCards = app.data.flashcards.cards.length;
  const due = getDueCards(d, app.data.flashcards.cards).length;
  const mistakes = Object.keys(d.mistakes || {}).length;
  const streak = getStreakDays(d);

  const tiles = [
    { route: '#/industry', icon: 'layers', warm: false, title: '半導體產業地圖', desc: '4 大設備領域＋各大外商參考與 Fab 縮寫', meta: '圖解 · 約 4 分鐘', pct: getChapterPct(d, 'industry', 1) },
    { route: '#/catalog', icon: 'book', warm: false, title: '12 週零基礎課程', desc: '144 核心詞・25 積木句骨・36 句口語・48 小測', meta: '第 1–12 週全開放', pct: overallWeeksPct() },
    { route: '#/glossary', icon: 'search', warm: false, title: '144 詞全書速查', desc: '中英文即時搜尋・按週篩選・點字聽發音', meta: '隨查隨聽', pct: null },
    { route: '#/interview/0', icon: 'mic', warm: true, title: '外商一面 32 題', desc: '男主管提問＋女老師 Lv.1–3＋私人案例槽', meta: 'Q01–Q32 全收錄', pct: getChapterPct(d, 'interview', app.data.interview.questions.length) },
    { route: '#/sop/0', icon: 'shield', warm: true, title: '英文 SOP 6 套', desc: '四框速讀藍圖＋保護蓋/光學/換板/氣動/電表/裝機', meta: 'A–F＋14 題追問', pct: getChapterPct(d, 'sop', app.data.sop.procedures.length) },
    { route: '#/review', icon: 'cards', warm: true, title: '72 張科學閃卡', desc: 'L1/L2/L3 間隔重複＋自動錯題本＋版本檢查', meta: `待複習 ${due} 張`, pct: Math.round(((totalCards - due) / totalCards) * 100) },
  ];

  return `
    <div class="device-strip">
      <div class="device-strip-left">
        ${icons.device(16)}
        <span class="device-strip-text"><strong>${esc(p.name)}</strong> · ${esc(app.store.deviceLabel)}</span>
      </div>
      <button class="chip-ctrl" type="button" data-open-profile>切換人／外觀</button>
    </div>

    <h1 class="ch-title">半導體設備 FSE 英文實戰手冊</h1>
    <p class="lead">專為幾乎零基礎成人設計的<strong>產業通用</strong> 12 週教材（檢測、量測、微影、製程與自動化設備全適用）：分主題獨立閱讀、雙聲線跟讀，系統自動記住你的進度與書籤。</p>

    <section class="resume-hero" aria-label="繼續上次閱讀">
      <div class="resume-top">
        <span class="tag accent">${icons.bookmarkFill(13)} ${lr ? '上次閱讀書籤' : '零基礎起點'}</span>
        ${lr ? `<span class="mono" style="font-size:0.78rem;color:var(--ink-3)">${esc(formatRelativeTime(lr.updatedAt))}</span>` : '<span class="tag">12 週全開放</span>'}
      </div>
      ${lr ? `
        <h2 class="resume-title">${esc(lr.title)}</h2>
        <p class="resume-sub">${esc(lr.subtitle)}</p>
        <div class="progress-track"><div class="progress-fill" style="width:${lr.progressPct}%"></div></div>
        <button class="btn-primary" type="button" data-go="${esc(lr.route)}">
          繼續上次的進度（${lr.progressPct}%） ${icons.arrowRight(17)}
        </button>
      ` : `
        <h2 class="resume-title">先看懂半導體設備業四大領域，再從第 1 週起步</h2>
        <p class="resume-sub">還沒開始讀任何章節。點下方按鈕從產業地圖起跑，系統會自動替「${esc(p.name)}」記錄書籤與進度。</p>
        <button class="btn-primary" type="button" data-go="#/industry">
          開始閱讀（免背文法） ${icons.arrowRight(17)}
        </button>
      `}
    </section>

    <div class="quiet-stats" aria-label="學習摘要">
      <div class="qs-item">
        <span class="qs-num mono">${streak}</span>
        <span class="qs-lbl">練習天數</span>
      </div>
      <div class="qs-item">
        <span class="qs-num mono">${bms.length}</span>
        <span class="qs-lbl">已存書籤</span>
      </div>
      <div class="qs-item">
        <span class="qs-num mono">${due}</span>
        <span class="qs-lbl">待複習閃卡</span>
      </div>
      <div class="qs-item">
        <span class="qs-num mono">${mistakes}</span>
        <span class="qs-lbl">錯題待清零</span>
      </div>
    </div>

    <div class="row-between" style="margin-bottom:10px">
      <h2 class="sec-title" style="margin:0">我的書籤收藏</h2>
      <span style="font-size:0.8rem;color:var(--ink-3)">在任一單字、題目或 SOP 點右上書籤加入</span>
    </div>
    ${bms.length ? `
      <div class="bm-list">
        ${bms.map((b) => `
          <div class="bm-row">
            <button class="bm-go" type="button" data-go="${esc(b.route)}">
              <div class="bm-cat">${esc(b.category)}</div>
              <div class="bm-title">${esc(b.title)}</div>
            </button>
            <button class="icon-btn bookmarked" type="button"
              data-bm-id="${esc(b.id)}" data-bm-route="${esc(b.route)}"
              data-bm-title="${esc(b.title)}" data-bm-cat="${esc(b.category)}"
              aria-label="移除書籤">
              ${icons.bookmarkFill(16)}
            </button>
          </div>`).join('')}
      </div>
    ` : `
      <div class="plain-words" style="margin-top:0;margin-bottom:24px">
        目前還沒有收藏書籤。唸到容易卡住的專業詞、句骨、面試陷阱題或 SOP 時，按一下右上角的<strong>書籤圖示</strong>，就會固定出現在這裡方便隨時複習。
      </div>
    `}

    <h2 class="sec-title" style="margin-top:4px">教材六大入口</h2>
    <div class="topic-grid">
      ${tiles.map((t) => `
        <button class="topic-tile" type="button" data-go="${t.route}">
          <div>
            <div class="topic-tile-top">
              <span class="topic-ic ${t.warm ? 'warm' : ''}">${icons[t.icon](18)}</span>
              ${t.pct != null ? `<span class="mono" style="font-size:0.75rem;color:var(--ink-3)">${t.pct}%</span>` : '<span class="tag">速查</span>'}
            </div>
            <div class="topic-name" style="margin-top:10px">${esc(t.title)}</div>
            <div class="topic-desc" style="margin-top:4px">${esc(t.desc)}</div>
          </div>
          <div class="topic-foot">
            <span>${esc(t.meta)}</span>
            <span>${icons.arrowRight(14)}</span>
          </div>
        </button>`).join('')}
    </div>`;
}

// ==========================================
// VIEW 2: INDUSTRY MAP (Generalized Semiconductor Equipment Landscape)
// ==========================================
function renderIndustry() {
  const ind = app.data.industry;
  const mode = pdata().scaffold;
  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        ${bookmarkBtnHTML('ch_industry', '#/industry', '半導體設備產業全景地圖', '產業基礎')}
      </div>
    </div>

    <h1 class="ch-title">${esc(ind.title)}</h1>
    <div class="one-line-box">
      <span class="one-line-tag">一句話看懂</span>
      ${esc(ind.oneLine)}
    </div>

    ${svgIndustryPipeline()}

    ${ind.domains.map((dom, i) => `
      <section class="focus-stage">
        <div class="row-between">
          <h2 style="margin:0;font-size:1.1rem">${i + 1}. ${esc(dom.category)}</h2>
        </div>
        <div style="font-size:0.82rem;color:var(--accent);font-weight:600;margin-top:4px">${esc(dom.examples)}</div>
        ${mode === 'full' ? `<div class="syllable-pill">${esc(dom.syllables)}</div>` : ''}
        <p class="zh-line" style="margin-top:10px">${esc(dom.zh)}</p>
        <div class="plain-words"><strong>白話比喻：</strong>${esc(dom.analogy)}</div>
        ${bilingualBlockHTML({ en: dom.spokenEn, zh: dom.spokenZh, cueZh: dom.zh })}
        ${audioControlsHTML(dom.audioId, 'teacher_f', dom.spokenEn)}
      </section>`).join('')}

    <h2 class="sec-title">主要外商半導體設備商參考（通用對照）</h2>
    <section class="focus-stage">
      <div class="ref-list">
        ${ind.referenceVendors.map((rv) => `
          <div class="ref-row">
            <div class="ref-key">${esc(rv.vendor)}</div>
            <div class="ref-val">${esc(rv.focus)}</div>
          </div>`).join('')}
      </div>
    </section>

    <h2 class="sec-title">晶圓廠與設備業必認高頻縮寫</h2>
    <section class="focus-stage">
      <div class="ref-list">
        ${ind.fabGlossary.map((fg) => `
          <div class="ref-row">
            <div class="ref-key mono">${esc(fg.term)}</div>
            <div class="ref-val">${esc(fg.zh)}</div>
          </div>`).join('')}
      </div>
    </section>

    <footer class="chapter-footer">
      <button class="ch-foot-btn" type="button" data-go="#/home">
        <span class="ch-foot-k">返回</span>
        <span class="ch-foot-v">主頁書籤中心</span>
      </button>
      <button class="ch-foot-btn next" type="button" data-go="#/week/w01/vocab/0">
        <span class="ch-foot-k">下一步</span>
        <span class="ch-foot-v">第 1 週：核心詞起步</span>
      </button>
    </footer>`;
}

// ==========================================
// VIEW 3: 12-WEEK CURRICULUM CATALOG
// ==========================================
function renderCatalog() {
  const roadmap = app.data.roadmap;
  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/glossary">${icons.search(14)} 144 詞速查</button>
      </div>
    </div>

    <h1 class="ch-title">12 週零基礎完整課程目錄</h1>
    <p class="lead">從幾乎零基礎（Pre-A1）循序漸進到外商全英實戰：每一週都拆成「12 詞專注 → 積木句骨 → 實戰口語 → 4 題解析小測」，零文字牆壓力。</p>

    ${roadmap.phases.map((p, pi) => `
      <section class="focus-stage">
        <div class="row-between">
          <h2 style="margin:0;font-size:1.06rem">${esc(p.name)}</h2>
          <span class="tag ${pi === 0 ? 'accent' : ''}">${esc(p.level)}</span>
        </div>
        <p class="zh-line" style="font-size:0.86rem;margin:6px 0 10px">${esc(p.goal)}</p>

        ${p.weeks.map((wmeta) => {
          const wk = app.data.weekMap[wmeta.id];
          const pct = wk ? getWeekProgressPct(wk) : 0;
          return `
            <button class="week-row" type="button" data-go="#/week/${wmeta.id}/vocab/0">
              <div style="min-width:0;flex:1">
                <div style="font-weight:700;font-size:0.95rem;color:var(--ink)">第 ${wmeta.week} 週｜${esc(wmeta.title)}</div>
                <div style="font-size:0.83rem;color:var(--ink-2);margin-top:3px;line-height:1.5">${esc(wmeta.summary)}</div>
                <div style="font-size:0.76rem;color:var(--ink-3);margin-top:4px" class="mono">約 ${wmeta.minutes} 分鐘 · 12 詞 + 句骨 + 口語 + 4 題小測</div>
              </div>
              <span class="tag ${pct === 100 ? 'ok' : pct > 0 ? 'accent' : ''} mono" style="flex-shrink:0">${pct}%</span>
            </button>`;
        }).join('')}
      </section>`).join('')}

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px">
      <button class="btn-secondary" type="button" data-go="#/interview/0">${icons.mic(16)} 外商一面 32 題</button>
      <button class="btn-secondary" type="button" data-go="#/sop/0">${icons.shield(16)} 英文 SOP 6 套</button>
    </div>`;
}

// ==========================================
// VIEW 4: WEEK READER (All 12 Weeks — Focused 1-at-a-Time + 4 Sub-tabs + SVG Diagram)
// ==========================================
function renderWeek(weekId, tab, rawIdx) {
  const wk = app.data.weekMap[weekId] || app.data.weeks[0];
  const wkIndex = app.data.weeks.findIndex((x) => x.id === wk.id);
  const prevWk = app.data.weeks[wkIndex - 1];
  const nextWk = app.data.weeks[wkIndex + 1];
  const mode = pdata().scaffold;
  const diagramFn = wk.diagram ? DIAGRAMS[wk.diagram] : null;

  let bodyHTML = '';
  let bmHTML = '';
  let listToggleHTML = '';

  if (tab === 'vocab') {
    const vocab = wk.vocab;
    const idx = Math.max(0, Math.min(rawIdx, vocab.length - 1));
    const v = vocab[idx];
    const isList = !!app.listMode.vocab;
    bmHTML = !isList ? bookmarkBtnHTML(`${wk.id}_${v.id}`, `#/week/${wk.id}/vocab/${idx}`, `W${wk.week} ${v.en}（${v.zh}）`, `第 ${wk.week} 週詞彙`) : '';
    listToggleHTML = `
      <button class="chip-ctrl" type="button" data-toggle-list="vocab">
        ${isList ? icons.book(14) + ' 單詞專注' : icons.list(14) + ' 全部 12 詞'}
      </button>`;

    bodyHTML = isList ? `
      <section class="focus-stage" style="padding:8px 16px">
        ${vocab.map((item, i) => `
          <button class="mini-list-row" type="button" data-pick-week-item="${wk.id}" data-tab="vocab" data-idx="${i}">
            <div style="min-width:0">
              <div style="font-weight:700;font-size:1.02rem">${i + 1}. ${esc(item.en)}</div>
              <div style="font-size:0.83rem;color:var(--ink-2)">${esc(item.syllables)} · ${esc(item.zh)}</div>
            </div>
            <span class="tag ${isBookmarked(pdata(), `${wk.id}_${item.id}`) ? 'warm' : ''}">${isBookmarked(pdata(), `${wk.id}_${item.id}`) ? '已書籤' : '進入'}</span>
          </button>`).join('')}
      </section>
    ` : `
      <div class="progress-track"><div class="progress-fill" style="width:${Math.round(((idx + 1) / vocab.length) * 100)}%"></div></div>

      <article class="focus-stage">
        <div class="row-between">
          <span class="tag accent mono">第 ${idx + 1} / ${vocab.length} 詞</span>
          <span style="font-size:0.78rem;color:var(--ink-3)">按右上書籤可收藏回主頁</span>
        </div>

        <div style="margin-top:12px">
          <div class="en-word">${mode === 'blind' ? `盲測單字 #${idx + 1}` : esc(v.en)}</div>
          ${mode === 'full' ? `<div class="syllable-pill">${esc(v.syllables)}</div>` : ''}
        </div>

        ${mode === 'full' || mode === 'bilingual'
          ? `<div class="zh-line" style="font-size:1.08rem;color:var(--ink);font-weight:600;margin-top:10px">${esc(v.zh)}</div>`
          : `<div class="veil" data-veil>
               <div class="veil-label">${mode === 'blind' ? '盲測：先聽音唸出來，再點此對照拼字與中文' : '輕點看中文意思'}</div>
               <div class="veil-content">
                 <div class="en-sentence"><strong>${esc(v.en)}</strong> · ${esc(v.syllables)}</div>
                 <div class="zh-line">${esc(v.zh)}</div>
               </div>
             </div>`}

        ${audioControlsHTML(v.audioWord, 'teacher_f', v.en, { label: '聽單字（清晰唸兩遍）' })}

        <div class="plain-words">
          <strong>發音嘴型：</strong>${esc(v.mouthTip)}<br />
          <strong>現場比喻：</strong>${esc(v.analogy)}
        </div>

        <details class="deep-box" open>
          <summary>
            <span>放進真實現場例句怎麼唸</span>
            <span class="chev">${icons.chevron(18)}</span>
          </summary>
          ${bilingualBlockHTML({ en: v.exampleEn, zh: v.exampleZh, cueZh: v.exampleZh })}
          ${audioControlsHTML(v.audioEx, 'teacher_f', v.exampleEn, { label: '跟讀實戰例句' })}
          <div class="gloss-row">
            ${(v.gloss || []).map((g) => `<span class="gloss-chip"><span>${esc(g.en)}</span><span class="g-zh">${esc(g.zh)}</span></span>`).join('')}
          </div>
        </details>
      </article>

      <div class="stepper-bar">
        <button class="step-nav-btn" type="button" data-go="#/week/${wk.id}/vocab/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>
          ${icons.arrowLeft(16)} 上一詞
        </button>
        <span class="step-counter mono">${idx + 1} / ${vocab.length}</span>
        ${idx < vocab.length - 1
          ? `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/vocab/${idx + 1}">下一詞 ${icons.arrowRight(16)}</button>`
          : `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/frames/0">練習本週句骨 ${icons.arrowRight(16)}</button>`}
      </div>`;
  } else if (tab === 'frames') {
    const frames = wk.frames;
    const idx = Math.max(0, Math.min(rawIdx, frames.length - 1));
    const f = frames[idx];
    const styledPattern = esc(f.pattern).replace(/\[([^\]]+)\]/g, '<span class="slot-chip">[$1]</span>');
    bmHTML = bookmarkBtnHTML(`${wk.id}_${f.id}`, `#/week/${wk.id}/frames/${idx}`, `W${wk.week} 句骨：${f.pattern}`, `第 ${wk.week} 週句骨`);

    bodyHTML = `
      ${idx === 0 && diagramFn ? diagramFn() : ''}
      <article class="focus-stage">
        <span class="tag accent mono">積木句骨 ${idx + 1} / ${frames.length}</span>
        <div class="en-sentence" style="font-size:1.18rem;font-weight:700;margin-top:12px">${styledPattern}</div>
        <div class="zh-line">${esc(f.zh)}</div>
        <div class="plain-words"><strong>為什麼必背：</strong>${esc(f.whyItWorks)}</div>

        <hr class="divider" />
        <div style="font-size:0.84rem;font-weight:700;color:var(--ink-2);margin-bottom:8px">現場套用示範（點擊跟讀）</div>
        ${f.examples.map((ex, ei) => `
          <div style="${ei > 0 ? 'padding-top:14px;margin-top:14px;border-top:1px solid var(--border)' : ''}">
            ${bilingualBlockHTML({ en: ex.en, zh: ex.zh, cueZh: ex.zh })}
            ${audioControlsHTML(ex.audioId, 'teacher_f', ex.en, { label: `跟讀套用句 ${ei + 1}` })}
          </div>`).join('')}
      </article>

      <div class="stepper-bar">
        <button class="step-nav-btn" type="button" data-go="#/week/${wk.id}/frames/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>
          ${icons.arrowLeft(16)} 上一條
        </button>
        <span class="step-counter mono">${idx + 1} / ${frames.length}</span>
        ${idx < frames.length - 1
          ? `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/frames/${idx + 1}">下一條 ${icons.arrowRight(16)}</button>`
          : `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/spoken/0">練習本週口語 ${icons.arrowRight(16)}</button>`}
      </div>`;
  } else if (tab === 'spoken') {
    const list = wk.spoken;
    const idx = Math.max(0, Math.min(rawIdx, list.length - 1));
    const s = list[idx];
    bmHTML = bookmarkBtnHTML(`${wk.id}_${s.id}`, `#/week/${wk.id}/spoken/${idx}`, `W${wk.week} ${s.situation}：${s.en}`, `第 ${wk.week} 週口語`);

    bodyHTML = `
      <article class="focus-stage">
        <div class="row-between">
          <span class="tag accent">${esc(s.situation)}</span>
          <span class="mono" style="font-size:0.82rem;color:var(--ink-3)">${idx + 1} / ${list.length}</span>
        </div>
        <div style="margin-top:12px">
          ${bilingualBlockHTML({ en: s.en, zh: s.zh, syllables: s.syllables, cueZh: s.situation + '：' + s.zh })}
        </div>
        ${audioControlsHTML(s.audioId, 'teacher_f', s.en, { label: '女老師帶唸口語' })}
        <div class="plain-words"><strong>使用時機：</strong>${esc(s.tip)}</div>
      </article>

      <div class="stepper-bar">
        <button class="step-nav-btn" type="button" data-go="#/week/${wk.id}/spoken/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>
          ${icons.arrowLeft(16)} 上一句
        </button>
        <span class="step-counter mono">${idx + 1} / ${list.length}</span>
        ${idx < list.length - 1
          ? `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/spoken/${idx + 1}">下一句 ${icons.arrowRight(16)}</button>`
          : `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/quiz">做本週 4 題小測 ${icons.arrowRight(16)}</button>`}
      </div>`;
  } else {
    const qs = wk.quickCheck;
    const d = pdata();
    const letters = ['A', 'B', 'C', 'D'];
    const solved = qs.filter((q) => d.quizDone?.[`${wk.id}_${q.id}`]?.ok).length;
    bodyHTML = `
      <div class="row-between" style="margin-bottom:10px">
        <span style="font-size:0.88rem;color:var(--ink-2)">答錯絕不扣分，自動收進「${esc(prof().name)}」的錯題本</span>
        <span class="tag ok mono">已答對 ${solved} / ${qs.length}</span>
      </div>
      ${qs.map((q, qi) => {
        const rec = d.quizDone?.[`${wk.id}_${q.id}`];
        return `
          <article class="focus-stage">
            <div class="row-between">
              <span class="tag accent mono">第 ${qi + 1} 題</span>
              <span class="tag">${esc(q.topicTag)}</span>
            </div>
            <p style="font-weight:700;font-size:1.0rem;margin:10px 0 6px">${esc(q.prompt)}</p>
            ${q.options.map((opt, oi) => {
              let cls = 'quiz-opt';
              if (rec && rec.picked === oi) cls += oi === q.correct ? ' correct' : ' wrong';
              else if (rec && rec.ok && oi === q.correct) cls += ' correct';
              return `
                <button class="${cls}" type="button" data-quiz-week="${wk.id}" data-quiz-pick="${q.id}" data-opt="${oi}">
                  <span class="quiz-letter mono">${letters[oi] || oi + 1}</span>
                  <span>${esc(opt.text)}</span>
                </button>`;
            }).join('')}
            ${rec ? `
              <div class="${rec.ok ? 'callout-ok' : 'callout-warn'}" style="margin-bottom:0">
                <strong>${rec.ok ? '答對了！' : '已收進錯題本，看白話解析：'}</strong>
                ${esc(q.options[rec.picked].explain)}
              </div>` : ''}
          </article>`;
      }).join('')}`;
  }

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 12 週目錄</button>
      <div class="ch-nav-right">
        ${listToggleHTML}
        ${bmHTML}
      </div>
    </div>

    <div class="pill-scroll" aria-label="快速切換週次">
      ${app.data.weeks.map((w) => `
        <button class="scroll-pill ${w.id === wk.id ? 'active' : ''}" type="button" data-go="#/week/${w.id}/vocab/0">
          第 ${w.week} 週
        </button>`).join('')}
    </div>

    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
      <span class="tag accent">${esc(wk.phase)}</span>
      <span class="tag mono">約 ${wk.estimatedMinutes} 分鐘</span>
    </div>
    <h1 class="ch-title">第 ${wk.week} 週｜${esc(wk.title)}</h1>
    <div class="one-line-box">
      <span class="one-line-tag">本週目標</span>
      ${esc(wk.oneLine)}
    </div>

    ${tab === 'vocab' && rawIdx === 0 && !app.listMode.vocab && diagramFn ? diagramFn() : ''}

    <div class="subtab-bar" role="tablist" aria-label="本週學習區塊">
      <button class="subtab-btn ${tab === 'vocab' ? 'active' : ''}" type="button" data-go="#/week/${wk.id}/vocab/0">12 詞彙</button>
      <button class="subtab-btn ${tab === 'frames' ? 'active' : ''}" type="button" data-go="#/week/${wk.id}/frames/0">句骨 (${wk.frames.length})</button>
      <button class="subtab-btn ${tab === 'spoken' ? 'active' : ''}" type="button" data-go="#/week/${wk.id}/spoken/0">口語 (${wk.spoken.length})</button>
      <button class="subtab-btn ${tab === 'quiz' ? 'active' : ''}" type="button" data-go="#/week/${wk.id}/quiz">小測 (${wk.quickCheck.length})</button>
    </div>

    ${bodyHTML}

    <footer class="chapter-footer" aria-label="週次前後切換">
      ${prevWk ? `
        <button class="ch-foot-btn" type="button" data-go="#/week/${prevWk.id}/vocab/0">
          <span class="ch-foot-k">上一週</span>
          <span class="ch-foot-v">第 ${prevWk.week} 週｜${esc(prevWk.title.slice(0, 12))}</span>
        </button>` : `
        <button class="ch-foot-btn" type="button" data-go="#/industry">
          <span class="ch-foot-k">上一篇</span>
          <span class="ch-foot-v">半導體產業地圖</span>
        </button>`}
      ${nextWk ? `
        <button class="ch-foot-btn next" type="button" data-go="#/week/${nextWk.id}/vocab/0">
          <span class="ch-foot-k">下一週</span>
          <span class="ch-foot-v">第 ${nextWk.week} 週｜${esc(nextWk.title.slice(0, 12))}</span>
        </button>` : `
        <button class="ch-foot-btn next" type="button" data-go="#/interview/0">
          <span class="ch-foot-k">進入總驗收</span>
          <span class="ch-foot-v">外商一面 32 題</span>
        </button>`}
    </footer>`;
}

// ==========================================
// VIEW 5: 144-WORD INDUSTRY GLOSSARY SEARCH
// ==========================================
function renderGlossaryResultsHTML() {
  const q = app.glossaryQuery.trim().toLowerCase();
  const wkFilter = app.glossaryWeek;
  const list = app.data.allVocab.filter((item) => {
    if (wkFilter !== 'all' && item.weekId !== wkFilter) return false;
    if (!q) return true;
    return (
      item.en.toLowerCase().includes(q) ||
      item.zh.toLowerCase().includes(q) ||
      item.syllables.toLowerCase().includes(q) ||
      item.analogy.toLowerCase().includes(q)
    );
  });

  if (!list.length) {
    return `<div class="plain-words">找不到符合「${esc(app.glossaryQuery)}」的詞彙，試試改搜英文片段（如 torque、yield、valve）或中文關鍵字。</div>`;
  }

  return `
    <div style="font-size:0.84rem;color:var(--ink-2);margin-bottom:8px">符合 <strong>${list.length}</strong> / ${app.data.allVocab.length} 個核心詞（點擊喇叭立刻聽發音，點右側進入專注卡）</div>
    <section class="focus-stage" style="padding:6px 14px">
      ${list.map((v) => `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid var(--border)">
          <button class="icon-btn" type="button" data-audio-play="${esc(v.audioWord)}" data-fallback="${esc(v.en)}" aria-label="播放 ${esc(v.en)}">
            <span class="a-ic">${icons.play(15)}</span>
          </button>
          <button style="flex:1;min-width:0;border:none;background:transparent;text-align:start;padding:0;cursor:pointer" type="button" data-go="#/week/${v.weekId}/vocab/${v.vIdx}">
            <div style="font-weight:700;font-size:1.0rem;color:var(--ink)">${esc(v.en)} <span class="mono" style="font-size:0.75rem;color:var(--ink-3)">W${v.weekNum}</span></div>
            <div style="font-size:0.82rem;color:var(--accent);font-weight:600">${esc(v.syllables)}</div>
            <div style="font-size:0.86rem;color:var(--ink-2)">${esc(v.zh)}</div>
          </button>
          <button class="chip-ctrl" type="button" data-go="#/week/${v.weekId}/vocab/${v.vIdx}">詳細</button>
        </div>`).join('')}
    </section>`;
}

function renderGlossary() {
  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/catalog">回 12 週目錄</button>
      </div>
    </div>

    <h1 class="ch-title">144 核心詞全書即時速查</h1>
    <p class="lead">進無塵室、讀英文手冊或面試前臨時忘記某個詞怎麼唸？輸入中英文立刻查音節、白話意思並直接播女老師發音。</p>

    <div class="search-row">
      <div class="search-box">
        <span class="search-ic">${icons.search(17)}</span>
        <input id="glossary-search" class="search-input" type="search" value="${esc(app.glossaryQuery)}"
          placeholder="搜尋英文或中文（例如 torque、良率、電磁閥）" autocomplete="off" />
      </div>
      <select id="glossary-week" class="field-select" aria-label="依週次篩選">
        <option value="all" ${app.glossaryWeek === 'all' ? 'selected' : ''}>全部 12 週</option>
        ${app.data.weeks.map((wk) => `
          <option value="${wk.id}" ${app.glossaryWeek === wk.id ? 'selected' : ''}>第 ${wk.week} 週</option>`).join('')}
      </select>
    </div>

    <div id="glossary-results">${renderGlossaryResultsHTML()}</div>`;
}

// ==========================================
// VIEW 6: INTERVIEW 32-QUESTION STUDIO (5 Categories + Focused 1-Q Stage)
// ==========================================
function renderInterview(rawIdx) {
  const iv = app.data.interview;
  const allQs = iv.questions;
  const idx = Math.max(0, Math.min(rawIdx, allQs.length - 1));
  const q = allQs[idx];

  const catFiltered = app.ivCat === 'all'
    ? allQs.map((item, i) => ({ item, globalIdx: i }))
    : allQs.map((item, i) => ({ item, globalIdx: i })).filter((x) => x.item.category === app.ivCat);

  const curLv = app.tierByQ[q.id] || 1;
  const lvObj = q.levels.find((l) => l.lv === curLv) || q.levels[0];
  const renderedEn = resolveSlots(lvObj.en, q.customSlots);
  const tm = app.timers[q.id];
  const remain = tm ? tm.remain : q.targetSeconds;
  const running = !!(tm && tm.handle);
  const diagramFn = q.diagram ? DIAGRAMS[q.diagram] : null;

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/sop/0">切換英文 SOP</button>
        ${bookmarkBtnHTML(`iv_${q.id}`, `#/interview/${idx}`, `${q.id}：${q.questionZh}`, '外商一面 32 題')}
      </div>
    </div>

    <h1 class="ch-title">外商一面 32 題三階演練</h1>

    <div class="pill-scroll" aria-label="面試題分類">
      <button class="scroll-pill ${app.ivCat === 'all' ? 'active' : ''}" type="button" data-iv-cat="all">全部 32 題</button>
      ${iv.categories.map((c) => `
        <button class="scroll-pill ${app.ivCat === c.id ? 'active' : ''}" type="button" data-iv-cat="${c.id}">
          ${esc(c.name)} (${esc(c.range)})
        </button>`).join('')}
    </div>

    <div class="pill-scroll" aria-label="選擇題號">
      ${catFiltered.map(({ item, globalIdx }) => `
        <button class="scroll-pill mono ${item.isTrap ? 'trap' : ''} ${globalIdx === idx ? 'active' : ''}" type="button" data-go="#/interview/${globalIdx}">
          ${esc(item.id)}${item.isTrap ? ' 陷阱' : ''}
        </button>`).join('')}
    </div>

    ${diagramFn ? diagramFn() : ''}

    <article class="focus-stage">
      <div class="row-between">
        <span class="tag ${q.isTrap ? 'trap' : 'accent'} mono">${esc(q.id)} · ${esc(q.badge)}</span>
        <span class="tag mono">目標 ${q.targetSeconds}s</span>
      </div>

      <h2 style="margin:12px 0 4px;font-size:1.16rem;line-height:1.38">${esc(q.questionEn)}</h2>
      <div class="zh-line">${esc(q.questionZh)}</div>
      ${audioControlsHTML(q.questionAudio, 'interviewer_m', q.questionEn, { showLoop: false, label: '美式男主管提問' })}

      <hr class="divider" />
      <div style="font-size:0.84rem;font-weight:700;color:var(--ink-2)">選擇你的練習階級（零基礎先從 Lv.1 起步）</div>
      <div class="tier-bar" role="tablist">
        ${q.levels.map((l) => `
          <button class="tier-btn ${l.lv === curLv ? 'active' : ''}" type="button"
            data-tier-q="${esc(q.id)}" data-tier-lv="${l.lv}">
            Lv.${l.lv} ${l.lv === 1 ? '救命版' : l.lv === 2 ? '標準版' : '完整版'}
          </button>`).join('')}
      </div>

      <div style="font-size:0.84rem;color:var(--accent);font-weight:600;margin-bottom:6px">
        ${esc(lvObj.name)} — ${esc(lvObj.desc)}
      </div>

      ${bilingualBlockHTML({ en: renderedEn, zh: lvObj.zh, cueZh: lvObj.zh })}
      ${audioControlsHTML(lvObj.audio, 'teacher_f', renderedEn, { label: `女老師示範 Lv.${curLv}` })}

      <div class="timer-row">
        <div>
          <div style="font-size:0.78rem;color:var(--ink-2)">口說倒數計時器</div>
          <div class="timer-val mono" id="timer-val-${esc(q.id)}">${remain} 秒</div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn-secondary" style="min-height:40px;padding:0 12px" type="button" data-timer-toggle="${esc(q.id)}" data-timer-sec="${q.targetSeconds}">
            ${icons.timer(16)} ${running ? '暫停' : '開始計時'}
          </button>
          <button class="btn-secondary" style="min-height:40px;padding:0 10px" type="button" data-timer-reset="${esc(q.id)}" data-timer-sec="${q.targetSeconds}">重設</button>
        </div>
      </div>

      <div class="${q.isTrap ? 'callout-danger' : 'callout-warn'}">
        <strong>${q.isTrap ? '面試陷阱警示：' : '主管追問提醒：'}</strong>${esc(q.tip)}
      </div>

      <details class="deep-box">
        <summary>
          <span>單字小抄${q.customSlots?.length ? ' ＋ 自訂本機私人案例槽（僅存本機）' : ''}</span>
          <span class="chev">${icons.chevron(18)}</span>
        </summary>
        <div class="gloss-row">
          ${q.gloss.map((g) => `<span class="gloss-chip"><span>${esc(g.en)}</span><span class="g-zh">${esc(g.zh)}</span></span>`).join('')}
        </div>
        ${q.customSlots?.length ? `
          <hr class="divider" />
          <p class="zh-line" style="font-size:0.84rem">${icons.lock(14)} 填寫「${esc(prof().name)}」的專屬面試資訊（只存在這台裝置，絕不上傳網路）：</p>
          ${q.customSlots.map((s) => `
            <label style="display:block;font-size:0.84rem;font-weight:600">${esc(s.label)}</label>
            <input class="field-input" type="text" data-slot-key="${esc(s.key)}"
              value="${esc(pdata().customSlots?.[s.key] || '')}"
              placeholder="${esc(s.defaultVal)}" />`).join('')}
        ` : ''}
      </details>
    </article>

    <div class="stepper-bar">
      <button class="step-nav-btn" type="button" data-go="#/interview/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>
        ${icons.arrowLeft(16)} 上一題
      </button>
      <span class="step-counter mono">${q.id} (${idx + 1}/${allQs.length})</span>
      ${idx < allQs.length - 1
        ? `<button class="step-nav-btn primary" type="button" data-go="#/interview/${idx + 1}">下一題 ${icons.arrowRight(16)}</button>`
        : `<button class="step-nav-btn primary" type="button" data-go="#/sop/0">進入英文 SOP ${icons.arrowRight(16)}</button>`}
    </div>`;
}

// ==========================================
// VIEW 7: ENGLISH SOP 6-PROCEDURE LAB
// ==========================================
function renderSop(rawIdx) {
  const sop = app.data.sop;
  const idx = Math.max(0, Math.min(rawIdx, sop.procedures.length - 1));
  const proc = sop.procedures[idx];

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/interview/0">切換一面 32 題</button>
        ${bookmarkBtnHTML(`sop_${proc.id}`, `#/sop/${idx}`, proc.titleZh, '英文 SOP 6 套')}
      </div>
    </div>

    <h1 class="ch-title">英文 SOP 四框速讀實驗室（6 套）</h1>
    <div class="one-line-box">
      <span class="one-line-tag">零基礎救星</span>
      ${esc(sop.methodTip)}
    </div>

    ${idx === 0 ? svgSopBlueprint() : ''}

    <div class="pill-scroll" aria-label="選擇 SOP 模擬程序">
      ${sop.procedures.map((pItem, i) => `
        <button class="scroll-pill ${i === idx ? 'active' : ''}" type="button" data-go="#/sop/${i}">
          ${esc(pItem.shortTitle || pItem.id)}
        </button>`).join('')}
    </div>

    <article class="focus-stage">
      <h2 style="margin:0 0 4px;font-size:1.15rem">${esc(proc.title)}</h2>
      <p class="zh-line" style="margin-bottom:14px">${esc(proc.titleZh)}</p>

      ${proc.boxes.map((b) => `
        <div class="sop-box ${b.kind}">
          <div class="sop-box-head">
            <span class="sop-num mono">${esc(b.boxNo)}</span>
            <span>${esc(b.tag)}</span>
          </div>
          ${bilingualBlockHTML({ en: b.en, zh: b.zh, cueZh: b.tag + '：' + b.zh })}
        </div>`).join('')}

      <p style="font-size:0.8rem;color:var(--ink-3);margin-top:8px">${esc(sop.disclaimer)}</p>

      <h3 style="margin:22px 0 8px;font-size:1.04rem">現場追問模擬（先聽男主管問，再跟女老師答）</h3>
      ${proc.followUps.map((fu) => `
        <div style="padding-top:14px;margin-top:14px;border-top:1px solid var(--border)">
          <span class="tag warm mono">${esc(fu.id)}</span>
          <div class="en-sentence" style="font-weight:600;margin-top:6px">${esc(fu.qEn)}</div>
          <div class="zh-line">${esc(fu.qZh)}</div>
          ${audioControlsHTML(fu.qAudio, 'interviewer_m', fu.qEn, { showLoop: false, label: '男主管現場追問' })}
          <div style="margin-top:8px">
            ${bilingualBlockHTML({ en: fu.aEn, zh: fu.aZh, cueZh: fu.aZh })}
            ${audioControlsHTML(fu.aAudio, 'teacher_f', fu.aEn, { label: '女老師示範答法' })}
          </div>
        </div>`).join('')}
    </article>

    <div class="stepper-bar">
      <button class="step-nav-btn" type="button" data-go="#/sop/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>
        ${icons.arrowLeft(16)} 上一份 SOP
      </button>
      <span class="step-counter mono">${idx + 1} / ${sop.procedures.length}</span>
      ${idx < sop.procedures.length - 1
        ? `<button class="step-nav-btn primary" type="button" data-go="#/sop/${idx + 1}">下一份 SOP ${icons.arrowRight(16)}</button>`
        : `<button class="step-nav-btn primary" type="button" data-go="#/review">進入 72 張閃卡 ${icons.arrowRight(16)}</button>`}
    </div>`;
}

// ==========================================
// VIEW 8: 72 FLASHCARDS + MISTAKE NOTEBOOK + UPDATE
// ==========================================
function renderReview() {
  const allCards = app.data.flashcards.cards;
  const d = pdata();
  const byWeek = app.fcWeek === 'all' ? allCards : allCards.filter((c) => String(c.week) === app.fcWeek);
  const filtered = app.fcFilter === 'all' ? byWeek : byWeek.filter((c) => c.layer === app.fcFilter);
  const due = getDueCards(d, filtered);
  const curCard = due[0] || null;
  const mistakes = Object.values(d.mistakes || {});
  const manifest = app.data.manifest;

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/glossary">${icons.search(14)} 144 詞速查</button>
      </div>
    </div>

    <h1 class="ch-title">72 張科學閃卡與錯題本</h1>
    <p class="lead">目前顯示「<strong>${esc(prof().name)}</strong>」的獨立記憶排程：可依週次或分層（認詞／句骨／陷阱）專攻複習。</p>

    <div class="search-row" style="margin-bottom:10px">
      <select id="fc-week-select" class="field-select" style="flex:1" aria-label="依週次篩選閃卡">
        <option value="all" ${app.fcWeek === 'all' ? 'selected' : ''}>全部 12 週（72 張）</option>
        ${app.data.weeks.map((wk) => `
          <option value="${wk.week}" ${app.fcWeek === String(wk.week) ? 'selected' : ''}>第 ${wk.week} 週｜${esc(wk.title.slice(0, 14))}（6 張）</option>`).join('')}
      </select>
    </div>

    <div class="filter-grid">
      ${[
        ['all', `全部(${byWeek.length})`],
        ['L1', 'L1 認詞'],
        ['L2', 'L2 句骨'],
        ['L3', 'L3 陷阱'],
      ].map(([k, lbl]) => `
        <button class="filter-pill ${app.fcFilter === k ? 'active' : ''}" type="button" data-fc-filter="${k}">${lbl}</button>`).join('')}
    </div>

    ${app.fcLastMsg ? `<div class="callout-ok">${esc(app.fcLastMsg)}</div>` : ''}

    ${curCard ? `
      <section class="focus-stage" style="min-height:230px">
        <div class="row-between">
          <span class="tag ${curCard.layer === 'L3' ? 'trap' : 'accent'}">W${curCard.week} · ${esc(curCard.layerName)}</span>
          <span class="tag mono">待複習 ${due.length} 張</span>
        </div>
        <div style="font-size:1.32rem;font-weight:700;line-height:1.42;margin:16px 0 6px">${esc(curCard.front)}</div>
        <div style="font-size:0.9rem;color:var(--ink-2)">${esc(curCard.frontHint)}</div>
        ${curCard.audio ? audioControlsHTML(curCard.audio, 'teacher_f', curCard.front, { showLoop: false, label: '聽女老師唸' }) : ''}

        ${app.fcFlipped ? `
          <hr class="divider" />
          <div style="font-size:1.06rem;font-weight:700;margin-bottom:6px">${esc(curCard.back)}</div>
          <div class="zh-line" style="font-size:0.88rem">${esc(curCard.note)}</div>
          <div class="rate-grid">
            <button class="rate-btn r1" type="button" data-fc-grade="${curCard.id}" data-rating="1">再練一次（10分後）</button>
            <button class="rate-btn r2" type="button" data-fc-grade="${curCard.id}" data-rating="2">有點卡（半天後）</button>
            <button class="rate-btn r3" type="button" data-fc-grade="${curCard.id}" data-rating="3">記住了（1–3天）</button>
            <button class="rate-btn r4" type="button" data-fc-grade="${curCard.id}" data-rating="4">秒答反射（3–7天）</button>
          </div>
        ` : `
          <button class="btn-primary" style="margin-top:18px" type="button" data-fc-flip>
            先在心裡講出來，再點此翻看答案
          </button>`}
      </section>
    ` : `
      <section class="focus-stage">
        <div class="callout-ok" style="margin-top:0">這組到期閃卡已全部清零！</div>
        <button class="btn-secondary" type="button" data-fc-reset-due>立刻重刷這組閃卡</button>
      </section>`}

    <h2 class="sec-title">自動錯題本（${mistakes.length} 題待清零）</h2>
    ${mistakes.length ? mistakes.map((m) => `
      <article class="focus-stage">
        <div class="row-between">
          <span class="tag trap">曾答錯 ${m.count} 次</span>
          <button class="chip-ctrl" type="button" data-clear-mistake="${esc(m.id)}">我懂了，移出</button>
        </div>
        <p style="font-weight:600;margin:10px 0 8px">${esc(m.prompt)}</p>
        <div class="callout-ok" style="margin:0">
          <strong>正確觀念：</strong>${esc(m.rightAnswer)}<br />
          <span style="font-size:0.86rem">${esc(m.tip)}</span>
        </div>
      </article>`).join('') : `
      <div class="plain-words">目前沒有待消化的錯題！各週小測答錯的題目都會自動收集到這裡。</div>`}

    <h2 class="sec-title">教材版本更新</h2>
    <section class="focus-stage">
      <div class="row-between">
        <div>
          <div style="font-weight:700">目前教材版本：<span class="mono">${esc(manifest.version)}</span></div>
          <div style="font-size:0.84rem;color:var(--ink-2)">更新日期：${esc(manifest.updatedAt)}</div>
        </div>
        <button class="btn-secondary" type="button" id="btn-check-update">${icons.refresh(16)} 檢查教材更新</button>
      </div>
      <p class="zh-line" style="font-size:0.86rem;margin-top:10px">${esc(manifest.releaseNotes)}</p>
    </section>`;
}

// ==========================================
// PROFILE + DEVICE + READER LOOK DRAWER
// ==========================================
function renderProfileModal() {
  const body = document.getElementById('profile-modal-body');
  const active = prof();
  const d = pdata();

  body.innerHTML = `
    <div class="plain-words" style="margin-top:0">
      <strong>目前裝置：${esc(app.store.deviceLabel)}</strong><br />
      同一台手機或平板可建立多位使用者，每個人的<strong>書籤、上次看到哪裡、外觀配色、語速、閃卡、錯題本與本機案例槽</strong>完全獨立分開記憶。
    </div>

    <h3 style="margin:16px 0 8px;font-size:0.95rem">選擇或切換使用者</h3>
    ${app.store.profiles.map((p) => {
      const isCur = p.id === active.id;
      const lr = p.data.lastRead;
      return `
        <div class="prof-card ${isCur ? 'active' : ''}">
          <div style="display:flex;align-items:center;gap:10px;min-width:0">
            <span class="avatar-dot" style="background:${p.color};width:30px;height:30px;font-size:0.85rem">${esc(p.name.slice(0, 1).toUpperCase())}</span>
            <div style="min-width:0">
              <div style="font-weight:700;font-size:0.94rem">${esc(p.name)} ${isCur ? '<span class="tag accent" style="margin-inline-start:4px">使用中</span>' : ''}</div>
              <div style="font-size:0.78rem;color:var(--ink-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                ${lr ? `上次：${esc(lr.title)}` : '尚未開始閱讀'} · 書籤 ${(p.data.bookmarks || []).length} 個
              </div>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0">
            ${!isCur ? `<button class="chip-ctrl" type="button" data-prof-switch="${esc(p.id)}">切換</button>` : ''}
            ${app.store.profiles.length > 1 ? `<button class="chip-ctrl" type="button" data-prof-del="${esc(p.id)}" aria-label="刪除 ${esc(p.name)}">刪除</button>` : ''}
          </div>
        </div>`;
    }).join('')}

    <div style="display:flex;gap:8px;margin-top:10px">
      <input id="input-new-profile" class="field-input" style="margin:0" type="text" placeholder="輸入新使用者名字（如：小明 / 夥伴 B）" maxlength="16" />
      <button id="btn-add-profile" class="btn-secondary" style="white-space:nowrap;flex-shrink:0" type="button">${icons.plus(16)} 新增</button>
    </div>

    <div style="display:flex;gap:8px;margin-top:8px">
      <input id="input-rename-profile" class="field-input" style="margin:0" type="text" value="${esc(active.name)}" placeholder="修改目前使用者名字" maxlength="16" />
      <button id="btn-rename-profile" class="btn-secondary" style="white-space:nowrap;flex-shrink:0" type="button">改名</button>
    </div>

    <hr class="divider" />
    <h3 style="margin:0 0 6px;font-size:0.95rem">「${esc(active.name)}」的閱讀配色外觀</h3>
    <div class="look-grid">
      <button class="look-opt ${d.look === 'field' ? 'active' : ''}" type="button" data-set-look="field">
        <span class="look-swatch" style="background:linear-gradient(90deg,#F6F9F7 50%,#0D6E6E 50%)"></span>
        <span>書卷青綠</span>
      </button>
      <button class="look-opt ${d.look === 'paper' ? 'active' : ''}" type="button" data-set-look="paper">
        <span class="look-swatch" style="background:linear-gradient(90deg,#FAF7F0 50%,#1D4E7A 50%)"></span>
        <span>暖紙筆記</span>
      </button>
      <button class="look-opt ${d.look === 'night' ? 'active' : ''}" type="button" data-set-look="night">
        <span class="look-swatch" style="background:linear-gradient(90deg,#0E151B 50%,#4FD1C5 50%)"></span>
        <span>深色夜讀</span>
      </button>
    </div>

    <hr class="divider" />
    <h3 style="margin:0 0 8px;font-size:0.95rem">跨手機備份／同步「${esc(active.name)}」的進度</h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn-secondary" type="button" id="btn-export-profile">${icons.download(16)} 匯出進度檔</button>
      <label class="btn-secondary" style="cursor:pointer">
        ${icons.upload(16)} 匯入還原進度
        <input id="input-import-profile" type="file" accept=".json,application/json" hidden />
      </label>
    </div>`;
}

function openProfileModal() {
  renderProfileModal();
  document.getElementById('profile-modal').hidden = false;
}

function closeProfileModal() {
  document.getElementById('profile-modal').hidden = true;
}

// ==========================================
// MAIN RENDER DISPATCH
// ==========================================
function render() {
  const main = document.getElementById('app');
  if (!app.data.manifest) return;

  applyLookAndControls();

  const r = app.route;
  const showScaffold = ['industry', 'week', 'interview', 'sop'].includes(r.view) && !(r.view === 'week' && r.tab === 'quiz');
  document.getElementById('scaffold-wrap').hidden = !showScaffold;

  if (r.view === 'home') main.innerHTML = renderHome();
  else if (r.view === 'industry') main.innerHTML = renderIndustry();
  else if (r.view === 'catalog') main.innerHTML = renderCatalog();
  else if (r.view === 'week') main.innerHTML = renderWeek(r.weekId, r.tab, r.idx);
  else if (r.view === 'glossary') main.innerHTML = renderGlossary();
  else if (r.view === 'interview') main.innerHTML = renderInterview(r.idx);
  else if (r.view === 'sop') main.innerHTML = renderSop(r.idx);
  else if (r.view === 'review') main.innerHTML = renderReview();
  else main.innerHTML = renderHome();

  // Sync bottom mobile nav active tab
  let activeNav = 'home';
  if (['catalog', 'week', 'industry', 'glossary'].includes(r.view)) activeNav = 'catalog';
  else if (['interview', 'sop'].includes(r.view)) activeNav = 'interview';
  else if (r.view === 'review') activeNav = 'review';

  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.nav === activeNav);
  });

  // Update due badge
  const d = pdata();
  const dueCount = getDueCards(d, app.data.flashcards.cards).length + Object.keys(d.mistakes || {}).length;
  const badge = document.getElementById('nav-due-badge');
  badge.textContent = dueCount > 99 ? '99+' : String(dueCount);
  badge.hidden = dueCount <= 0;

  renderSidebar();
  syncAudioButtons();
  document.querySelectorAll('.pill-scroll .scroll-pill.active').forEach((pill) => {
    pill.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'center' });
  });
}

async function checkUpdates(silent = false) {
  try {
    const res = await fetch(`./data/manifest.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const remote = await res.json();
    if (remote.version !== app.data.manifest.version) {
      document.getElementById('update-banner-text').textContent =
        `偵測到新版教材 ${remote.version}（所有使用者進度與書籤皆完整保留）`;
      document.getElementById('update-banner').hidden = false;
      if (!silent) showToast(`發現新版教材 ${remote.version}！`);
    } else if (!silent) {
      showToast(`已是最新教材版本（${remote.version}）`);
    }
    if (app.swReg) app.swReg.update().catch(() => {});
  } catch {
    if (!silent) showToast('目前為離線模式，連上網路後可自動檢查更新');
  }
}

function bindEvents() {
  // Bottom Nav
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const ic = btn.querySelector('.nav-ic');
    if (ic && icons[ic.dataset.icon]) ic.innerHTML = icons[ic.dataset.icon](20);
    btn.addEventListener('click', () => {
      const target = btn.dataset.nav;
      if (target === 'home') go('#/home');
      else if (target === 'catalog') go('#/catalog');
      else if (target === 'interview') go('#/interview/0');
      else if (target === 'review') go('#/review');
    });
  });

  document.getElementById('btn-top-left').addEventListener('click', () => go('#/home'));
  document.getElementById('btn-profile-open').addEventListener('click', openProfileModal);
  document.getElementById('btn-profile-close').innerHTML = icons.close(18);
  document.getElementById('btn-profile-close').addEventListener('click', closeProfileModal);
  document.getElementById('profile-modal').addEventListener('click', (e) => {
    if (e.target.id === 'profile-modal') closeProfileModal();
  });

  // Speed toggle (saved per user profile)
  document.getElementById('btn-speed').addEventListener('click', () => {
    const d = pdata();
    const idx = SPEEDS.indexOf(d.speed);
    d.speed = SPEEDS[(idx + 1) % SPEEDS.length];
    saveStore(app.store);
    applyLookAndControls();
    showToast(`${prof().name} 的語速已設為 ${d.speed}x`);
  });

  // Scaffolding toggle (saved per user profile)
  document.querySelectorAll('.scaffold-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      pdata().scaffold = btn.dataset.scaffold;
      saveStore(app.store);
      render();
    });
  });

  // Update apply
  document.getElementById('btn-apply-update').addEventListener('click', async () => {
    if (app.swReg && app.swReg.waiting) app.swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    window.location.reload();
  });

  // Live glossary search (updates only results container so mobile keyboard stays open!)
  document.body.addEventListener('input', (e) => {
    if (e.target.id === 'glossary-search') {
      app.glossaryQuery = e.target.value;
      const box = document.getElementById('glossary-results');
      if (box) {
        box.innerHTML = renderGlossaryResultsHTML();
        syncAudioButtons();
      }
    }
  });

  // Global delegated click handling
  document.body.addEventListener('click', (e) => {
    const t = e.target;

    if (t.closest('#sb-open-profile') || t.closest('[data-open-profile]')) {
      openProfileModal();
      return;
    }

    const goBtn = t.closest('[data-go]');
    if (goBtn && !goBtn.disabled) {
      go(goBtn.dataset.go);
      return;
    }

    const bmBtn = t.closest('[data-bm-id]');
    if (bmBtn) {
      const added = toggleBookmark(app.store, {
        id: bmBtn.dataset.bmId,
        route: bmBtn.dataset.bmRoute,
        title: bmBtn.dataset.bmTitle,
        category: bmBtn.dataset.bmCat,
      });
      render();
      showToast(added ? '已加入主頁書籤' : '已移除書籤');
      return;
    }

    const playBtn = t.closest('[data-audio-play]');
    if (playBtn) {
      playClip(playBtn.dataset.audioPlay, playBtn.dataset.fallback, false);
      return;
    }

    const loopBtn = t.closest('[data-audio-loop]');
    if (loopBtn) {
      const id = loopBtn.dataset.audioLoop;
      if (app.audio.loopId === id) stopAudio();
      else {
        playClip(id, loopBtn.dataset.fallback, true);
        showToast('循環跟讀中（每遍間隔 1.6 秒方便開口跟唸）');
      }
      return;
    }

    const veil = t.closest('[data-veil]');
    if (veil) {
      veil.classList.toggle('revealed');
      return;
    }

    const listToggle = t.closest('[data-toggle-list]');
    if (listToggle) {
      const k = listToggle.dataset.toggleList;
      app.listMode[k] = !app.listMode[k];
      render();
      return;
    }

    const pickWk = t.closest('[data-pick-week-item]');
    if (pickWk) {
      app.listMode[pickWk.dataset.tab] = false;
      go(`#/week/${pickWk.dataset.pickWeekItem}/${pickWk.dataset.tab}/${pickWk.dataset.idx}`);
      return;
    }

    const ivCat = t.closest('[data-iv-cat]');
    if (ivCat) {
      app.ivCat = ivCat.dataset.ivCat;
      if (app.ivCat !== 'all') {
        const firstIdx = app.data.interview.questions.findIndex((x) => x.category === app.ivCat);
        if (firstIdx >= 0) {
          go(`#/interview/${firstIdx}`);
          return;
        }
      }
      render();
      return;
    }

    const tierBtn = t.closest('[data-tier-q]');
    if (tierBtn) {
      stopAudio();
      app.tierByQ[tierBtn.dataset.tierQ] = Number(tierBtn.dataset.tierLv);
      render();
      return;
    }

    const tmToggle = t.closest('[data-timer-toggle]');
    if (tmToggle) {
      const qid = tmToggle.dataset.timerToggle;
      const maxSec = Number(tmToggle.dataset.timerSec);
      const cur = app.timers[qid] || { remain: maxSec, handle: null };
      if (cur.handle) {
        clearInterval(cur.handle);
        cur.handle = null;
      } else {
        if (cur.remain <= 0) cur.remain = maxSec;
        cur.handle = setInterval(() => {
          cur.remain -= 1;
          const display = document.getElementById(`timer-val-${qid}`);
          if (display) display.textContent = `${cur.remain} 秒`;
          if (cur.remain <= 0) {
            clearInterval(cur.handle);
            cur.handle = null;
            showToast(`${qid} 計時結束！`);
            render();
          }
        }, 1000);
      }
      app.timers[qid] = cur;
      render();
      return;
    }

    const tmReset = t.closest('[data-timer-reset]');
    if (tmReset) {
      const qid = tmReset.dataset.timerReset;
      if (app.timers[qid]?.handle) clearInterval(app.timers[qid].handle);
      app.timers[qid] = { remain: Number(tmReset.dataset.timerSec), handle: null };
      render();
      return;
    }

    const quizBtn = t.closest('[data-quiz-pick]');
    if (quizBtn) {
      const wkId = quizBtn.dataset.quizWeek;
      const qid = quizBtn.dataset.quizPick;
      const optIdx = Number(quizBtn.dataset.opt);
      const wk = app.data.weekMap[wkId];
      const q = wk?.quickCheck.find((x) => x.id === qid);
      if (!q) return;
      const ok = optIdx === q.correct;
      const key = `${wkId}_${qid}`;
      pdata().quizDone[key] = { ok, picked: optIdx };
      if (!ok) {
        recordMistake(app.store, {
          id: key,
          prompt: `【第 ${wk.week} 週】${q.prompt}`,
          rightAnswer: q.options[q.correct].text,
          tip: q.options[q.correct].explain,
        });
      }
      touchActivity(app.store);
      render();
      return;
    }

    const fcFilter = t.closest('[data-fc-filter]');
    if (fcFilter) {
      app.fcFilter = fcFilter.dataset.fcFilter;
      app.fcFlipped = false;
      app.fcLastMsg = '';
      render();
      return;
    }

    if (t.closest('[data-fc-flip]')) {
      app.fcFlipped = true;
      render();
      return;
    }

    const gradeBtn = t.closest('[data-fc-grade]');
    if (gradeBtn) {
      stopAudio();
      const rec = gradeCard(app.store, gradeBtn.dataset.fcGrade, Number(gradeBtn.dataset.rating));
      app.fcFlipped = false;
      app.fcLastMsg = `已為「${prof().name}」記錄：${formatNextInterval(rec.intervalDays)}`;
      render();
      return;
    }

    if (t.closest('[data-fc-reset-due]')) {
      const allCards = app.data.flashcards.cards;
      const byWeek = app.fcWeek === 'all' ? allCards : allCards.filter((c) => String(c.week) === app.fcWeek);
      const filtered = app.fcFilter === 'all' ? byWeek : byWeek.filter((c) => c.layer === app.fcFilter);
      const d = pdata();
      for (const c of filtered) if (d.srs[c.id]) d.srs[c.id].dueAt = 0;
      saveStore(app.store);
      app.fcFlipped = false;
      app.fcLastMsg = '已開啟新一輪練習！';
      render();
      return;
    }

    const clearM = t.closest('[data-clear-mistake]');
    if (clearM) {
      clearMistake(app.store, clearM.dataset.clearMistake);
      showToast('已從錯題本清零');
      render();
      return;
    }

    if (t.closest('#btn-check-update')) {
      checkUpdates(false);
      return;
    }

    // Profile drawer actions
    const swBtn = t.closest('[data-prof-switch]');
    if (swBtn) {
      switchProfile(app.store, swBtn.dataset.profSwitch);
      renderProfileModal();
      render();
      showToast(`已切換至「${prof().name}」`);
      return;
    }

    const delBtn = t.closest('[data-prof-del]');
    if (delBtn) {
      if (deleteProfile(app.store, delBtn.dataset.profDel)) {
        renderProfileModal();
        render();
        showToast('已移除該使用者檔案');
      }
      return;
    }

    if (t.closest('#btn-add-profile')) {
      const inp = document.getElementById('input-new-profile');
      const created = addProfile(app.store, inp?.value || '');
      renderProfileModal();
      render();
      showToast(`已建立並切換至「${created.name}」`);
      return;
    }

    if (t.closest('#btn-rename-profile')) {
      const inp = document.getElementById('input-rename-profile');
      renameProfile(app.store, prof().id, inp?.value || '');
      renderProfileModal();
      render();
      showToast(`已改名為「${prof().name}」`);
      return;
    }

    const lookBtn = t.closest('[data-set-look]');
    if (lookBtn) {
      pdata().look = lookBtn.dataset.setLook;
      saveStore(app.store);
      renderProfileModal();
      render();
      return;
    }

    if (t.closest('#btn-export-profile')) {
      const blob = new Blob([exportActiveProfileJSON(app.store)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fse-english-${prof().name}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`已匯出「${prof().name}」的專屬進度檔`);
      return;
    }
  });

  // Change events (selects, private slots, import profile)
  document.body.addEventListener('change', (e) => {
    if (e.target.id === 'glossary-week') {
      app.glossaryWeek = e.target.value;
      const box = document.getElementById('glossary-results');
      if (box) {
        box.innerHTML = renderGlossaryResultsHTML();
        syncAudioButtons();
      }
      return;
    }
    if (e.target.id === 'fc-week-select') {
      app.fcWeek = e.target.value;
      app.fcFlipped = false;
      app.fcLastMsg = '';
      render();
      return;
    }
    const inp = e.target.closest('[data-slot-key]');
    if (inp) {
      pdata().customSlots[inp.dataset.slotKey] = inp.value.trim();
      saveStore(app.store);
      render();
      showToast(`已為「${prof().name}」儲存本機案例（不上傳雲端）`);
      return;
    }
    if (e.target.id === 'input-import-profile' && e.target.files?.[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          importProfileIntoActive(app.store, String(reader.result));
          renderProfileModal();
          render();
          showToast(`已還原「${prof().name}」的學習進度與書籤！`);
        } catch {
          showToast('匯入失敗：檔案格式不正確');
        }
      };
      reader.readAsText(e.target.files[0]);
    }
  });

  window.addEventListener('hashchange', onRouteChange);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.getElementById('profile-modal').hidden) closeProfileModal();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAudio();
  });
}

async function init() {
  applyLookAndControls();
  bindEvents();

  try {
    const fetchJson = (p) => fetch(p).then((r) => {
      if (!r.ok) throw new Error(`無法載入 ${p}`);
      return r.json();
    });
    const manifest = await fetchJson('./data/manifest.json');
    const [industry, roadmap, interview, sop, flashcards, ...weeks] = await Promise.all([
      fetchJson('./' + manifest.modules.industry),
      fetchJson('./' + manifest.modules.roadmap),
      fetchJson('./' + manifest.modules.interview),
      fetchJson('./' + manifest.modules.sop),
      fetchJson('./' + manifest.modules.flashcards),
      ...manifest.modules.weeks.map((w) => fetchJson('./' + w.file)),
    ]);

    const weekMap = {};
    const allVocab = [];
    for (const wk of weeks) {
      weekMap[wk.id] = wk;
      wk.vocab.forEach((v, vIdx) => {
        allVocab.push({ ...v, weekId: wk.id, weekNum: wk.week, vIdx });
      });
    }

    app.data = { manifest, industry, roadmap, weeks, weekMap, allVocab, interview, sop, flashcards };
    app.route = parseHash(window.location.hash);
    trackReadingProgress();
    render();
  } catch (err) {
    document.getElementById('app').innerHTML = `
      <div class="callout-danger">
        <strong>教材載入失敗：</strong>${esc(err.message)}。請重新整理頁面。
      </div>`;
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).then((reg) => {
      app.swReg = reg;
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            document.getElementById('update-banner').hidden = false;
          }
        });
      });
    }).catch(() => {});
  }
}

init();
