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
  svgOntoPipeline,
  svgLegoFormula,
  svgYieldTrap,
  svgOpticalFlow,
  svgSopBlueprint,
} from './diagrams.js';

const SPEEDS = [0.75, 0.85, 1.0];

// Ordered book chapter sequence for Prev/Next & TOC
const BOOK_CHAPTERS = [
  { id: 'onto', route: '#/ch/onto', nav: 'catalog', title: 'Onto 四大產品線', desc: '圖解檢測、量測、微影與製程控制', mins: 4, icon: 'layers', warm: false, total: 4 },
  { id: 'vocab', route: '#/ch/vocab/0', nav: 'catalog', title: '12 個現場救命詞', desc: '單詞專注卡・音節拆解＋唸兩遍', mins: 6, icon: 'book', warm: false, total: 12 },
  { id: 'frames', route: '#/ch/frames/0', nav: 'catalog', title: '5 條萬用積木句骨', desc: '公式圖解・背 1 條會說 10 句', mins: 5, icon: 'compass', warm: false, total: 5 },
  { id: 'rescue', route: '#/ch/rescue/0', nav: 'catalog', title: '6 句線上救命口語', desc: '沒聽懂、請放慢、體面收尾', mins: 3, icon: 'chat', warm: false, total: 6 },
  { id: 'interview', route: '#/ch/interview/0', nav: 'interview', title: '主管一面三階演練', desc: '男主管提問＋女老師 Lv.1–3', mins: 8, icon: 'mic', warm: true, total: 3 },
  { id: 'sop', route: '#/ch/sop/0', nav: 'interview', title: '英文 SOP 四框速讀', desc: '四框藍圖＋P01–P05 現場追問', mins: 6, icon: 'shield', warm: true, total: 2 },
  { id: 'quiz', route: '#/ch/quiz', nav: 'review', title: '6 題零壓力小測', desc: '每選項附解析・答錯進錯題本', mins: 4, icon: 'checkCircle', warm: false, total: 6 },
  { id: 'flashcards', route: '#/ch/flashcards', nav: 'review', title: '18 張科學閃卡', desc: 'L1/L2/L3 間隔重複＋錯題本', mins: 5, icon: 'cards', warm: true, total: 18 },
];

const app = {
  store: loadStore(),
  route: { view: 'home', chapter: null, idx: 0 },
  listMode: {}, // { vocab: false, frames: false, rescue: false }
  fcFilter: 'all',
  fcFlipped: false,
  fcLastMsg: '',
  tierByQ: {},
  timers: {},
  data: {
    manifest: null,
    roadmap: null,
    w01: null,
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
// ROUTER (real browser history / back button!)
// ==========================================
function parseHash(hash) {
  const clean = (hash || '#/home').replace(/^#\/?/, '');
  const parts = clean.split('/').filter(Boolean);
  if (!parts.length || parts[0] === 'home') return { view: 'home', chapter: null, idx: 0 };
  if (parts[0] === 'catalog') return { view: 'catalog', chapter: null, idx: 0 };
  if (parts[0] === 'roadmap') return { view: 'roadmap', chapter: 'roadmap', idx: 0 };
  if (parts[0] === 'ch' && parts[1]) {
    return { view: 'chapter', chapter: parts[1], idx: Math.max(0, Number(parts[2] || 0) || 0) };
  }
  return { view: 'home', chapter: null, idx: 0 };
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

function trackReadingProgress() {
  const r = app.route;
  if (r.view !== 'chapter') return;
  const ch = r.chapter;
  const w01 = app.data.w01;
  const iv = app.data.interview;
  const sop = app.data.sop;

  if (ch === 'onto') {
    markVisited(app.store, 'onto', 'read', 1);
    recordLastRead(app.store, {
      route: '#/ch/onto',
      title: '01 · 認識 Onto 四大產品線',
      subtitle: '檢測、量測、微影與製程控制圖解',
      progressPct: 100,
    });
  } else if (ch === 'vocab') {
    const idx = Math.min(r.idx, w01.vocab.length - 1);
    const v = w01.vocab[idx];
    markVisited(app.store, 'vocab', v.id, w01.vocab.length);
    recordLastRead(app.store, {
      route: `#/ch/vocab/${idx}`,
      title: `02 · 核心救命詞（${idx + 1}/${w01.vocab.length}）`,
      subtitle: `${v.en} — ${v.zh}`,
      progressPct: getChapterPct(pdata(), 'vocab', w01.vocab.length),
    });
  } else if (ch === 'frames') {
    const idx = Math.min(r.idx, w01.frames.length - 1);
    const f = w01.frames[idx];
    markVisited(app.store, 'frames', f.id, w01.frames.length);
    recordLastRead(app.store, {
      route: `#/ch/frames/${idx}`,
      title: `03 · 萬用積木句骨（${idx + 1}/${w01.frames.length}）`,
      subtitle: f.pattern,
      progressPct: getChapterPct(pdata(), 'frames', w01.frames.length),
    });
  } else if (ch === 'rescue') {
    const idx = Math.min(r.idx, w01.rescuePhrases.length - 1);
    const item = w01.rescuePhrases[idx];
    markVisited(app.store, 'rescue', item.id, w01.rescuePhrases.length);
    recordLastRead(app.store, {
      route: `#/ch/rescue/${idx}`,
      title: `04 · 線上救命口語（${idx + 1}/${w01.rescuePhrases.length}）`,
      subtitle: `${item.situation}：${item.en}`,
      progressPct: getChapterPct(pdata(), 'rescue', w01.rescuePhrases.length),
    });
  } else if (ch === 'interview') {
    const idx = Math.min(r.idx, iv.questions.length - 1);
    const q = iv.questions[idx];
    markVisited(app.store, 'interview', q.id, iv.questions.length);
    recordLastRead(app.store, {
      route: `#/ch/interview/${idx}`,
      title: `05 · 主管一面 ${q.id}（${idx + 1}/${iv.questions.length}）`,
      subtitle: q.questionEn,
      progressPct: getChapterPct(pdata(), 'interview', iv.questions.length),
    });
  } else if (ch === 'sop') {
    const idx = Math.min(r.idx, sop.procedures.length - 1);
    const proc = sop.procedures[idx];
    markVisited(app.store, 'sop', proc.id, sop.procedures.length);
    recordLastRead(app.store, {
      route: `#/ch/sop/${idx}`,
      title: `06 · 英文 SOP 速讀（${idx + 1}/${sop.procedures.length}）`,
      subtitle: proc.titleZh,
      progressPct: getChapterPct(pdata(), 'sop', sop.procedures.length),
    });
  } else if (ch === 'quiz') {
    recordLastRead(app.store, {
      route: '#/ch/quiz',
      title: '07 · 6 題零壓力即時小測',
      subtitle: '答錯自動收進錯題本，輕鬆驗證觀念',
      progressPct: Math.round((Object.keys(pdata().quizDone || {}).length / w01.quickCheck.length) * 100),
    });
  } else if (ch === 'flashcards') {
    const due = getDueCards(pdata(), app.data.flashcards.cards).length;
    const total = app.data.flashcards.cards.length;
    recordLastRead(app.store, {
      route: '#/ch/flashcards',
      title: '08 · 18 張科學閃卡與錯題本',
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

function chapterFooterHTML(currentId) {
  const idx = BOOK_CHAPTERS.findIndex((c) => c.id === currentId);
  if (idx < 0) return '';
  const prev = BOOK_CHAPTERS[idx - 1];
  const next = BOOK_CHAPTERS[idx + 1];
  return `
    <footer class="chapter-footer" aria-label="章節前後切換">
      ${prev ? `
        <button class="ch-foot-btn" type="button" data-go="${prev.route}">
          <span class="ch-foot-k">上一主題</span>
          <span class="ch-foot-v">${esc(prev.title)}</span>
        </button>` : '<div></div>'}
      ${next ? `
        <button class="ch-foot-btn next" type="button" data-go="${next.route}">
          <span class="ch-foot-k">下一主題</span>
          <span class="ch-foot-v">${esc(next.title)}</span>
        </button>` : `
        <button class="ch-foot-btn next" type="button" data-go="#/home">
          <span class="ch-foot-k">回到書籤中心</span>
          <span class="ch-foot-v">主頁進度總覽</span>
        </button>`}
    </footer>`;
}

function chapterProgressPct(ch) {
  const d = pdata();
  if (ch.id === 'quiz') {
    return Math.round((Object.keys(d.quizDone || {}).length / (app.data.w01?.quickCheck.length || 6)) * 100);
  }
  if (ch.id === 'flashcards') {
    const total = app.data.flashcards?.cards.length || 18;
    const due = getDueCards(d, app.data.flashcards?.cards || []).length;
    return Math.round(((total - due) / total) * 100);
  }
  return getChapterPct(d, ch.id, ch.total);
}

// ==========================================
// SIDEBAR (Desktop/iPad Book Table of Contents)
// ==========================================
function renderSidebar() {
  const el = document.getElementById('sidebar');
  if (!el || !app.data.manifest) return;
  const p = prof();
  const d = pdata();
  const curRoute = window.location.hash || '#/home';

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

    <button class="toc-link ${app.route.view === 'home' ? 'active' : ''}" type="button" data-go="#/home">
      <span>${icons.home(16)} 主頁與書籤</span>
      <span class="mono" style="font-size:0.76rem">${(d.bookmarks || []).length}</span>
    </button>
    <button class="toc-link ${app.route.view === 'catalog' ? 'active' : ''}" type="button" data-go="#/catalog">
      <span>${icons.grid(16)} 主題分類總覽</span>
    </button>
    <button class="toc-link ${app.route.view === 'roadmap' ? 'active' : ''}" type="button" data-go="#/roadmap">
      <span>${icons.compass(16)} 12 週學習路線</span>
    </button>

    <div class="toc-group">第 1 週・零基礎破冰</div>
    ${BOOK_CHAPTERS.slice(0, 4).map((ch, i) => `
      <button class="toc-link ${app.route.chapter === ch.id ? 'active' : ''}" type="button" data-go="${ch.route}">
        <span>${i + 1}. ${esc(ch.title)}</span>
        <span class="mono" style="font-size:0.74rem">${chapterProgressPct(ch)}%</span>
      </button>`).join('')}

    <div class="toc-group">面試實戰與英文 SOP</div>
    ${BOOK_CHAPTERS.slice(4, 6).map((ch, i) => `
      <button class="toc-link ${app.route.chapter === ch.id ? 'active' : ''}" type="button" data-go="${ch.route}">
        <span>${i + 5}. ${esc(ch.title)}</span>
        <span class="mono" style="font-size:0.74rem">${chapterProgressPct(ch)}%</span>
      </button>`).join('')}

    <div class="toc-group">練習中心</div>
    ${BOOK_CHAPTERS.slice(6).map((ch, i) => `
      <button class="toc-link ${app.route.chapter === ch.id ? 'active' : ''}" type="button" data-go="${ch.route}">
        <span>${i + 7}. ${esc(ch.title)}</span>
        <span class="mono" style="font-size:0.74rem">${chapterProgressPct(ch)}%</span>
      </button>`).join('')}

    <div style="margin-top:auto;padding-top:16px;font-size:0.76rem;color:var(--ink-3)">
      版本 <span class="mono">${esc(app.data.manifest.version)}</span>
    </div>`;
}

// ==========================================
// VIEW 1: HOME (Multi-User + Resume Bookmark + Bookmarks Shelf + Clean Topic Grid)
// ==========================================
function renderHome() {
  const p = prof();
  const d = pdata();
  const lr = d.lastRead;
  const bms = d.bookmarks || [];
  const due = getDueCards(d, app.data.flashcards.cards).length;
  const mistakes = Object.keys(d.mistakes || {}).length;
  const streak = getStreakDays(d);

  return `
    <div class="device-strip">
      <div class="device-strip-left">
        ${icons.device(16)}
        <span class="device-strip-text"><strong>${esc(p.name)}</strong> · ${esc(app.store.deviceLabel)}</span>
      </div>
      <button class="chip-ctrl" type="button" data-open-profile>切換人／外觀</button>
    </div>

    <h1 class="ch-title">Onto FSE 零基礎英文實戰手冊</h1>
    <p class="lead">專為幾乎零基礎起步設計：每個主題獨立成頁、先看圖解再跟讀雙聲線，系統會自動記住你的書籤與上次停下的位置。</p>

    <section class="resume-hero" aria-label="繼續上次閱讀">
      <div class="resume-top">
        <span class="tag accent">${icons.bookmarkFill(13)} ${lr ? '上次閱讀書籤' : '零基礎起點'}</span>
        ${lr ? `<span class="mono" style="font-size:0.78rem;color:var(--ink-3)">${esc(formatRelativeTime(lr.updatedAt))}</span>` : '<span class="tag">約 4 分鐘</span>'}
      </div>
      ${lr ? `
        <h2 class="resume-title">${esc(lr.title)}</h2>
        <p class="resume-sub">${esc(lr.subtitle)}</p>
        <div class="progress-track"><div class="progress-fill" style="width:${lr.progressPct}%"></div></div>
        <button class="btn-primary" type="button" data-go="${esc(lr.route)}">
          繼續上次的進度（${lr.progressPct}%） ${icons.arrowRight(17)}
        </button>
      ` : `
        <h2 class="resume-title">01 · 先看一張圖搞懂 Onto 四大產品線</h2>
        <p class="resume-sub">還沒開始讀任何章節。點下方按鈕從第 1 課起步，系統會自動幫你記下閱讀書籤。</p>
        <button class="btn-primary" type="button" data-go="#/ch/onto">
          開始第 1 課（免背文法） ${icons.arrowRight(17)}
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
      <span style="font-size:0.82rem;color:var(--ink-3)">在任一單字或題目點右上書籤即可加入</span>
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
        目前還沒有收藏書籤。唸到容易卡住的單字、救命句或面試陷阱題時，按一下右上角的<strong>書籤圖示</strong>，就會固定出現在這裡方便隨時點回複習。
      </div>
    `}

    <div class="row-between" style="margin-bottom:12px">
      <h2 class="sec-title" style="margin:0">按主題分類閱讀</h2>
      <button class="chip-ctrl" type="button" data-go="#/roadmap">看 12 週路線</button>
    </div>
    <div class="topic-grid">
      ${BOOK_CHAPTERS.map((ch) => {
        const pct = chapterProgressPct(ch);
        return `
          <button class="topic-tile" type="button" data-go="${ch.route}">
            <div>
              <div class="topic-tile-top">
                <span class="topic-ic ${ch.warm ? 'warm' : ''}">${icons[ch.icon](18)}</span>
                <span class="mono" style="font-size:0.75rem;color:var(--ink-3)">${pct}%</span>
              </div>
              <div class="topic-name" style="margin-top:10px">${esc(ch.title)}</div>
              <div class="topic-desc" style="margin-top:4px">${esc(ch.desc)}</div>
            </div>
            <div class="topic-foot">
              <span class="mono">約 ${ch.mins} 分鐘</span>
              <span>${icons.arrowRight(14)}</span>
            </div>
          </button>`;
      }).join('')}
    </div>`;
}

// ==========================================
// VIEW 2: CATALOG (Clean Categorized Shelf)
// ==========================================
function renderCatalog() {
  return `
    <h1 class="ch-title">主題分類目錄</h1>
    <p class="lead">每個主題都是獨立清爽的短單元，不把所有文字擠在同一頁。挑一個你有興趣或今天想練的主題點進去就好。</p>

    <h2 class="sec-title">第一篇・半導體基礎與零基礎口語（第 1 週）</h2>
    <div class="topic-grid">
      ${BOOK_CHAPTERS.slice(0, 4).map((ch) => tileHTML(ch)).join('')}
    </div>

    <h2 class="sec-title">第二篇・主管一面與英文 SOP 實戰</h2>
    <div class="topic-grid">
      ${BOOK_CHAPTERS.slice(4, 6).map((ch) => tileHTML(ch)).join('')}
    </div>

    <h2 class="sec-title">第三篇・練習中心與 12 週藍圖</h2>
    <div class="topic-grid">
      ${BOOK_CHAPTERS.slice(6).map((ch) => tileHTML(ch)).join('')}
    </div>

    <button class="btn-secondary" style="width:100%" type="button" data-go="#/roadmap">
      ${icons.compass(18)} 查看完整 12 週（3 個月）零基礎破關路線
    </button>`;
}

function tileHTML(ch) {
  const pct = chapterProgressPct(ch);
  return `
    <button class="topic-tile" type="button" data-go="${ch.route}">
      <div>
        <div class="topic-tile-top">
          <span class="topic-ic ${ch.warm ? 'warm' : ''}">${icons[ch.icon](18)}</span>
          <span class="tag ${pct === 100 ? 'ok' : ''} mono">${pct}%</span>
        </div>
        <div class="topic-name" style="margin-top:10px">${esc(ch.title)}</div>
        <div class="topic-desc" style="margin-top:4px">${esc(ch.desc)}</div>
      </div>
      <div class="topic-foot">
        <span class="mono">約 ${ch.mins} 分鐘</span>
        <span>開始閱讀 ${icons.arrowRight(13)}</span>
      </div>
    </button>`;
}

// ==========================================
// CHAPTER 1: ONTO 4 PRODUCT LINES (with SVG Diagram!)
// ==========================================
function renderChOnto() {
  const w01 = app.data.w01;
  const mode = pdata().scaffold;
  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 目錄</button>
      <div class="ch-nav-right">
        ${bookmarkBtnHTML('ch_onto', '#/ch/onto', 'Onto 四大產品線圖解', '基礎地圖')}
      </div>
    </div>

    <h1 class="ch-title">先看懂 Onto Innovation 的四大業務</h1>
    <div class="one-line-box">
      <span class="one-line-tag">一句話看懂</span>
      美商昂圖（Onto Innovation，由 Nanometrics 與 Rudolph 合併）是半導體製程控制大廠，只做四件事：<strong>檢測抓瑕疵、量測算厚度、微影印線路、軟體顧良率</strong>。
    </div>

    ${svgOntoPipeline()}

    ${w01.ontoMap.map((o, i) => `
      <section class="focus-stage">
        <div class="row-between">
          <h2 style="margin:0;font-size:1.12rem">${i + 1}. ${esc(o.category)}</h2>
          <span class="tag accent mono">${esc(o.products)}</span>
        </div>
        ${mode === 'full' ? `<div class="syllable-pill">${esc(o.syllables)}</div>` : ''}
        <p class="zh-line" style="margin-top:10px">${esc(o.zh)}</p>
        <div class="plain-words"><strong>白話比喻：</strong>${esc(o.analogy)}</div>
        ${bilingualBlockHTML({ en: o.spokenEn, zh: o.spokenZh, cueZh: o.zh })}
        ${audioControlsHTML(o.audioId, 'teacher_f', o.spokenEn)}
      </section>`).join('')}

    ${chapterFooterHTML('onto')}`;
}

// ==========================================
// CHAPTER 2: 12 VOCAB WORDS (Focused 1-Word-at-a-Time Stepper + Overview Toggle!)
// ==========================================
function renderChVocab(rawIdx) {
  const vocab = app.data.w01.vocab;
  const idx = Math.max(0, Math.min(rawIdx, vocab.length - 1));
  const v = vocab[idx];
  const mode = pdata().scaffold;
  const isList = !!app.listMode.vocab;
  const bmId = `vocab_${v.id}`;

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 目錄</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-toggle-list="vocab">
          ${isList ? icons.book(14) + ' 單詞專注' : icons.list(14) + ' 全部 12 詞'}
        </button>
        ${!isList ? bookmarkBtnHTML(bmId, `#/ch/vocab/${idx}`, `${v.en}（${v.zh}）`, '核心救命詞') : ''}
      </div>
    </div>

    <h1 class="ch-title">12 個現場救命核心詞</h1>
    <div class="one-line-box">
      <span class="one-line-tag">零基礎學法</span>
      一屏只專心唸熟 <strong>1 個字</strong>：先按 0.75x 慢速聽女老師唸兩遍，看著大寫重音跟唸，熟了再按「下一個詞」。
    </div>

    ${isList ? `
      <section class="focus-stage" style="padding:8px 16px">
        ${vocab.map((item, i) => `
          <button class="mini-list-row" type="button" data-pick-item="vocab" data-idx="${i}">
            <div style="min-width:0">
              <div style="font-weight:700;font-size:1.05rem">${i + 1}. ${esc(item.en)}</div>
              <div style="font-size:0.84rem;color:var(--ink-2)">${esc(item.syllables)} · ${esc(item.zh)}</div>
            </div>
            <span class="tag ${isBookmarked(pdata(), 'vocab_' + item.id) ? 'warm' : ''}">${isBookmarked(pdata(), 'vocab_' + item.id) ? '已書籤' : '進入'}</span>
          </button>`).join('')}
      </section>
    ` : `
      <div class="progress-track"><div class="progress-fill" style="width:${Math.round(((idx + 1) / vocab.length) * 100)}%"></div></div>

      <article class="focus-stage">
        <div class="row-between">
          <span class="tag accent mono">第 ${idx + 1} / ${vocab.length} 詞</span>
          <span style="font-size:0.8rem;color:var(--ink-3)">按右上書籤可固定回主頁</span>
        </div>

        <div style="margin-top:14px">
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
            ${v.gloss.map((g) => `<span class="gloss-chip"><span>${esc(g.en)}</span><span class="g-zh">${esc(g.zh)}</span></span>`).join('')}
          </div>
        </details>
      </article>

      <div class="stepper-bar">
        <button class="step-nav-btn" type="button" data-go="#/ch/vocab/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>
          ${icons.arrowLeft(16)} 上一詞
        </button>
        <span class="step-counter mono">${idx + 1} / ${vocab.length}</span>
        ${idx < vocab.length - 1
          ? `<button class="step-nav-btn primary" type="button" data-go="#/ch/vocab/${idx + 1}">下一詞 ${icons.arrowRight(16)}</button>`
          : `<button class="step-nav-btn primary" type="button" data-go="#/ch/frames/0">進入積木句骨 ${icons.arrowRight(16)}</button>`}
      </div>
    `}

    ${chapterFooterHTML('vocab')}`;
}

// ==========================================
// CHAPTER 3: 5 LEGO SENTENCE FRAMES (Diagram + Focused Stepper!)
// ==========================================
function renderChFrames(rawIdx) {
  const frames = app.data.w01.frames;
  const idx = Math.max(0, Math.min(rawIdx, frames.length - 1));
  const f = frames[idx];
  const isList = !!app.listMode.frames;
  const styledPattern = esc(f.pattern).replace(/\[([^\]]+)\]/g, '<span class="slot-chip">[$1]</span>');

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 目錄</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-toggle-list="frames">
          ${isList ? icons.book(14) + ' 單條專注' : icons.list(14) + ' 全部 5 條'}
        </button>
        ${!isList ? bookmarkBtnHTML(`frame_${f.id}`, `#/ch/frames/${idx}`, `句骨 ${idx + 1}：${f.pattern}`, '萬用句骨') : ''}
      </div>
    </div>

    <h1 class="ch-title">5 條「換字就能用」的工程句骨</h1>
    <div class="one-line-box">
      <span class="one-line-tag">融會貫通秘訣</span>
      別死背文法！記牢固定英文骨架，遇到裝機、排錯、SOP 只換橘色框裡的詞，背 1 條等於會說 10 句。
    </div>

    ${idx === 0 && !isList ? svgLegoFormula() : ''}

    ${isList ? `
      <section class="focus-stage" style="padding:8px 16px">
        ${frames.map((item, i) => `
          <button class="mini-list-row" type="button" data-pick-item="frames" data-idx="${i}">
            <div style="min-width:0">
              <div style="font-weight:700">${i + 1}. ${esc(item.pattern)}</div>
              <div style="font-size:0.84rem;color:var(--ink-2)">${esc(item.zh)}</div>
            </div>
            <span class="tag">進入</span>
          </button>`).join('')}
      </section>
    ` : `
      <article class="focus-stage">
        <span class="tag accent mono">萬用句骨 ${idx + 1} / ${frames.length}</span>
        <div class="en-sentence" style="font-size:1.22rem;font-weight:700;margin-top:12px">${styledPattern}</div>
        <div class="zh-line">${esc(f.zh)}</div>
        <div class="plain-words"><strong>為什麼必背：</strong>${esc(f.whyItWorks)}</div>

        <hr class="divider" />
        <div style="font-size:0.84rem;font-weight:700;color:var(--ink-2);margin-bottom:8px">現場套用示範（點擊跟讀）</div>
        ${f.examples.map((ex, ei) => `
          <div style="${ei > 0 ? 'padding-top:14px;margin-top:14px;border-top:1px solid var(--border)' : ''}">
            ${bilingualBlockHTML({ en: ex.en, zh: ex.zh, cueZh: ex.zh })}
            ${audioControlsHTML(ex.audioId, 'teacher_f', ex.en, { label: `跟讀例句 ${ei + 1}` })}
          </div>`).join('')}
      </article>

      <div class="stepper-bar">
        <button class="step-nav-btn" type="button" data-go="#/ch/frames/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>
          ${icons.arrowLeft(16)} 上一條
        </button>
        <span class="step-counter mono">${idx + 1} / ${frames.length}</span>
        ${idx < frames.length - 1
          ? `<button class="step-nav-btn primary" type="button" data-go="#/ch/frames/${idx + 1}">下一條 ${icons.arrowRight(16)}</button>`
          : `<button class="step-nav-btn primary" type="button" data-go="#/ch/rescue/0">進入救命口語 ${icons.arrowRight(16)}</button>`}
      </div>
    `}

    ${chapterFooterHTML('frames')}`;
}

// ==========================================
// CHAPTER 4: 6 RESCUE PHRASES
// ==========================================
function renderChRescue(rawIdx) {
  const list = app.data.w01.rescuePhrases;
  const idx = Math.max(0, Math.min(rawIdx, list.length - 1));
  const r = list[idx];
  const isList = !!app.listMode.rescue;

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 目錄</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-toggle-list="rescue">
          ${isList ? icons.book(14) + ' 單句專注' : icons.list(14) + ' 全部 6 句'}
        </button>
        ${!isList ? bookmarkBtnHTML(`rescue_${r.id}`, `#/ch/rescue/${idx}`, `${r.situation}：${r.en}`, '救命口語') : ''}
      </div>
    </div>

    <h1 class="ch-title">線上面試 6 句救命口語</h1>
    <div class="one-line-box">
      <span class="one-line-tag">保命心法</span>
      聽不懂時千萬別傻笑或硬猜！練熟這 6 句禮貌緩衝口語，立刻幫自己爭取時間且顯得專業穩重。
    </div>

    ${isList ? `
      <section class="focus-stage" style="padding:8px 16px">
        ${list.map((item, i) => `
          <button class="mini-list-row" type="button" data-pick-item="rescue" data-idx="${i}">
            <div style="min-width:0">
              <div style="font-size:0.78rem;color:var(--accent);font-weight:700">${esc(item.situation)}</div>
              <div style="font-weight:600;margin-top:2px">${esc(item.en)}</div>
              <div style="font-size:0.84rem;color:var(--ink-2)">${esc(item.zh)}</div>
            </div>
            <span class="tag">練習</span>
          </button>`).join('')}
      </section>
    ` : `
      <article class="focus-stage">
        <div class="row-between">
          <span class="tag accent">${esc(r.situation)}</span>
          <span class="mono" style="font-size:0.82rem;color:var(--ink-3)">${idx + 1} / ${list.length}</span>
        </div>
        <div style="margin-top:12px">
          ${bilingualBlockHTML({ en: r.en, zh: r.zh, syllables: r.syllables, cueZh: r.situation + '：' + r.zh })}
        </div>
        ${audioControlsHTML(r.audioId, 'teacher_f', r.en, { label: '女老師帶唸救命句' })}
        <div class="plain-words"><strong>使用時機：</strong>${esc(r.tip)}</div>
      </article>

      <div class="stepper-bar">
        <button class="step-nav-btn" type="button" data-go="#/ch/rescue/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>
          ${icons.arrowLeft(16)} 上一句
        </button>
        <span class="step-counter mono">${idx + 1} / ${list.length}</span>
        ${idx < list.length - 1
          ? `<button class="step-nav-btn primary" type="button" data-go="#/ch/rescue/${idx + 1}">下一句 ${icons.arrowRight(16)}</button>`
          : `<button class="step-nav-btn primary" type="button" data-go="#/ch/interview/0">進入主管一面 ${icons.arrowRight(16)}</button>`}
      </div>
    `}

    ${chapterFooterHTML('rescue')}`;
}

// ==========================================
// CHAPTER 5: INTERVIEW 3-TIER STUDIO (1 Question at a Time + SVG Diagrams!)
// ==========================================
function renderChInterview(rawIdx) {
  const iv = app.data.interview;
  const idx = Math.max(0, Math.min(rawIdx, iv.questions.length - 1));
  const q = iv.questions[idx];
  const curLv = app.tierByQ[q.id] || 1;
  const lvObj = q.levels.find((l) => l.lv === curLv) || q.levels[0];
  const renderedEn = resolveSlots(lvObj.en, q.customSlots);
  const tm = app.timers[q.id];
  const remain = tm ? tm.remain : q.targetSeconds;
  const running = !!(tm && tm.handle);

  const diagramHTML = q.id === 'Q07' ? svgOpticalFlow() : q.id === 'Q11' ? svgYieldTrap() : '';

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 目錄</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/ch/sop/0">切換英文 SOP</button>
        ${bookmarkBtnHTML(`iv_${q.id}`, `#/ch/interview/${idx}`, `${q.id}：${q.questionZh}`, '主管一面')}
      </div>
    </div>

    <h1 class="ch-title">主管一面三階演練（雙聲線）</h1>

    <div class="filter-grid" style="grid-template-columns:repeat(${iv.questions.length}, minmax(0, 1fr))">
      ${iv.questions.map((item, i) => `
        <button class="filter-pill ${i === idx ? 'active' : ''}" type="button" data-go="#/ch/interview/${i}">
          ${esc(item.id)} ${item.isTrap ? '陷阱' : item.id === 'Q01' ? '自介' : '光學案'}
        </button>`).join('')}
    </div>

    ${diagramHTML}

    <article class="focus-stage">
      <div class="row-between">
        <span class="tag ${q.isTrap ? 'trap' : 'accent'} mono">${esc(q.id)} · ${esc(q.badge)}</span>
        <span class="tag mono">目標 ${q.targetSeconds}s</span>
      </div>

      <h2 style="margin:12px 0 4px;font-size:1.18rem;line-height:1.38">${esc(q.questionEn)}</h2>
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
          <span>單字小抄${q.customSlots?.length ? ' ＋ 自訂我的私人案例槽（僅存本機）' : ''}</span>
          <span class="chev">${icons.chevron(18)}</span>
        </summary>
        <div class="gloss-row">
          ${q.gloss.map((g) => `<span class="gloss-chip"><span>${esc(g.en)}</span><span class="g-zh">${esc(g.zh)}</span></span>`).join('')}
        </div>
        ${q.customSlots?.length ? `
          <hr class="divider" />
          <p class="zh-line" style="font-size:0.84rem">${icons.lock(14)} 填寫「${esc(prof().name)}」的專屬案例內容（只存在這台裝置，絕不上傳網路）：</p>
          ${q.customSlots.map((s) => `
            <label style="display:block;font-size:0.84rem;font-weight:600">${esc(s.label)}</label>
            <input class="field-input" type="text" data-slot-key="${esc(s.key)}"
              value="${esc(pdata().customSlots?.[s.key] || '')}"
              placeholder="${esc(s.defaultVal)}" />`).join('')}
        ` : ''}
      </details>
    </article>

    ${chapterFooterHTML('interview')}`;
}

// ==========================================
// CHAPTER 6: ENGLISH SOP 4-BOX SPEED-READING LAB
// ==========================================
function renderChSop(rawIdx) {
  const sop = app.data.sop;
  const idx = Math.max(0, Math.min(rawIdx, sop.procedures.length - 1));
  const proc = sop.procedures[idx];

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 目錄</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/ch/interview/0">切換一面演練</button>
        ${bookmarkBtnHTML(`sop_${proc.id}`, `#/ch/sop/${idx}`, proc.titleZh, '英文 SOP')}
      </div>
    </div>

    <h1 class="ch-title">英文 SOP 四框速讀實驗室</h1>
    <div class="one-line-box">
      <span class="one-line-tag">零基礎救星</span>
      現場考讀英文 Procedure 別逐字翻！眼睛只找 4 個定位框（做什麼／安全／工具扭力／停手條件），就能直接口頭摘要。
    </div>

    ${idx === 0 ? svgSopBlueprint() : ''}

    <div class="filter-grid" style="grid-template-columns:repeat(${sop.procedures.length}, minmax(0, 1fr))">
      ${sop.procedures.map((pItem, i) => `
        <button class="filter-pill ${i === idx ? 'active' : ''}" type="button" data-go="#/ch/sop/${i}">
          模擬程序 ${i === 0 ? 'A：保護蓋扭力' : 'B：光學影像驗證'}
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

    ${chapterFooterHTML('sop')}`;
}

// ==========================================
// CHAPTER 7: ZERO-SHAME MICRO-QUIZ
// ==========================================
function renderChQuiz() {
  const qs = app.data.w01.quickCheck;
  const d = pdata();
  const letters = ['A', 'B', 'C', 'D'];
  const solved = qs.filter((q) => d.quizDone?.[`w01_${q.id}`]?.ok).length;

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 目錄</button>
      <div class="ch-nav-right">
        <span class="tag ok mono">已答對 ${solved} / ${qs.length}</span>
      </div>
    </div>

    <h1 class="ch-title">6 題零壓力即時小測</h1>
    <p class="lead">每個選項都有白話解析，答錯絕不扣分，系統會自動收到「${esc(prof().name)}」的錯題本裡幫你排複習。</p>

    ${qs.map((q, qi) => {
      const rec = d.quizDone?.[`w01_${q.id}`];
      return `
        <article class="focus-stage">
          <div class="row-between">
            <span class="tag accent mono">第 ${qi + 1} 題</span>
            <span class="tag">${esc(q.topicTag)}</span>
          </div>
          <p style="font-weight:700;font-size:1.02rem;margin:10px 0 6px">${esc(q.prompt)}</p>
          ${q.options.map((opt, oi) => {
            let cls = 'quiz-opt';
            if (rec && rec.picked === oi) cls += oi === q.correct ? ' correct' : ' wrong';
            else if (rec && rec.ok && oi === q.correct) cls += ' correct';
            return `
              <button class="${cls}" type="button" data-quiz-pick="${q.id}" data-opt="${oi}">
                <span class="quiz-letter mono">${letters[oi] || oi + 1}</span>
                <span>${esc(opt.text)}</span>
              </button>`;
          }).join('')}
          ${rec ? `
            <div class="${rec.ok ? 'callout-ok' : 'callout-warn'}" style="margin-bottom:0">
              <strong>${rec.ok ? '答對了！' : '這題最容易搞混，已收進錯題本：'}</strong>
              ${esc(q.options[rec.picked].explain)}
            </div>` : ''}
        </article>`;
    }).join('')}

    ${chapterFooterHTML('quiz')}`;
}

// ==========================================
// CHAPTER 8: FLASHCARDS + MISTAKE NOTEBOOK + UPDATE
// ==========================================
function renderChFlashcards() {
  const allCards = app.data.flashcards.cards;
  const d = pdata();
  const filtered = app.fcFilter === 'all' ? allCards : allCards.filter((c) => c.layer === app.fcFilter);
  const due = getDueCards(d, filtered);
  const curCard = due[0] || null;
  const mistakes = Object.values(d.mistakes || {});
  const manifest = app.data.manifest;

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 目錄</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/ch/quiz">去做 6 題小測</button>
      </div>
    </div>

    <h1 class="ch-title">18 張科學閃卡與錯題本</h1>
    <p class="lead">目前顯示「<strong>${esc(prof().name)}</strong>」的獨立記憶進度：每張卡只考 1 件事，答完依熟練度自動排程下次複習。</p>

    <div class="filter-grid">
      ${[
        ['all', `全部(${allCards.length})`],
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
          <span class="tag ${curCard.layer === 'L3' ? 'trap' : 'accent'}">${esc(curCard.layer)} · ${esc(curCard.layerName)}</span>
          <span class="tag mono">待複習 ${due.length} 張</span>
        </div>
        <div style="font-size:1.35rem;font-weight:700;line-height:1.42;margin:16px 0 6px">${esc(curCard.front)}</div>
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
      <div class="plain-words">目前沒有待消化的錯題！小測答錯的題目會自動幫你收集在這裡。</div>`}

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
    </section>

    ${chapterFooterHTML('flashcards')}`;
}

// ==========================================
// ROADMAP VIEW (12-Week Master Plan)
// ==========================================
function renderRoadmap() {
  const roadmap = app.data.roadmap;
  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 回主頁</button>
    </div>

    <h1 class="ch-title">12 週零基礎破關路線圖</h1>
    <p class="lead">從完全零基礎（Pre-A1）到 70% 英文主管一面＋現場速讀英文 SOP，拆成 4 階段、每週一個專注目標。</p>

    ${roadmap.phases.map((p, pi) => `
      <section class="focus-stage">
        <div class="row-between">
          <h2 style="margin:0;font-size:1.08rem">${esc(p.name)}</h2>
          <span class="tag ${pi === 0 ? 'accent' : ''}">${esc(p.level)}</span>
        </div>
        <p class="zh-line" style="font-size:0.88rem;margin:6px 0 12px">${esc(p.goal)}</p>
        ${p.weeks.map((wk) => `
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:10px 0;border-top:1px solid var(--border)">
            <div style="min-width:0">
              <div style="font-weight:600;font-size:0.93rem">第 ${wk.week} 週｜${esc(wk.title)}</div>
              <div style="font-size:0.83rem;color:var(--ink-2)">${esc(wk.summary)}</div>
            </div>
            ${wk.ready
              ? `<button class="chip-ctrl" style="border-color:var(--accent-border);color:var(--accent)" type="button" data-go="#/catalog">已開放</button>`
              : `<span class="tag">待擴充</span>`}
          </div>`).join('')}
      </section>`).join('')}`;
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
      同一台手機或平板可建立多位使用者，每個人的<strong>書籤、上次看到哪裡、外觀配色、語速、閃卡與錯題本</strong>完全獨立分開記憶。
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
      <input id="input-new-profile" class="field-input" style="margin:0" type="text" placeholder="輸入新使用者名字（如：小明 / 學習者 B）" maxlength="16" />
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
  const showScaffold = r.view === 'chapter' && ['onto', 'vocab', 'frames', 'rescue', 'interview', 'sop'].includes(r.chapter);
  document.getElementById('scaffold-wrap').hidden = !showScaffold;

  if (r.view === 'home') main.innerHTML = renderHome();
  else if (r.view === 'catalog') main.innerHTML = renderCatalog();
  else if (r.view === 'roadmap') main.innerHTML = renderRoadmap();
  else if (r.chapter === 'onto') main.innerHTML = renderChOnto();
  else if (r.chapter === 'vocab') main.innerHTML = renderChVocab(r.idx);
  else if (r.chapter === 'frames') main.innerHTML = renderChFrames(r.idx);
  else if (r.chapter === 'rescue') main.innerHTML = renderChRescue(r.idx);
  else if (r.chapter === 'interview') main.innerHTML = renderChInterview(r.idx);
  else if (r.chapter === 'sop') main.innerHTML = renderChSop(r.idx);
  else if (r.chapter === 'quiz') main.innerHTML = renderChQuiz();
  else if (r.chapter === 'flashcards') main.innerHTML = renderChFlashcards();
  else main.innerHTML = renderHome();

  // Sync bottom mobile nav active tab
  let activeNav = 'home';
  if (r.view === 'catalog' || r.view === 'roadmap' || ['onto', 'vocab', 'frames', 'rescue'].includes(r.chapter)) activeNav = 'catalog';
  else if (['interview', 'sop'].includes(r.chapter)) activeNav = 'interview';
  else if (['quiz', 'flashcards'].includes(r.chapter)) activeNav = 'review';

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
      else if (target === 'interview') go('#/ch/interview/0');
      else if (target === 'review') go('#/ch/flashcards');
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

  // Global delegated click handling (app + sidebar + profile modal)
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

    const pickItem = t.closest('[data-pick-item]');
    if (pickItem) {
      const k = pickItem.dataset.pickItem;
      app.listMode[k] = false;
      go(`#/ch/${k}/${pickItem.dataset.idx}`);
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
      const qid = quizBtn.dataset.quizPick;
      const optIdx = Number(quizBtn.dataset.opt);
      const q = app.data.w01.quickCheck.find((x) => x.id === qid);
      if (!q) return;
      const ok = optIdx === q.correct;
      pdata().quizDone[`w01_${qid}`] = { ok, picked: optIdx };
      if (!ok) {
        recordMistake(app.store, {
          id: `w01_${qid}`,
          prompt: q.prompt,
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
      const filtered = app.fcFilter === 'all' ? allCards : allCards.filter((c) => c.layer === app.fcFilter);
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
      a.download = `onto-fse-${prof().name}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`已匯出「${prof().name}」的專屬進度檔`);
      return;
    }
  });

  // Change events (private slots + import profile)
  document.body.addEventListener('change', (e) => {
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
    const [roadmap, w01, interview, sop, flashcards] = await Promise.all([
      fetchJson('./' + manifest.modules.roadmap),
      fetchJson('./' + manifest.modules.weeks[0].file),
      fetchJson('./' + manifest.modules.interview),
      fetchJson('./' + manifest.modules.sop),
      fetchJson('./' + manifest.modules.flashcards),
    ]);
    app.data = { manifest, roadmap, w01, interview, sop, flashcards };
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
