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
  svgPicTools,
  svgPicMachine,
  svgPicOffice,
  svgStressWave,
  svgRootLego,
  svgGramSvo,
  svgGramTense,
  svgGramSeq,
  svgGramIf,
  svgGramPolite,
  svgGramCmd,
  svgGramPassive,
  svgGramRange,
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
  gram_svo: svgGramSvo,
  gram_tense: svgGramTense,
  gram_seq: svgGramSeq,
  gram_if: svgGramIf,
  gram_polite: svgGramPolite,
  gram_cmd: svgGramCmd,
  gram_passive: svgGramPassive,
  gram_range: svgGramRange,
};

// Interactive Clickable Picture Lab Spot Definitions (every audio maps to real VoxCPM2 MP3!)
const PIC_SPOTS = {
  tools: {
    title: '無塵室手工具與安全裝備',
    render: svgPicTools,
    defaultKey: 'torque',
    items: {
      torque: { en: 'torque screwdriver', syl: 'TORK SKROO-drai-ver', zh: '扭力起子', tip: '鎖精密蓋板必看扭力規格（如 0.8 N·m），到達扭力會咔一聲。', audio: 'w02_v02_word' },
      allen: { en: 'Allen key', syl: 'A-len kee', zh: '內六角扳手（六角板手）', tip: '裝機拆裝機殼與機構最常用的 L 型工具，又稱 hex key。', audio: 'w02_v01_word' },
      dvm: { en: 'digital multimeter', syl: 'DI-ji-tul mul-TI-mi-ter', zh: '數位三用電表（DVM）', tip: '量電壓先確認 AC/DC；量導通與電阻前一律必須先斷電！', audio: 'w02_v04_word' },
      loto: { en: 'lockout tagout', syl: 'LOK-owt TAG-owt', zh: '斷電上鎖掛牌（LOTO）', tip: '維修前鎖住主電源並掛個人名牌，防止他人誤送電。', audio: 'w02_v07_word' },
      esd: { en: 'ESD', syl: 'EE-ES-DEE', zh: '防靜電手環與接地防護', tip: '碰觸任何高價電路板前必戴檢驗有效的 ESD 接地手環。', audio: 'w02_v08_word' },
      wrench: { en: 'wrench', syl: 'RENCH', zh: '開口／梅花扳手（w 不發音）', tip: '鎖氣路接頭、機台腳座與重型螺帽必用。', audio: 'w02_v03_word' },
    },
  },
  machine: {
    title: '半導體檢測機台內部解剖',
    render: svgPicMachine,
    defaultKey: 'wafer',
    items: {
      lens: { en: 'lens', syl: 'LENZ', zh: '光學鏡頭', tip: '影像模糊先查鏡頭潔淨度與對焦（focus）。', audio: 'ex_om_01_w' },
      prism: { en: 'prism', syl: 'PRI-zum', zh: '光學稜鏡', tip: '3D 厚度與側視光學量測的核心分光／折射元件。', audio: 'w05_v06_word' },
      light: { en: 'illumination', syl: 'i-loo-mi-NAY-shun', zh: '光學照明光源', tip: '打光角度與亮度決定影像對比度（contrast）好壞。', audio: 'w05_v05_word' },
      wafer: { en: 'wafer', syl: 'WAY-fer', zh: '晶圓與真空吸盤（Chuck）', tip: '吸盤靠真空吸穩晶圓，定期清潔可防止背面微粒。', audio: 'ex_fab_01_w' },
      sensor: { en: 'sensor', syl: 'SEN-ser', zh: '到位感測器（機台的眼睛）', tip: '機構有動卻報錯時，優先查感測器位置、配線與訊號。', audio: 'w01_v11_word' },
      valve: { en: 'solenoid valve', syl: 'SO-le-noid valv', zh: '氣動電磁閥', tip: '收 PLC 電訊號開關氣路；老化常引發間歇性動作警報。', audio: 'w06_v02_word' },
      plc: { en: 'PLC output', syl: 'pee-el-see OWT-put', zh: 'PLC 控制器與電控板卡', tip: '機台大腦，排錯第一步先確認控制輸出指令是否正常送出。', audio: 'w06_v04_word' },
    },
  },
  office: {
    title: '外商辦公室與視訊會議桌',
    render: svgPicOffice,
    defaultKey: 'mute',
    items: {
      mute: { en: 'mute / unmute', syl: 'MYOOT / un-MYOOT', zh: '靜音／解除靜音', tip: '開會最常講：「Sorry, I was on mute. Can you hear me now?」', audio: 'ex_mtg_mute_w' },
      screen: { en: 'screen share', syl: 'skreen shair', zh: '分享螢幕畫面', tip: '看 Log 或截圖時說：「Let me share my screen.」', audio: 'ex_mtg_03_w' },
      attach: { en: 'attachment', syl: 'a-TACH-ment', zh: '郵件報告附檔', tip: '寄驗收報告開場：「Please find attached the report.」', audio: 'ex_off_04_w' },
      agenda: { en: 'agenda', syl: 'a-JEN-da', zh: '會議議程清單', tip: '開會照議程走，最後 recap 確認 action items。', audio: 'ex_off_01_w' },
      badge: { en: 'badge', syl: 'BAJ', zh: '員工證／廠區門禁卡', tip: '進入辦公室與無塵室全程配戴識別證。', audio: 'ex_off_11_w' },
      receipt: { en: 'receipt', syl: 're-SEET', zh: '出差報帳收據（p 不發音）', tip: '退房與搭車必問：「Could I get a receipt for expenses?」', audio: 'w09_v10_word' },
    },
  },
};

const app = {
  store: loadStore(),
  route: { view: 'home', sub: 'vocab', id: 'w01', idx: 0 },
  catalogPhase: 'p1',
  listMode: {},
  glossaryQuery: '',
  glossaryCat: 'all',
  phonicsTab: 'syllables',
  phonicsLetter: 'A',
  sylPop: null,
  memoryTab: 'methods',
  rootFilter: 'all',
  gramBuild: {},      // { g01: { pool: [], picked: [], status: '' } }
  picScene: 'tools',
  picSpot: 'torque',
  matchState: null,   // { cat, tiles, selectedId, matchedIds, wrongPair, moves, startedAt, finishedSec }
  listenState: null,  // { pool, cur, options, picked, streak, total }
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
    phonics: null,
    memory: null,
    grammar: null,
    office: null,
    vocabExtra: null,
    weeks: [],
    weekMap: {},
    all300: [],       // combined 300 vocab words!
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

function prof() { return getActiveProfile(app.store); }
function pdata() { return prof().data; }

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg, ms = 2200) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, ms);
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
// ROUTER (v4.0 + backward-compatible v2/v3 bookmarks)
// ==========================================
function parseHash(hash) {
  const clean = (hash || '#/home').replace(/^#\/?/, '');
  const parts = clean.split('/').filter(Boolean);
  const head = parts[0] || 'home';

  if (head === 'home') return { view: 'home', sub: '', id: '', idx: 0 };
  if (head === 'industry') return { view: 'industry', sub: '', id: '', idx: 0 };
  if (head === 'catalog' || head === 'roadmap') return { view: 'catalog', sub: '', id: '', idx: 0 };
  if (head === 'glossary') return { view: 'glossary', sub: '', id: '', idx: 0 };
  if (head === 'phonics') return { view: 'phonics', sub: parts[1] || app.phonicsTab, id: '', idx: 0 };
  if (head === 'memory') return { view: 'memory', sub: parts[1] || app.memoryTab, id: '', idx: 0 };
  if (head === 'grammar') return { view: 'grammar', sub: '', id: '', idx: Math.max(0, Number(parts[1] || 0) || 0) };
  if (head === 'office') return { view: 'office', sub: ['office', 'meeting', 'emails', 'daily'].includes(parts[1]) ? parts[1] : 'office', id: '', idx: Math.max(0, Number(parts[2] || 0) || 0) };
  if (head === 'practice') return { view: 'practice', sub: ['pictures', 'match', 'listen', 'cards'].includes(parts[1]) ? parts[1] : 'pictures', id: '', idx: 0 };
  if (head === 'review') return { view: 'practice', sub: 'cards', id: '', idx: 0 };
  if (head === 'week' && parts[1]) {
    const wkId = /^w\d{2}$/.test(parts[1]) ? parts[1] : 'w01';
    const tab = ['vocab', 'frames', 'spoken', 'quiz'].includes(parts[2]) ? parts[2] : 'vocab';
    return { view: 'week', sub: tab, id: wkId, idx: Math.max(0, Number(parts[3] || 0) || 0) };
  }
  if (head === 'interview') return { view: 'interview', sub: '', id: '', idx: Math.max(0, Number(parts[1] || 0) || 0) };
  if (head === 'sop') return { view: 'sop', sub: '', id: '', idx: Math.max(0, Number(parts[1] || 0) || 0) };

  // Legacy v2 #/ch/... bookmark fallback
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
  if (app.route.view === 'phonics' && app.route.sub) app.phonicsTab = app.route.sub;
  if (app.route.view === 'memory' && app.route.sub) app.memoryTab = app.route.sub;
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

function overallWeeksPct() {
  if (!app.data.weeks.length) return 0;
  return Math.round(app.data.weeks.reduce((acc, wk) => acc + getWeekProgressPct(wk), 0) / app.data.weeks.length);
}

function trackReadingProgress() {
  const r = app.route;
  if (r.view === 'industry') {
    markVisited(app.store, 'industry', 'read', 1);
    recordLastRead(app.store, { route: '#/industry', title: '半導體產業地圖', subtitle: '檢測・量測・微影製程・良率控制', progressPct: 100 });
  } else if (r.view === 'phonics') {
    markVisited(app.store, 'phonics', r.sub || 'syllables', 3);
    recordLastRead(app.store, { route: `#/phonics/${app.phonicsTab}`, title: '發音與音節特訓館', subtitle: '拆音節拍點・26 字母・8 大雷區', progressPct: getChapterPct(pdata(), 'phonics', 3) });
  } else if (r.view === 'memory') {
    markVisited(app.store, 'memory', r.sub || 'methods', 3);
    recordLastRead(app.store, { route: `#/memory/${app.memoryTab}`, title: '科學記單字教學館', subtitle: '4 大記憶法・16 字根積木・12 組反義詞', progressPct: getChapterPct(pdata(), 'memory', 3) });
  } else if (r.view === 'grammar') {
    const gr = app.data.grammar.lessons;
    const idx = Math.min(r.idx, gr.length - 1);
    const l = gr[idx];
    markVisited(app.store, 'grammar', l.id, gr.length);
    recordLastRead(app.store, { route: `#/grammar/${idx}`, title: `圖解文法｜${l.short}`, subtitle: l.title, progressPct: getChapterPct(pdata(), 'grammar', gr.length) });
  } else if (r.view === 'office') {
    markVisited(app.store, 'office', r.sub, 4);
    recordLastRead(app.store, { route: `#/office/${r.sub}/${r.idx}`, title: '辦公室與日常溝通館', subtitle: '辦公室・視訊會議・Email・生活出差', progressPct: getChapterPct(pdata(), 'office', 4) });
  } else if (r.view === 'week') {
    const wk = app.data.weekMap[r.id] || app.data.weeks[0];
    if (!wk) return;
    const totalTrack = wk.vocab.length + wk.frames.length + wk.spoken.length;
    if (r.sub === 'vocab') {
      const idx = Math.min(r.idx, wk.vocab.length - 1);
      const v = wk.vocab[idx];
      markVisited(app.store, wk.id, `v_${v.id}`, totalTrack);
      recordLastRead(app.store, { route: `#/week/${wk.id}/vocab/${idx}`, title: `W${wk.week} 詞彙（${idx + 1}/${wk.vocab.length}）`, subtitle: `${v.en} — ${v.zh}`, progressPct: getWeekProgressPct(wk) });
    } else if (r.sub === 'frames') {
      const idx = Math.min(r.idx, wk.frames.length - 1);
      markVisited(app.store, wk.id, `f_${wk.frames[idx].id}`, totalTrack);
      recordLastRead(app.store, { route: `#/week/${wk.id}/frames/${idx}`, title: `W${wk.week} 積木句骨`, subtitle: wk.frames[idx].pattern, progressPct: getWeekProgressPct(wk) });
    } else if (r.sub === 'spoken') {
      const idx = Math.min(r.idx, wk.spoken.length - 1);
      markVisited(app.store, wk.id, `s_${wk.spoken[idx].id}`, totalTrack);
      recordLastRead(app.store, { route: `#/week/${wk.id}/spoken/${idx}`, title: `W${wk.week} 實戰口語`, subtitle: wk.spoken[idx].en, progressPct: getWeekProgressPct(wk) });
    } else {
      recordLastRead(app.store, { route: `#/week/${wk.id}/quiz`, title: `W${wk.week} 解析小測`, subtitle: wk.title, progressPct: getWeekProgressPct(wk) });
    }
  } else if (r.view === 'interview') {
    const iv = app.data.interview.questions;
    const idx = Math.min(r.idx, iv.length - 1);
    const q = iv[idx];
    markVisited(app.store, 'interview', q.id, iv.length);
    recordLastRead(app.store, { route: `#/interview/${idx}`, title: `外商一面 ${q.id}（${idx + 1}/${iv.length}）`, subtitle: q.questionEn, progressPct: getChapterPct(pdata(), 'interview', iv.length) });
  } else if (r.view === 'sop') {
    const sop = app.data.sop.procedures;
    const idx = Math.min(r.idx, sop.length - 1);
    const proc = sop[idx];
    markVisited(app.store, 'sop', proc.id, sop.length);
    recordLastRead(app.store, { route: `#/sop/${idx}`, title: `英文 SOP ${proc.shortTitle}`, subtitle: proc.titleZh, progressPct: getChapterPct(pdata(), 'sop', sop.length) });
  }
}

// ==========================================
// DUAL-VOICE AUDIO ENGINE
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
  const btnText = label || (isInterviewer ? '男主管提問' : '女老師示範');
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
      aria-label="${active ? '移除書籤' : '加入書籤'}">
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
    ${cueZh ? `<div class="zh-line"><strong>提示：</strong>${esc(cueZh)}</div>` : ''}
    <div class="veil" data-veil>
      <div class="veil-label">盲測：先聽音自己唸，再輕點對照原文</div>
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

// ==========================================
// SIDEBAR (Desktop / iPad TOC)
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
          <div style="font-weight:600;font-size:0.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.name)}</div>
          <div style="font-size:0.74rem;color:var(--ink-3)">${esc(app.store.deviceLabel)}</div>
        </div>
      </div>
      <button class="chip-ctrl" type="button" id="sb-open-profile">切換</button>
    </div>

    <button class="toc-link ${r.view === 'home' ? 'active' : ''}" type="button" data-go="#/home">
      <span>${icons.home(15)} 主頁與書籤</span>
      <span class="mono" style="font-size:0.74rem">${(d.bookmarks || []).length}</span>
    </button>

    <div class="toc-group">基礎功四大專館</div>
    <button class="toc-link ${r.view === 'phonics' ? 'active' : ''}" type="button" data-go="#/phonics">
      <span>${icons.volume(15)} 發音與音節特訓</span>
    </button>
    <button class="toc-link ${r.view === 'memory' ? 'active' : ''}" type="button" data-go="#/memory">
      <span>${icons.brain(15)} 科學記單字法</span>
    </button>
    <button class="toc-link ${r.view === 'grammar' ? 'active' : ''}" type="button" data-go="#/grammar/0">
      <span>${icons.puzzle(15)} 8 套圖解文法</span>
    </button>
    <button class="toc-link ${r.view === 'office' ? 'active' : ''}" type="button" data-go="#/office/office">
      <span>${icons.mail(15)} 辦公室與生活口語</span>
    </button>

    <div class="toc-group">詞庫與互動練習</div>
    <button class="toc-link ${r.view === 'glossary' ? 'active' : ''}" type="button" data-go="#/glossary">
      <span>${icons.search(15)} 300 核心詞總庫</span>
    </button>
    <button class="toc-link ${r.view === 'practice' && r.sub === 'pictures' ? 'active' : ''}" type="button" data-go="#/practice/pictures">
      <span>${icons.image(15)} 看圖點字實驗室</span>
    </button>
    <button class="toc-link ${r.view === 'practice' && r.sub === 'match' ? 'active' : ''}" type="button" data-go="#/practice/match">
      <span>${icons.spark(15)} 配對消消樂</span>
    </button>
    <button class="toc-link ${r.view === 'practice' && r.sub === 'listen' ? 'active' : ''}" type="button" data-go="#/practice/listen">
      <span>${icons.volume(15)} 聽音辨詞挑戰</span>
    </button>
    <button class="toc-link ${r.view === 'practice' && r.sub === 'cards' ? 'active' : ''}" type="button" data-go="#/practice/cards">
      <span>${icons.cards(15)} 72 張科學閃卡</span>
    </button>

    <div class="toc-group">12 週與面試實戰</div>
    <button class="toc-link ${r.view === 'industry' ? 'active' : ''}" type="button" data-go="#/industry">
      <span>${icons.layers(15)} 半導體產業地圖</span>
    </button>
    <button class="toc-link ${r.view === 'catalog' || r.view === 'week' ? 'active' : ''}" type="button" data-go="#/catalog">
      <span>${icons.book(15)} 12 週主線課程</span>
      <span class="mono" style="font-size:0.72rem">${overallWeeksPct()}%</span>
    </button>
    <button class="toc-link ${r.view === 'interview' ? 'active' : ''}" type="button" data-go="#/interview/0">
      <span>${icons.mic(15)} 外商一面 32 題</span>
      <span class="mono" style="font-size:0.72rem">${getChapterPct(d, 'interview', 32)}%</span>
    </button>
    <button class="toc-link ${r.view === 'sop' ? 'active' : ''}" type="button" data-go="#/sop/0">
      <span>${icons.shield(15)} 英文 SOP 6 套</span>
      <span class="mono" style="font-size:0.72rem">${getChapterPct(d, 'sop', 6)}%</span>
    </button>

    <div style="margin-top:auto;padding-top:14px;font-size:0.74rem;color:var(--ink-3)">
      v<span class="mono">${esc(app.data.manifest.version)}</span> · 882 雙聲線音檔
    </div>`;
}

// ==========================================
// VIEW 1: HOME (Airy Hub + Resume + Bookmarks + 8 Clean Tiles)
// ==========================================
function renderHome() {
  const p = prof();
  const d = pdata();
  const lr = d.lastRead;
  const bms = d.bookmarks || [];
  const due = getDueCards(d, app.data.flashcards.cards).length;
  const mistakes = Object.keys(d.mistakes || {}).length;
  const streak = getStreakDays(d);

  const tiles = [
    { route: '#/phonics', icon: 'volume', cls: '', title: '發音與音節', desc: 'A–Z 發音・拆音節拍點・8 大雷區', meta: '零基礎起點' },
    { route: '#/memory', icon: 'brain', cls: 'ok', title: '科學記單字', desc: '16 字根積木・12 組反義速記', meta: '背 1 抵 4' },
    { route: '#/grammar/0', icon: 'puzzle', cls: '', title: '圖解文法館', desc: '8 套視覺文法＋動手積木造句', meta: '互動拼句' },
    { route: '#/glossary', icon: 'search', cls: 'ok', title: '300 詞總庫', desc: '產業・辦公室・出差即時查聽', meta: '300 核心詞' },
    { route: '#/office/office', icon: 'mail', cls: 'warm', title: '辦公室溝通', desc: '日常・Teams 會議・6 套 Email', meta: '職場必備' },
    { route: '#/practice/pictures', icon: 'image', cls: 'warm', title: '看圖點字與遊戲', desc: '3 張互動圖解・配對・聽音辨詞', meta: '動手互動' },
    { route: '#/catalog', icon: 'book', cls: '', title: '12 週主線課', desc: '4 階段分頁・零壓力循序破關', meta: `${overallWeeksPct()}% 完成` },
    { route: '#/interview/0', icon: 'mic', cls: 'warm', title: '面試 32 題＋SOP', desc: '男主管提問＋6 套英文 SOP 速讀', meta: '雙聲線實戰' },
  ];

  return `
    <div class="device-strip">
      <div class="device-strip-left">
        ${icons.device(15)}
        <span class="device-strip-text"><strong>${esc(p.name)}</strong> · ${esc(app.store.deviceLabel)}</span>
      </div>
      <button class="chip-ctrl" type="button" data-open-profile>切換人／外觀</button>
    </div>

    <h1 class="ch-title">半導體 FSE 英文實戰手冊</h1>
    <p class="lead">零基礎起步：先看圖、聽音、動手玩，再練職場口語與外商一面。</p>

    <section class="resume-hero" aria-label="繼續上次閱讀">
      <div class="resume-top">
        <span class="tag accent">${icons.bookmarkFill(12)} ${lr ? '上次閱讀書籤' : '推薦起點'}</span>
        ${lr ? `<span class="mono" style="font-size:0.76rem;color:var(--ink-3)">${esc(formatRelativeTime(lr.updatedAt))}</span>` : '<span class="tag">300 詞＋互動圖解</span>'}
      </div>
      ${lr ? `
        <h2 class="resume-title">${esc(lr.title)}</h2>
        <p class="resume-sub">${esc(lr.subtitle)}</p>
        <div class="progress-track"><div class="progress-fill" style="width:${lr.progressPct}%"></div></div>
        <button class="btn-primary" type="button" data-go="${esc(lr.route)}">
          繼續上次進度（${lr.progressPct}%） ${icons.arrowRight(17)}
        </button>
      ` : `
        <h2 class="resume-title">看圖聽發音，零基礎無痛起步</h2>
        <p class="resume-sub">自動替「${esc(p.name)}」保留閱讀位置與個人書籤。</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">
          <button class="btn-primary" type="button" data-go="#/practice/pictures">${icons.image(16)} 看圖點字</button>
          <button class="btn-secondary" style="min-height:48px" type="button" data-go="#/phonics">${icons.volume(16)} 學發音音節</button>
        </div>
      `}
    </section>

    <div class="quiet-stats" aria-label="學習摘要">
      <div class="qs-item"><span class="qs-num mono">${streak}</span><span class="qs-lbl">練習天數</span></div>
      <div class="qs-item"><span class="qs-num mono">${bms.length}</span><span class="qs-lbl">我的書籤</span></div>
      <div class="qs-item"><span class="qs-num mono">${due}</span><span class="qs-lbl">待刷閃卡</span></div>
      <div class="qs-item"><span class="qs-num mono">${mistakes}</span><span class="qs-lbl">錯題待清</span></div>
    </div>

    ${bms.length ? `
      <div class="row-between" style="margin-bottom:8px">
        <h2 class="sec-title" style="margin:0">我的書籤收藏</h2>
        <span class="mono" style="font-size:0.78rem;color:var(--ink-3)">${bms.length} 個</span>
      </div>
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
              ${icons.bookmarkFill(15)}
            </button>
          </div>`).join('')}
      </div>` : ''}

    <h2 class="sec-title" style="margin-top:4px">選擇今天要練的專館</h2>
    <div class="topic-grid">
      ${tiles.map((t) => `
        <button class="topic-tile" type="button" data-go="${t.route}">
          <div>
            <div class="topic-tile-top">
              <span class="topic-ic ${t.cls}">${icons[t.icon](18)}</span>
              <span style="font-size:0.73rem;color:var(--ink-3);white-space:nowrap">${esc(t.meta)}</span>
            </div>
            <div class="topic-name" style="margin-top:10px">${esc(t.title)}</div>
            <div class="topic-desc" style="margin-top:3px">${esc(t.desc)}</div>
          </div>
        </button>`).join('')}
    </div>`;
}

// ==========================================
// VIEW 2: PHONICS & SYLLABLE LAB (Interactive Tapper + A-Z + 8 Traps)
// ==========================================
function renderPhonics() {
  const ph = app.data.phonics;
  const tab = app.phonicsTab || 'syllables';
  let body = '';

  if (tab === 'syllables') {
    body = `
      ${svgStressWave()}
      <div class="topic-grid" style="margin-bottom:16px">
        ${ph.syllableRules.map((r) => `
          <div class="focus-stage" style="margin:0;padding:14px">
            <span class="tag accent mono">招式 ${esc(r.no)}</span>
            <div style="font-weight:600;font-size:0.95rem;margin-top:8px">${esc(r.title)}</div>
            <div style="font-size:0.82rem;color:var(--ink-2);margin-top:4px;line-height:1.5">${esc(r.short)}</div>
          </div>`).join('')}
      </div>

      <h2 class="sec-title">動手點按：音節重音拍點器</h2>
      <p class="lead" style="margin-bottom:12px">點每個音節方塊感受重音節拍，再按發音鈕跟著女老師唸兩遍。</p>

      ${ph.syllableDrills.map((d, di) => `
        <article class="focus-stage" style="padding:14px 16px">
          <div class="row-between">
            <div>
              <strong style="font-size:1.08rem">${esc(d.en)}</strong>
              <span style="font-size:0.86rem;color:var(--ink-2);margin-inline-start:8px">${esc(d.zh)}</span>
            </div>
            <button class="icon-btn" type="button" data-audio-play="${esc(d.audio)}" data-fallback="${esc(d.en)}" aria-label="播放 ${esc(d.en)}">
              <span class="a-ic">${icons.play(15)}</span>
            </button>
          </div>
          <div class="syl-row">
            ${d.parts.map((part, pi) => {
              const key = `${di}_${pi}`;
              const isStress = pi === d.stress;
              return `
                <button class="syl-block ${isStress ? 'stress' : ''} ${app.sylPop === key ? 'pop' : ''}" type="button"
                  data-syl-tap="${key}" data-syl-stress="${isStress ? '1' : '0'}" data-syl-audio="${esc(d.audio)}" data-syl-en="${esc(d.en)}">
                  ${esc(part)}
                </button>`;
            }).join('')}
          </div>
        </article>`).join('')}`;
  } else if (tab === 'alphabet') {
    const cur = ph.alphabet.find((a) => a.letter === app.phonicsLetter) || ph.alphabet[0];
    body = `
      <p class="lead" style="margin-bottom:8px">點任一英文字母，立刻看自然發音口訣與半導體現場代表字。</p>
      <div class="alpha-grid">
        ${ph.alphabet.map((a) => `
          <button class="alpha-tile ${a.letter === cur.letter ? 'active' : ''}" type="button" data-alpha="${a.letter}">
            ${a.letter}
          </button>`).join('')}
      </div>
      <section class="focus-stage">
        <div class="row-between">
          <span style="font-size:2rem;font-weight:700;color:var(--accent)" class="mono">${esc(cur.letter)} / ${esc(cur.letter.toLowerCase())}</span>
          <span class="tag accent">${esc(cur.sound)}</span>
        </div>
        <div class="plain-words"><strong>發音嘴型口訣：</strong>${esc(cur.tip)}</div>
        <div class="row-between" style="padding-top:6px">
          <div>
            <span style="font-size:0.82rem;color:var(--ink-2)">現場代表字</span>
            <div style="font-size:1.18rem;font-weight:600">${esc(cur.sample)} <span style="font-size:0.9rem;color:var(--ink-2)">${esc(cur.zh)}</span></div>
          </div>
          <button class="btn-secondary" type="button" data-speak-text="${esc(cur.sample)}">${icons.volume(15)} 聽示範</button>
        </div>
      </section>`;
  } else {
    body = `
      <p class="lead" style="margin-bottom:12px">台灣工程師最容易唸錯的 8 大發音地雷——改掉這 8 個，外籍主管立刻聽得懂你在講什麼！</p>
      ${ph.traps.map((t) => `
        <article class="focus-stage">
          <div class="row-between">
            <strong style="font-size:1.12rem">${esc(t.pair)}</strong>
            <button class="audio-btn" style="min-height:38px;padding:0 12px" type="button" data-audio-play="${esc(t.audio)}" data-fallback="${esc(t.pair)}">
              <span class="a-ic">${icons.play(14)}</span> 聽正解
            </button>
          </div>
          <div class="callout-danger" style="margin:10px 0 8px;padding:9px 12px">${esc(t.wrong)}</div>
          <div class="callout-ok" style="margin:0 0 8px;padding:9px 12px"><strong>${esc(t.right)}</strong></div>
          <div style="font-size:0.86rem;color:var(--ink-2)">${esc(t.mouth)}</div>
        </article>`).join('')}`;
  }

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        ${bookmarkBtnHTML('ch_phonics', '#/phonics', '發音與音節特訓館', '基礎特訓')}
      </div>
    </div>

    <h1 class="ch-title">${esc(ph.title)}</h1>
    <div class="one-line-box"><span class="one-line-tag">核心心法</span>${esc(ph.oneLine)}</div>

    <div class="subtab-bar cols-3">
      <button class="subtab-btn ${tab === 'syllables' ? 'active' : ''}" type="button" data-phonics-tab="syllables">音節拍點</button>
      <button class="subtab-btn ${tab === 'alphabet' ? 'active' : ''}" type="button" data-phonics-tab="alphabet">A–Z 發音</button>
      <button class="subtab-btn ${tab === 'traps' ? 'active' : ''}" type="button" data-phonics-tab="traps">8 大雷區</button>
    </div>

    ${body}

    <footer class="chapter-footer">
      <button class="ch-foot-btn" type="button" data-go="#/home"><span class="ch-foot-k">返回</span><span class="ch-foot-v">主頁</span></button>
      <button class="ch-foot-btn next" type="button" data-go="#/memory"><span class="ch-foot-k">下一館</span><span class="ch-foot-v">科學記單字法</span></button>
    </footer>`;
}

// ==========================================
// VIEW 3: MEMORY & WORD-ROOT LAB
// ==========================================
function renderMemory() {
  const mem = app.data.memory;
  const tab = app.memoryTab || 'methods';
  let body = '';

  if (tab === 'methods') {
    body = `
      ${svgRootLego()}
      ${mem.methods.map((m) => `
        <article class="focus-stage" style="padding:15px 16px">
          <div class="row-between">
            <strong style="font-size:1.02rem">${esc(m.no)}. ${esc(m.name)}</strong>
            <span class="tag accent">必學</span>
          </div>
          <div style="font-size:0.88rem;color:var(--accent);font-weight:600;margin-top:4px">${esc(m.short)}</div>
          <p class="zh-line" style="margin-top:6px;margin-bottom:0">${esc(m.how)}</p>
        </article>`).join('')}
      <button class="btn-primary" type="button" data-go="#/practice/match">${icons.spark(17)} 馬上玩「中英配對消消樂」驗證記憶</button>`;
  } else if (tab === 'roots') {
    const list = app.rootFilter === 'all' ? mem.roots : mem.roots.filter((r) => r.kind === app.rootFilter);
    body = `
      <div class="filter-grid">
        ${[['all', '全部(16)'], ['字首', '字首'], ['字根', '字根'], ['字尾', '字尾']].map(([k, lbl]) => `
          <button class="filter-pill ${app.rootFilter === k ? 'active' : ''}" type="button" data-root-filter="${k}">${lbl}</button>`).join('')}
      </div>
      ${list.map((r) => `
        <article class="focus-stage" style="padding:14px 16px">
          <div class="row-between">
            <span class="mono" style="font-size:1.15rem;font-weight:700;color:var(--accent)">${esc(r.part)}</span>
            <span class="tag">${esc(r.kind)}</span>
          </div>
          <div style="font-size:0.92rem;font-weight:600;margin:4px 0 8px">意思：${esc(r.meaning)}</div>
          <div class="gloss-row" style="margin-top:0">
            ${r.words.map((w) => `<span class="gloss-chip">${esc(w)}</span>`).join('')}
          </div>
        </article>`).join('')}`;
  } else {
    body = `
      <p class="lead" style="margin-bottom:12px">成對一起聽、一次記兩個相反詞，記憶速度加倍！</p>
      ${mem.antonyms.map((pair) => `
        <article class="focus-stage" style="padding:14px">
          <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center">
            <button class="btn-secondary" style="flex-direction:column;min-height:66px;padding:8px;white-space:normal" type="button"
              data-audio-play="${esc(pair.audioA)}" data-fallback="${esc(pair.a)}">
              <span style="font-weight:700;color:var(--accent)">${esc(pair.a)}</span>
              <span style="font-size:0.78rem;color:var(--ink-2)">${esc(pair.aZh)}</span>
            </button>
            <span style="color:var(--ink-3);font-weight:700">↔</span>
            <button class="btn-secondary" style="flex-direction:column;min-height:66px;padding:8px;white-space:normal" type="button"
              data-audio-play="${esc(pair.audioB)}" data-fallback="${esc(pair.b)}">
              <span style="font-weight:700;color:var(--warm)">${esc(pair.b)}</span>
              <span style="font-size:0.78rem;color:var(--ink-2)">${esc(pair.bZh)}</span>
            </button>
          </div>
        </article>`).join('')}`;
  }

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        ${bookmarkBtnHTML('ch_memory', '#/memory', '科學記單字教學館', '記憶心法')}
      </div>
    </div>

    <h1 class="ch-title">${esc(mem.title)}</h1>
    <div class="one-line-box"><span class="one-line-tag">背詞捷徑</span>${esc(mem.oneLine)}</div>

    <div class="subtab-bar cols-3">
      <button class="subtab-btn ${tab === 'methods' ? 'active' : ''}" type="button" data-memory-tab="methods">4 大記憶法</button>
      <button class="subtab-btn ${tab === 'roots' ? 'active' : ''}" type="button" data-memory-tab="roots">16 字根積木</button>
      <button class="subtab-btn ${tab === 'antonyms' ? 'active' : ''}" type="button" data-memory-tab="antonyms">12 組反義詞</button>
    </div>

    ${body}

    <footer class="chapter-footer">
      <button class="ch-foot-btn" type="button" data-go="#/phonics"><span class="ch-foot-k">上一館</span><span class="ch-foot-v">發音與音節</span></button>
      <button class="ch-foot-btn next" type="button" data-go="#/grammar/0"><span class="ch-foot-k">下一館</span><span class="ch-foot-v">8 套圖解文法</span></button>
    </footer>`;
}

// ==========================================
// VIEW 4: VISUAL GRAMMAR LAB (8 SVG Blueprints + Interactive Lego Sentence Builder!)
// ==========================================
function ensureGramBuilder(lesson) {
  if (!app.gramBuild[lesson.id]) {
    const tokens = lesson.builder.tokens.map((text, idx) => ({ idx, text }));
    let pool = shuffle(tokens);
    if (pool.every((t, i) => t.idx === i) && pool.length > 1) [pool[0], pool[1]] = [pool[1], pool[0]];
    app.gramBuild[lesson.id] = { pool, picked: [], status: '' };
  }
  return app.gramBuild[lesson.id];
}

function renderGrammar(rawIdx) {
  const gr = app.data.grammar;
  const idx = Math.max(0, Math.min(rawIdx, gr.lessons.length - 1));
  const l = gr.lessons[idx];
  const diagFn = DIAGRAMS[l.diagram];
  const gb = ensureGramBuilder(l);

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        ${bookmarkBtnHTML(`gram_${l.id}`, `#/grammar/${idx}`, `圖解文法：${l.short}`, '圖解文法')}
      </div>
    </div>

    <h1 class="ch-title">${esc(gr.title)}</h1>

    <div class="pill-scroll" aria-label="切換 8 套圖解文法">
      ${gr.lessons.map((item, i) => `
        <button class="scroll-pill ${i === idx ? 'active' : ''}" type="button" data-go="#/grammar/${i}">
          ${esc(item.short)}
        </button>`).join('')}
    </div>

    ${diagFn ? diagFn() : ''}

    <article class="focus-stage">
      <span class="tag accent mono">文法 ${idx + 1} / ${gr.lessons.length}</span>
      <h2 style="margin:10px 0 6px;font-size:1.08rem;font-weight:600">${esc(l.title)}</h2>
      <p class="zh-line">${esc(l.rule)}</p>
      <div class="callout-warn" style="margin-bottom:0"><strong>台式常犯錯：</strong>${esc(l.pitfall)}</div>
    </article>

    <section class="focus-stage">
      <h3 style="margin:0 0 8px;font-size:1rem;font-weight:600">行業與職場實戰例句</h3>
      ${l.examples.map((ex, ei) => `
        <div style="${ei > 0 ? 'padding-top:12px;margin-top:12px;border-top:1px solid var(--border)' : ''}">
          ${bilingualBlockHTML({ en: ex.en, zh: ex.zh, cueZh: ex.zh })}
          ${audioControlsHTML(ex.audioId, 'teacher_f', ex.en, { label: `聽例句 ${ei + 1}`, showLoop: false })}
        </div>`).join('')}
    </section>

    <section class="focus-stage" aria-label="互動積木造句練習">
      <div class="row-between">
        <span class="tag ok">${icons.puzzle(13)} 互動積木造句</span>
        <button class="chip-ctrl" type="button" data-gb-reset="${l.id}">重排</button>
      </div>
      <p style="font-weight:600;margin:10px 0 6px">${esc(l.builder.zhPrompt)}</p>

      <div class="answer-slot ${gb.status}">
        ${gb.picked.length
          ? gb.picked.map((tok, pi) => `
              <button class="token-chip picked" type="button" data-gb-unpick="${l.id}" data-pos="${pi}">${esc(tok.text)}</button>`).join('')
          : `<span style="font-size:0.84rem;color:var(--ink-3)">依序點下方英文詞塊，拼出正確句子…</span>`}
      </div>

      <div class="token-tray">
        ${gb.pool.map((tok) => {
          const used = gb.picked.some((p) => p.idx === tok.idx);
          return `
            <button class="token-chip ${used ? 'used' : ''}" type="button" data-gb-pick="${l.id}" data-tidx="${tok.idx}">
              ${esc(tok.text)}
            </button>`;
        }).join('')}
      </div>

      ${gb.status === 'ok' ? `
        <div class="callout-ok" style="margin-bottom:0">
          <strong>拼對了！</strong>這句結構完全正確，按一下聽女老師唸：
          ${audioControlsHTML(l.builder.audioId, 'teacher_f', l.builder.tokens.join(' '), { showLoop: false, label: '聽完整正確句' })}
        </div>` : gb.status === 'wrong' ? `
        <div class="callout-warn" style="margin-bottom:0">順序還差一點點！點上方已選詞塊可退回，或按「重排」再試一次。</div>` : ''}
    </section>

    <div class="stepper-bar">
      <button class="step-nav-btn" type="button" data-go="#/grammar/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>${icons.arrowLeft(16)} 上一套</button>
      <span class="step-counter mono">${idx + 1} / ${gr.lessons.length}</span>
      ${idx < gr.lessons.length - 1
        ? `<button class="step-nav-btn primary" type="button" data-go="#/grammar/${idx + 1}">下一套文法 ${icons.arrowRight(16)}</button>`
        : `<button class="step-nav-btn primary" type="button" data-go="#/office/office">進辦公室英文 ${icons.arrowRight(16)}</button>`}
    </div>`;
}

// ==========================================
// VIEW 5: OFFICE, MEETING, EMAIL & DAILY COMMUNICATION
// ==========================================
function renderOffice(sub, rawIdx) {
  const off = app.data.office;
  const tab = ['office', 'meeting', 'emails', 'daily'].includes(sub) ? sub : 'office';
  let body = '';

  if (tab === 'emails') {
    body = `
      <p class="lead" style="margin-bottom:12px">6 套外商工程師真實每天用的英文 Email 範本，點一下右上角即可直接複製套用！</p>
      ${off.emails.map((em) => `
        <article class="focus-stage">
          <div class="row-between">
            <strong style="font-size:0.98rem">${esc(em.title)}</strong>
            <button class="chip-ctrl" type="button" data-copy-email="${em.id}">${icons.copy(13)} 複製</button>
          </div>
          <div style="font-size:0.82rem;color:var(--accent);font-weight:600;margin-top:6px">Subject: ${esc(em.subject)}</div>
          <pre class="email-pre">${esc(em.body)}</pre>
          <div class="plain-words" style="margin-bottom:0"><strong>使用秘訣：</strong>${esc(em.zh)}</div>
        </article>`).join('')}`;
  } else {
    const sec = off.sections.find((s) => s.id === tab) || off.sections[0];
    const list = sec.items;
    const idx = Math.max(0, Math.min(rawIdx, list.length - 1));
    const item = list[idx];
    const isList = !!app.listMode[`off_${tab}`];

    body = isList ? `
      <section class="focus-stage" style="padding:6px 14px">
        ${list.map((it, i) => `
          <button class="mini-list-row" type="button" data-pick-office="${tab}" data-idx="${i}">
            <div style="min-width:0">
              <div style="font-size:0.76rem;color:var(--accent);font-weight:600">${esc(it.tag)}</div>
              <div style="font-weight:600;font-size:0.95rem;margin-top:2px">${esc(it.en)}</div>
              <div style="font-size:0.84rem;color:var(--ink-2)">${esc(it.zh)}</div>
            </div>
            <span class="tag">練習</span>
          </button>`).join('')}
      </section>
    ` : `
      <div class="progress-track"><div class="progress-fill" style="width:${Math.round(((idx + 1) / list.length) * 100)}%"></div></div>
      <article class="focus-stage">
        <div class="row-between">
          <span class="tag accent">${esc(item.tag)}</span>
          <span class="mono" style="font-size:0.8rem;color:var(--ink-3)">${idx + 1} / ${list.length}</span>
        </div>
        <div style="margin-top:10px">
          ${bilingualBlockHTML({ en: item.en, zh: item.zh, syllables: item.syllables, cueZh: `${item.tag}：${item.zh}` })}
        </div>
        ${audioControlsHTML(item.audioId, 'teacher_f', item.en, { label: '女老師帶唸' })}
        <div class="plain-words" style="margin-bottom:0"><strong>場景提示：</strong>${esc(item.tip)}</div>
      </article>
      <div class="stepper-bar">
        <button class="step-nav-btn" type="button" data-go="#/office/${tab}/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>${icons.arrowLeft(16)} 上一句</button>
        <span class="step-counter mono">${idx + 1} / ${list.length}</span>
        ${idx < list.length - 1
          ? `<button class="step-nav-btn primary" type="button" data-go="#/office/${tab}/${idx + 1}">下一句 ${icons.arrowRight(16)}</button>`
          : `<button class="step-nav-btn primary" type="button" data-go="#/office/emails">看 Email 範本 ${icons.arrowRight(16)}</button>`}
      </div>`;
  }

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        ${tab !== 'emails' ? `
          <button class="chip-ctrl" type="button" data-toggle-list="off_${tab}">
            ${app.listMode[`off_${tab}`] ? '單句專注' : '全部清單'}
          </button>` : ''}
        ${bookmarkBtnHTML(`off_${tab}`, `#/office/${tab}`, `辦公室溝通：${tab}`, '職場口語')}
      </div>
    </div>

    <h1 class="ch-title">${esc(off.title)}</h1>

    <div class="subtab-bar">
      <button class="subtab-btn ${tab === 'office' ? 'active' : ''}" type="button" data-go="#/office/office/0">辦公室</button>
      <button class="subtab-btn ${tab === 'meeting' ? 'active' : ''}" type="button" data-go="#/office/meeting/0">視訊會議</button>
      <button class="subtab-btn ${tab === 'emails' ? 'active' : ''}" type="button" data-go="#/office/emails">英文信件</button>
      <button class="subtab-btn ${tab === 'daily' ? 'active' : ''}" type="button" data-go="#/office/daily/0">生活出差</button>
    </div>

    ${body}`;
}

// ==========================================
// VIEW 6: INTERACTIVE PRACTICE CENTER (Clickable Picture Labs + Match Pairs + Listen Drill + 72 Flashcards)
// ==========================================
function startMatchGame(cat = 'all') {
  let pool = app.data.all300;
  if (cat === 'industry') pool = pool.filter((w) => ['week', 'fab', 'optics_mech'].includes(w.catGroup));
  else if (cat === 'office') pool = pool.filter((w) => ['office', 'meeting_email'].includes(w.catGroup));
  else if (cat === 'daily') pool = pool.filter((w) => ['daily_travel', 'verbs_interview'].includes(w.catGroup));

  const shortZh = (zh) => {
    const base = String(zh || '').split(/[（(]/)[0];
    const first = base.split(/[、，/]/)[0].trim();
    return first.length >= 2 ? first.slice(0, 7) : base.slice(0, 7);
  };
  const seenZh = new Set();
  const picked = [];
  for (const w of shuffle(pool)) {
    const lbl = shortZh(w.zh);
    if (!lbl || seenZh.has(lbl)) continue;
    seenZh.add(lbl);
    picked.push({ ...w, shortLabel: lbl });
    if (picked.length === 6) break;
  }
  const tiles = shuffle([
    ...picked.map((w, i) => ({ tid: `en_${i}`, pairId: i, kind: 'en', label: w.en, audio: w.audioWord })),
    ...picked.map((w, i) => ({ tid: `zh_${i}`, pairId: i, kind: 'zh', label: w.shortLabel, audio: w.audioWord })),
  ]);
  app.matchState = { cat, tiles, selectedId: null, matchedIds: [], wrongPair: [], moves: 0, startedAt: Date.now(), finishedSec: null };
}

function nextListenRound() {
  const pool = shuffle(app.data.all300);
  const target = pool[0];
  const distractors = pool.filter((w) => w.en !== target.en).slice(0, 3);
  const options = shuffle([target, ...distractors]);
  const prev = app.listenState || { streak: 0, total: 0 };
  app.listenState = { cur: target, options, picked: null, streak: prev.streak, total: prev.total };
}

function renderPractice(sub) {
  const tab = ['pictures', 'match', 'listen', 'cards'].includes(sub) ? sub : 'pictures';
  let body = '';

  if (tab === 'pictures') {
    const scene = PIC_SPOTS[app.picScene] || PIC_SPOTS.tools;
    const spotKey = scene.items[app.picSpot] ? app.picSpot : scene.defaultKey;
    const spot = scene.items[spotKey];

    body = `
      <div class="subtab-bar cols-3" style="margin-top:0">
        <button class="subtab-btn ${app.picScene === 'tools' ? 'active' : ''}" type="button" data-pic-scene="tools">工具安全</button>
        <button class="subtab-btn ${app.picScene === 'machine' ? 'active' : ''}" type="button" data-pic-scene="machine">機台構造</button>
        <button class="subtab-btn ${app.picScene === 'office' ? 'active' : ''}" type="button" data-pic-scene="office">辦公室桌</button>
      </div>

      ${scene.render(spotKey)}

      <article class="focus-stage">
        <div class="row-between">
          <span class="tag accent">已選取圖解項目</span>
          <button class="audio-btn" style="min-height:38px;padding:0 12px" type="button" data-audio-play="${esc(spot.audio)}" data-fallback="${esc(spot.en)}">
            <span class="a-ic">${icons.play(14)}</span> 再聽一次
          </button>
        </div>
        <div class="en-word" style="margin-top:10px">${esc(spot.en)}</div>
        <div class="syllable-pill">${esc(spot.syl)}</div>
        <div style="font-size:1.05rem;font-weight:600;margin-top:10px">${esc(spot.zh)}</div>
        <div class="plain-words" style="margin-bottom:0"><strong>現場說明：</strong>${esc(spot.tip)}</div>
      </article>`;
  } else if (tab === 'match') {
    if (!app.matchState) startMatchGame('all');
    const ms = app.matchState;
    const done = ms.matchedIds.length === 6;

    body = `
      <div class="filter-grid">
        ${[['all', '全 300 詞'], ['industry', '設備專業'], ['office', '辦公會議'], ['daily', '生活動詞']].map(([k, lbl]) => `
          <button class="filter-pill ${ms.cat === k ? 'active' : ''}" type="button" data-match-cat="${k}">${lbl}</button>`).join('')}
      </div>

      <section class="focus-stage">
        <div class="row-between" style="margin-bottom:8px">
          <span class="tag accent mono">已配對 ${ms.matchedIds.length} / 6</span>
          <button class="chip-ctrl" type="button" data-match-new>換新 6 組</button>
        </div>
        ${done ? `
          <div class="callout-ok" style="margin-top:4px">
            <strong>全部消滅！</strong>共花 <strong>${ms.finishedSec} 秒</strong>、嘗試 ${ms.moves} 次。
          </div>
          <button class="btn-primary" type="button" data-match-new>再玩一局（隨機新詞）</button>
        ` : `
          <div class="match-grid">
            ${ms.tiles.map((t) => {
              const matched = ms.matchedIds.includes(t.pairId);
              const selected = ms.selectedId === t.tid;
              const wrong = ms.wrongPair.includes(t.tid);
              return `
                <button class="match-tile ${matched ? 'matched' : ''} ${selected ? 'selected' : ''} ${wrong ? 'wrong' : ''}"
                  type="button" data-match-pick="${t.tid}">
                  ${esc(t.label)}
                </button>`;
            }).join('')}
          </div>`}
      </section>`;
  } else if (tab === 'listen') {
    if (!app.listenState) nextListenRound();
    const ls = app.listenState;
    const target = ls.cur;

    body = `
      <section class="focus-stage">
        <div class="row-between">
          <span class="tag accent">盲聽 4 選 1</span>
          <span class="tag ok mono">連對 ${ls.streak} 題</span>
        </div>
        <p class="zh-line" style="margin-top:10px">先按下方按鈕聽美式女老師唸出英文單字，再選出正確的意思：</p>
        ${audioControlsHTML(target.audioWord, 'teacher_f', target.en, { showLoop: false, label: '播題目發音（唸兩遍）' })}

        <div style="margin-top:12px">
          ${ls.options.map((opt, oi) => {
            const isRight = opt.en === target.en;
            let cls = 'quiz-opt';
            if (ls.picked != null) {
              if (isRight) cls += ' correct';
              else if (ls.picked === oi) cls += ' wrong';
            }
            return `
              <button class="${cls}" type="button" data-listen-pick="${oi}" ${ls.picked != null ? 'disabled' : ''}>
                <span class="quiz-letter mono">${['A', 'B', 'C', 'D'][oi]}</span>
                <span><strong>${esc(opt.zh)}</strong>${ls.picked != null ? `<br/><span class="mono" style="font-size:0.82rem;color:var(--accent)">${esc(opt.en)} · ${esc(opt.syllables)}</span>` : ''}</span>
              </button>`;
          }).join('')}
        </div>

        ${ls.picked != null ? `
          <div class="${ls.options[ls.picked].en === target.en ? 'callout-ok' : 'callout-warn'}" style="margin-top:14px">
            <strong>${ls.options[ls.picked].en === target.en ? '答對了！' : '這題記起來：'}</strong>
            ${esc(target.en)}（${esc(target.syllables)}）＝ ${esc(target.zh)}
          </div>
          <button class="btn-primary" type="button" data-listen-next>下一題聽力挑戰 ${icons.arrowRight(16)}</button>
        ` : ''}
      </section>`;
  } else {
    body = renderFlashcardsInner();
  }

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/glossary">查 300 詞</button>
      </div>
    </div>

    <h1 class="ch-title">互動練習與看圖點字中心</h1>

    <div class="subtab-bar">
      <button class="subtab-btn ${tab === 'pictures' ? 'active' : ''}" type="button" data-go="#/practice/pictures">看圖點字</button>
      <button class="subtab-btn ${tab === 'match' ? 'active' : ''}" type="button" data-go="#/practice/match">配對遊戲</button>
      <button class="subtab-btn ${tab === 'listen' ? 'active' : ''}" type="button" data-go="#/practice/listen">聽音辨詞</button>
      <button class="subtab-btn ${tab === 'cards' ? 'active' : ''}" type="button" data-go="#/practice/cards">72 閃卡</button>
    </div>

    ${body}`;
}

function renderFlashcardsInner() {
  const allCards = app.data.flashcards.cards;
  const d = pdata();
  const byWeek = app.fcWeek === 'all' ? allCards : allCards.filter((c) => String(c.week) === app.fcWeek);
  const filtered = app.fcFilter === 'all' ? byWeek : byWeek.filter((c) => c.layer === app.fcFilter);
  const due = getDueCards(d, filtered);
  const curCard = due[0] || null;
  const mistakes = Object.values(d.mistakes || {});
  const manifest = app.data.manifest;

  return `
    <div class="search-row" style="margin-bottom:10px">
      <select id="fc-week-select" class="field-select" style="flex:1" aria-label="依週次篩選閃卡">
        <option value="all" ${app.fcWeek === 'all' ? 'selected' : ''}>全部 12 週（72 張）</option>
        ${app.data.weeks.map((wk) => `
          <option value="${wk.week}" ${app.fcWeek === String(wk.week) ? 'selected' : ''}>第 ${wk.week} 週（6 張）</option>`).join('')}
      </select>
    </div>

    <div class="filter-grid">
      ${[['all', `全部(${byWeek.length})`], ['L1', 'L1 認詞'], ['L2', 'L2 句骨'], ['L3', 'L3 陷阱']].map(([k, lbl]) => `
        <button class="filter-pill ${app.fcFilter === k ? 'active' : ''}" type="button" data-fc-filter="${k}">${lbl}</button>`).join('')}
    </div>

    ${app.fcLastMsg ? `<div class="callout-ok">${esc(app.fcLastMsg)}</div>` : ''}

    ${curCard ? `
      <section class="focus-stage" style="min-height:220px">
        <div class="row-between">
          <span class="tag ${curCard.layer === 'L3' ? 'trap' : 'accent'}">W${curCard.week} · ${esc(curCard.layerName)}</span>
          <span class="tag mono">待刷 ${due.length}</span>
        </div>
        <div style="font-size:1.28rem;font-weight:600;line-height:1.45;margin:14px 0 6px">${esc(curCard.front)}</div>
        <div style="font-size:0.88rem;color:var(--ink-2)">${esc(curCard.frontHint)}</div>
        ${curCard.audio ? audioControlsHTML(curCard.audio, 'teacher_f', curCard.front, { showLoop: false, label: '聽女老師唸' }) : ''}

        ${app.fcFlipped ? `
          <hr class="divider" />
          <div style="font-size:1.04rem;font-weight:600;margin-bottom:6px">${esc(curCard.back)}</div>
          <div class="zh-line" style="font-size:0.86rem">${esc(curCard.note)}</div>
          <div class="rate-grid">
            <button class="rate-btn r1" type="button" data-fc-grade="${curCard.id}" data-rating="1">再練（10分）</button>
            <button class="rate-btn r2" type="button" data-fc-grade="${curCard.id}" data-rating="2">有點卡（半天）</button>
            <button class="rate-btn r3" type="button" data-fc-grade="${curCard.id}" data-rating="3">記住（1–3天）</button>
            <button class="rate-btn r4" type="button" data-fc-grade="${curCard.id}" data-rating="4">秒答（3–7天）</button>
          </div>
        ` : `
          <button class="btn-primary" style="margin-top:16px" type="button" data-fc-flip>翻看答案</button>`}
      </section>
    ` : `
      <section class="focus-stage">
        <div class="callout-ok" style="margin-top:0">這組到期閃卡已全數清零！</div>
        <button class="btn-secondary" type="button" data-fc-reset-due>立刻重刷這組</button>
      </section>`}

    <h2 class="sec-title">自動錯題本（${mistakes.length} 題）</h2>
    ${mistakes.length ? mistakes.map((m) => `
      <article class="focus-stage">
        <div class="row-between">
          <span class="tag trap">錯 ${m.count} 次</span>
          <button class="chip-ctrl" type="button" data-clear-mistake="${esc(m.id)}">已懂移出</button>
        </div>
        <p style="font-weight:600;margin:10px 0 8px">${esc(m.prompt)}</p>
        <div class="callout-ok" style="margin:0">
          <strong>正解：</strong>${esc(m.rightAnswer)}<br />
          <span style="font-size:0.85rem">${esc(m.tip)}</span>
        </div>
      </article>`).join('') : `<div class="plain-words">目前沒有錯題！各週小測答錯會自動收集在這裡。</div>`}

    <h2 class="sec-title">教材版本</h2>
    <section class="focus-stage">
      <div class="row-between">
        <div>
          <div style="font-weight:600">版本 <span class="mono">v${esc(manifest.version)}</span></div>
          <div style="font-size:0.82rem;color:var(--ink-2)">更新：${esc(manifest.updatedAt)}</div>
        </div>
        <button class="btn-secondary" type="button" id="btn-check-update">${icons.refresh(15)} 檢查更新</button>
      </div>
    </section>`;
}

// ==========================================
// VIEW 7: 300-WORD FULL INDUSTRY + OFFICE GLOSSARY SEARCH
// ==========================================
function renderGlossaryResultsHTML() {
  const q = app.glossaryQuery.trim().toLowerCase();
  const cat = app.glossaryCat;
  const list = app.data.all300.filter((item) => {
    if (cat !== 'all' && item.catGroup !== cat) return false;
    if (!q) return true;
    return (
      item.en.toLowerCase().includes(q) ||
      item.zh.toLowerCase().includes(q) ||
      item.syllables.toLowerCase().includes(q) ||
      (item.memoryTip || '').toLowerCase().includes(q)
    );
  });

  if (!list.length) {
    return `<div class="plain-words">找不到「${esc(app.glossaryQuery)}」，試試搜英文片段（如 wafer、agenda、torque）或中文。</div>`;
  }

  const shown = list.slice(0, 80);
  return `
    <div style="font-size:0.83rem;color:var(--ink-2);margin-bottom:8px">共 <strong>${list.length}</strong> / ${app.data.all300.length} 詞 · 點音鈕聽發音，點字看例句</div>
    <section class="focus-stage" style="padding:4px 14px">
      ${shown.map((v, si) => `
        <details style="${si < shown.length - 1 ? 'border-bottom:1px solid var(--border);' : ''}padding:10px 0">
          <summary style="list-style:none;display:flex;align-items:center;gap:10px;cursor:pointer">
            <button class="icon-btn" type="button" data-audio-play="${esc(v.audioWord)}" data-fallback="${esc(v.en)}" aria-label="播放 ${esc(v.en)}">
              <span class="a-ic">${icons.play(15)}</span>
            </button>
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:nowrap">
                <strong style="font-size:0.98rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(v.en)}</strong>
                <span class="mini-tag">${esc(v.badgeLabel)}</span>
              </div>
              <div style="font-size:0.8rem;color:var(--accent);font-weight:600" class="mono">${esc(v.syllables)}</div>
              <div style="font-size:0.86rem;color:var(--ink-2)">${esc(v.zh)}</div>
            </div>
            <span style="color:var(--ink-3)">${icons.chevron(16)}</span>
          </summary>
          <div style="padding:10px 0 4px 50px">
            <div style="font-size:0.84rem;color:var(--ink-2);margin-bottom:6px"><strong>記憶提示：</strong>${esc(v.memoryTip)}</div>
            <div style="font-size:0.92rem;font-weight:500">${esc(v.exampleEn)}</div>
            <div style="font-size:0.84rem;color:var(--ink-2);margin-bottom:6px">${esc(v.exampleZh)}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="chip-ctrl" type="button" data-audio-play="${esc(v.audioEx)}" data-fallback="${esc(v.exampleEn)}">聽例句</button>
              ${v.weekId ? `<button class="chip-ctrl" type="button" data-go="#/week/${v.weekId}/vocab/${v.vIdx}">開專注卡</button>` : ''}
            </div>
          </div>
        </details>`).join('')}
      ${list.length > 80 ? `<div style="padding:12px 0;text-align:center;font-size:0.83rem;color:var(--ink-3)">僅顯示前 80 筆，請輸入關鍵字或選分類精準篩選</div>` : ''}
    </section>`;
}

function renderGlossary() {
  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/practice/match">${icons.spark(13)} 配對練詞</button>
      </div>
    </div>

    <h1 class="ch-title">300 核心詞全書總庫</h1>
    <p class="lead">涵蓋半導體製程、光學機電、辦公室、會議郵件與海外出差，點字即展開例句與記憶提示。</p>

    <div class="search-row">
      <div class="search-box">
        <span class="search-ic">${icons.search(17)}</span>
        <input id="glossary-search" class="search-input" type="search" enterkeyhint="search" value="${esc(app.glossaryQuery)}"
          placeholder="搜尋英文或中文（如 wafer、agenda、扭力）" autocomplete="off" />
      </div>
      <select id="glossary-cat" class="field-select" aria-label="依主題分類篩選">
        <option value="all" ${app.glossaryCat === 'all' ? 'selected' : ''}>全部 300 詞</option>
        <option value="week" ${app.glossaryCat === 'week' ? 'selected' : ''}>12 週主線（144 詞）</option>
        <option value="fab" ${app.glossaryCat === 'fab' ? 'selected' : ''}>晶圓與封裝（26 詞）</option>
        <option value="optics_mech" ${app.glossaryCat === 'optics_mech' ? 'selected' : ''}>光學機電儀表（22 詞）</option>
        <option value="office" ${app.glossaryCat === 'office' ? 'selected' : ''}>辦公室日常（30 詞）</option>
        <option value="meeting_email" ${app.glossaryCat === 'meeting_email' ? 'selected' : ''}>會議與郵件（30 詞）</option>
        <option value="daily_travel" ${app.glossaryCat === 'daily_travel' ? 'selected' : ''}>生活與出差（24 詞）</option>
        <option value="verbs_interview" ${app.glossaryCat === 'verbs_interview' ? 'selected' : ''}>萬用動詞素質（24 詞）</option>
      </select>
    </div>

    <div id="glossary-results">${renderGlossaryResultsHTML()}</div>`;
}

// ==========================================
// VIEW 8: 12-WEEK CATALOG (Airy 4-Phase Tabbed Cards — ZERO Cluttered Text Walls!)
// ==========================================
function renderCatalog() {
  const phases = app.data.roadmap.phases;
  const curPhase = phases.find((p) => p.id === app.catalogPhase) || phases[0];

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/industry">${icons.layers(13)} 產業地圖</button>
      </div>
    </div>

    <h1 class="ch-title">12 週主線課程館</h1>
    <p class="lead">按 4 階段分頁閱讀，每週拆成 12 詞、句骨、口語與 4 題小測。</p>

    <div class="subtab-bar" role="tablist" aria-label="切換學習階段">
      ${phases.map((p) => `
        <button class="subtab-btn ${p.id === curPhase.id ? 'active' : ''}" type="button" data-phase-tab="${p.id}">
          ${esc(p.shortTab)}
        </button>`).join('')}
    </div>

    <div class="one-line-box" style="margin-top:0">
      <div class="row-between" style="margin-bottom:4px">
        <strong style="color:var(--accent)">${esc(curPhase.name)}</strong>
        <span class="tag accent mono">${esc(curPhase.range)}</span>
      </div>
      <div>${esc(curPhase.goal)}</div>
    </div>

    ${curPhase.weeks.map((wmeta) => {
      const wk = app.data.weekMap[wmeta.id];
      const pct = wk ? getWeekProgressPct(wk) : 0;
      return `
        <button class="week-card" type="button" data-go="#/week/${wmeta.id}/vocab/0">
          <div class="week-card-head">
            <div class="week-card-left">
              <span class="wk-num-badge mono">W${String(wmeta.week).padStart(2, '0')}</span>
              <span class="wk-title">${esc(wmeta.shortTitle)}</span>
            </div>
            <span class="tag ${pct === 100 ? 'ok' : pct > 0 ? 'accent' : ''} mono">${pct}%</span>
          </div>
          <p class="wk-summary">${esc(wmeta.summary)}</p>
          <div class="meta-row">
            <div class="tag-row">
              ${(wmeta.tags || []).map((t) => `<span class="mini-tag">${esc(t)}</span>`).join('')}
            </div>
            <span class="meta-time mono">約 ${wmeta.minutes} 分</span>
          </div>
        </button>`;
    }).join('')}

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px">
      <button class="btn-secondary" type="button" data-go="#/phonics">${icons.volume(15)} 發音音節館</button>
      <button class="btn-secondary" type="button" data-go="#/grammar/0">${icons.puzzle(15)} 8 套圖解文法</button>
    </div>`;
}

// ==========================================
// VIEW 9: INDUSTRY MAP
// ==========================================
function renderIndustry() {
  const ind = app.data.industry;
  const mode = pdata().scaffold;
  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 課程館</button>
      <div class="ch-nav-right">
        ${bookmarkBtnHTML('ch_industry', '#/industry', '半導體設備產業地圖', '產業基礎')}
      </div>
    </div>

    <h1 class="ch-title">${esc(ind.title)}</h1>
    ${svgIndustryPipeline()}

    ${ind.domains.map((dom, i) => `
      <section class="focus-stage">
        <div style="font-weight:600;font-size:1.05rem">${i + 1}. ${esc(dom.category)}</div>
        <div style="font-size:0.8rem;color:var(--accent);font-weight:600;margin-top:3px">${esc(dom.examples)}</div>
        ${mode === 'full' ? `<div class="syllable-pill">${esc(dom.syllables)}</div>` : ''}
        <p class="zh-line" style="margin-top:8px">${esc(dom.zh)}</p>
        ${bilingualBlockHTML({ en: dom.spokenEn, zh: dom.spokenZh, cueZh: dom.zh })}
        ${audioControlsHTML(dom.audioId, 'teacher_f', dom.spokenEn)}
      </section>`).join('')}

    <details class="focus-stage" style="padding:14px 16px">
      <summary style="font-weight:600;color:var(--accent);cursor:pointer">展開：外商設備商參考與 Fab 縮寫對照</summary>
      <div class="ref-list" style="margin-top:10px">
        ${ind.referenceVendors.map((rv) => `<div class="ref-row"><div class="ref-key">${esc(rv.vendor)}</div><div class="ref-val">${esc(rv.focus)}</div></div>`).join('')}
        ${ind.fabGlossary.map((fg) => `<div class="ref-row"><div class="ref-key mono">${esc(fg.term)}</div><div class="ref-val">${esc(fg.zh)}</div></div>`).join('')}
      </div>
    </details>

    <footer class="chapter-footer">
      <button class="ch-foot-btn" type="button" data-go="#/home"><span class="ch-foot-k">返回</span><span class="ch-foot-v">主頁</span></button>
      <button class="ch-foot-btn next" type="button" data-go="#/week/w01/vocab/0"><span class="ch-foot-k">下一步</span><span class="ch-foot-v">W01 核心入門詞</span></button>
    </footer>`;
}

// ==========================================
// VIEW 10: WEEK READER (Focused 1-at-a-Time + Clean Progressive Disclosure)
// ==========================================
function renderWeek(weekId, tab, rawIdx) {
  const wk = app.data.weekMap[weekId] || app.data.weeks[0];
  const wkIndex = app.data.weeks.findIndex((x) => x.id === wk.id);
  const prevWk = app.data.weeks[wkIndex - 1];
  const nextWk = app.data.weeks[wkIndex + 1];
  const mode = pdata().scaffold;
  const diagramFn = wk.diagram ? DIAGRAMS[wk.diagram] : null;
  const shortTitle = app.data.roadmap.phases.flatMap((p) => p.weeks).find((x) => x.id === wk.id)?.shortTitle || wk.title;

  let bodyHTML = '';
  let bmHTML = '';
  let listToggleHTML = '';

  if (tab === 'vocab') {
    const vocab = wk.vocab;
    const idx = Math.max(0, Math.min(rawIdx, vocab.length - 1));
    const v = vocab[idx];
    const isList = !!app.listMode.vocab;
    bmHTML = !isList ? bookmarkBtnHTML(`${wk.id}_${v.id}`, `#/week/${wk.id}/vocab/${idx}`, `W${wk.week} ${v.en}`, `W${wk.week} 詞彙`) : '';
    listToggleHTML = `<button class="chip-ctrl" type="button" data-toggle-list="vocab">${isList ? '單詞專注' : '12 詞清單'}</button>`;

    bodyHTML = isList ? `
      <section class="focus-stage" style="padding:6px 14px">
        ${vocab.map((item, i) => `
          <button class="mini-list-row" type="button" data-pick-week-item="${wk.id}" data-tab="vocab" data-idx="${i}">
            <div style="min-width:0">
              <div style="font-weight:600;font-size:1rem">${i + 1}. ${esc(item.en)}</div>
              <div style="font-size:0.82rem;color:var(--ink-2)">${esc(item.syllables)} · ${esc(item.zh)}</div>
            </div>
            <span class="tag ${isBookmarked(pdata(), `${wk.id}_${item.id}`) ? 'warm' : ''}">${isBookmarked(pdata(), `${wk.id}_${item.id}`) ? '書籤' : '進'}</span>
          </button>`).join('')}
      </section>
    ` : `
      <div class="progress-track"><div class="progress-fill" style="width:${Math.round(((idx + 1) / vocab.length) * 100)}%"></div></div>
      <article class="focus-stage">
        <div class="row-between">
          <span class="tag accent mono">詞 ${idx + 1} / ${vocab.length}</span>
          <span style="font-size:0.78rem;color:var(--ink-3)">可點右上收藏書籤</span>
        </div>
        <div style="margin-top:12px">
          <div class="en-word">${mode === 'blind' ? `盲測 #${idx + 1}` : esc(v.en)}</div>
          ${mode === 'full' ? `<div class="syllable-pill">${esc(v.syllables)}</div>` : ''}
        </div>
        ${mode === 'full' || mode === 'bilingual'
          ? `<div style="font-size:1.06rem;font-weight:600;margin-top:10px">${esc(v.zh)}</div>`
          : `<div class="veil" data-veil>
               <div class="veil-label">${mode === 'blind' ? '盲測：先聽音再點開對照' : '輕點偷看中文'}</div>
               <div class="veil-content"><strong>${esc(v.en)}</strong> · ${esc(v.syllables)}<div class="zh-line">${esc(v.zh)}</div></div>
             </div>`}
        ${audioControlsHTML(v.audioWord, 'teacher_f', v.en, { label: '聽單字（唸兩遍）' })}

        <details class="deep-box" open>
          <summary><span>現場例句與跟讀</span><span class="chev">${icons.chevron(17)}</span></summary>
          ${bilingualBlockHTML({ en: v.exampleEn, zh: v.exampleZh, cueZh: v.exampleZh })}
          ${audioControlsHTML(v.audioEx, 'teacher_f', v.exampleEn, { label: '跟讀例句' })}
        </details>

        <details class="deep-box">
          <summary><span>嘴型提示、現場比喻與片語</span><span class="chev">${icons.chevron(17)}</span></summary>
          <div class="plain-words" style="margin-bottom:8px">
            <strong>發音嘴型：</strong>${esc(v.mouthTip)}<br />
            <strong>現場比喻：</strong>${esc(v.analogy)}
          </div>
          <div class="gloss-row">
            ${(v.gloss || []).map((g) => `<span class="gloss-chip"><span>${esc(g.en)}</span><span class="g-zh">${esc(g.zh)}</span></span>`).join('')}
          </div>
        </details>
      </article>
      <div class="stepper-bar">
        <button class="step-nav-btn" type="button" data-go="#/week/${wk.id}/vocab/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>${icons.arrowLeft(16)} 上一詞</button>
        <span class="step-counter mono">${idx + 1} / ${vocab.length}</span>
        ${idx < vocab.length - 1
          ? `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/vocab/${idx + 1}">下一詞 ${icons.arrowRight(16)}</button>`
          : `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/frames/0">去練句骨 ${icons.arrowRight(16)}</button>`}
      </div>`;
  } else if (tab === 'frames') {
    const frames = wk.frames;
    const idx = Math.max(0, Math.min(rawIdx, frames.length - 1));
    const f = frames[idx];
    const styled = esc(f.pattern).replace(/\[([^\]]+)\]/g, '<span class="slot-chip">[$1]</span>');
    bmHTML = bookmarkBtnHTML(`${wk.id}_${f.id}`, `#/week/${wk.id}/frames/${idx}`, `W${wk.week} 句骨`, `W${wk.week} 句骨`);
    bodyHTML = `
      ${idx === 0 && diagramFn ? diagramFn() : ''}
      <article class="focus-stage">
        <span class="tag accent mono">句骨 ${idx + 1} / ${frames.length}</span>
        <div class="en-sentence" style="font-size:1.12rem;font-weight:600;margin-top:10px">${styled}</div>
        <div class="zh-line">${esc(f.zh)}</div>
        <div class="plain-words">${esc(f.whyItWorks)}</div>
        <hr class="divider" />
        ${f.examples.map((ex, ei) => `
          <div style="${ei > 0 ? 'padding-top:12px;margin-top:12px;border-top:1px solid var(--border)' : ''}">
            ${bilingualBlockHTML({ en: ex.en, zh: ex.zh, cueZh: ex.zh })}
            ${audioControlsHTML(ex.audioId, 'teacher_f', ex.en, { label: `跟讀套用 ${ei + 1}` })}
          </div>`).join('')}
      </article>
      <div class="stepper-bar">
        <button class="step-nav-btn" type="button" data-go="#/week/${wk.id}/frames/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>${icons.arrowLeft(16)} 上一條</button>
        <span class="step-counter mono">${idx + 1} / ${frames.length}</span>
        ${idx < frames.length - 1
          ? `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/frames/${idx + 1}">下一條 ${icons.arrowRight(16)}</button>`
          : `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/spoken/0">去練口語 ${icons.arrowRight(16)}</button>`}
      </div>`;
  } else if (tab === 'spoken') {
    const list = wk.spoken;
    const idx = Math.max(0, Math.min(rawIdx, list.length - 1));
    const s = list[idx];
    bmHTML = bookmarkBtnHTML(`${wk.id}_${s.id}`, `#/week/${wk.id}/spoken/${idx}`, `W${wk.week} ${s.situation}`, `W${wk.week} 口語`);
    bodyHTML = `
      <article class="focus-stage">
        <div class="row-between">
          <span class="tag accent">${esc(s.situation)}</span>
          <span class="mono" style="font-size:0.8rem;color:var(--ink-3)">${idx + 1} / ${list.length}</span>
        </div>
        <div style="margin-top:10px">${bilingualBlockHTML({ en: s.en, zh: s.zh, syllables: s.syllables, cueZh: s.zh })}</div>
        ${audioControlsHTML(s.audioId, 'teacher_f', s.en, { label: '女老師帶唸' })}
        <div class="plain-words" style="margin-bottom:0">${esc(s.tip)}</div>
      </article>
      <div class="stepper-bar">
        <button class="step-nav-btn" type="button" data-go="#/week/${wk.id}/spoken/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>${icons.arrowLeft(16)} 上一句</button>
        <span class="step-counter mono">${idx + 1} / ${list.length}</span>
        ${idx < list.length - 1
          ? `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/spoken/${idx + 1}">下一句 ${icons.arrowRight(16)}</button>`
          : `<button class="step-nav-btn primary" type="button" data-go="#/week/${wk.id}/quiz">做 4 題小測 ${icons.arrowRight(16)}</button>`}
      </div>`;
  } else {
    const qs = wk.quickCheck;
    const d = pdata();
    const letters = ['A', 'B', 'C', 'D'];
    const solved = qs.filter((q) => d.quizDone?.[`${wk.id}_${q.id}`]?.ok).length;
    bodyHTML = `
      <div class="row-between" style="margin-bottom:10px">
        <span style="font-size:0.86rem;color:var(--ink-2)">答錯不扣分，自動收進錯題本</span>
        <span class="tag ok mono">答對 ${solved}/${qs.length}</span>
      </div>
      ${qs.map((q, qi) => {
        const rec = d.quizDone?.[`${wk.id}_${q.id}`];
        return `
          <article class="focus-stage">
            <div class="row-between"><span class="tag accent mono">第 ${qi + 1} 題</span><span class="tag">${esc(q.topicTag)}</span></div>
            <p style="font-weight:600;margin:10px 0 6px">${esc(q.prompt)}</p>
            ${q.options.map((opt, oi) => {
              let cls = 'quiz-opt';
              if (rec && rec.picked === oi) cls += oi === q.correct ? ' correct' : ' wrong';
              else if (rec && rec.ok && oi === q.correct) cls += ' correct';
              return `<button class="${cls}" type="button" data-quiz-week="${wk.id}" data-quiz-pick="${q.id}" data-opt="${oi}"><span class="quiz-letter mono">${letters[oi]}</span><span>${esc(opt.text)}</span></button>`;
            }).join('')}
            ${rec ? `<div class="${rec.ok ? 'callout-ok' : 'callout-warn'}" style="margin-bottom:0"><strong>${rec.ok ? '答對！' : '已進錯題本：'}</strong>${esc(q.options[rec.picked].explain)}</div>` : ''}
          </article>`;
      }).join('')}`;
  }

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/catalog">${icons.arrowLeft(16)} 課程館</button>
      <div class="ch-nav-right">${listToggleHTML}${bmHTML}</div>
    </div>

    <div class="pill-scroll" aria-label="切換週次">
      ${app.data.weeks.map((w) => `<button class="scroll-pill mono ${w.id === wk.id ? 'active' : ''}" type="button" data-go="#/week/${w.id}/vocab/0">W${String(w.week).padStart(2, '0')}</button>`).join('')}
    </div>

    <h1 class="ch-title">W${String(wk.week).padStart(2, '0')} · ${esc(shortTitle)}</h1>

    ${tab === 'vocab' && rawIdx === 0 && !app.listMode.vocab && diagramFn ? diagramFn() : ''}

    <div class="subtab-bar">
      <button class="subtab-btn ${tab === 'vocab' ? 'active' : ''}" type="button" data-go="#/week/${wk.id}/vocab/0">12 詞</button>
      <button class="subtab-btn ${tab === 'frames' ? 'active' : ''}" type="button" data-go="#/week/${wk.id}/frames/0">句骨</button>
      <button class="subtab-btn ${tab === 'spoken' ? 'active' : ''}" type="button" data-go="#/week/${wk.id}/spoken/0">口語</button>
      <button class="subtab-btn ${tab === 'quiz' ? 'active' : ''}" type="button" data-go="#/week/${wk.id}/quiz">小測</button>
    </div>

    ${bodyHTML}

    <footer class="chapter-footer">
      ${prevWk ? `<button class="ch-foot-btn" type="button" data-go="#/week/${prevWk.id}/vocab/0"><span class="ch-foot-k">上一週</span><span class="ch-foot-v">W${String(prevWk.week).padStart(2, '0')}</span></button>` : `<button class="ch-foot-btn" type="button" data-go="#/industry"><span class="ch-foot-k">上一篇</span><span class="ch-foot-v">產業地圖</span></button>`}
      ${nextWk ? `<button class="ch-foot-btn next" type="button" data-go="#/week/${nextWk.id}/vocab/0"><span class="ch-foot-k">下一週</span><span class="ch-foot-v">W${String(nextWk.week).padStart(2, '0')}</span></button>` : `<button class="ch-foot-btn next" type="button" data-go="#/interview/0"><span class="ch-foot-k">實戰</span><span class="ch-foot-v">一面 32 題</span></button>`}
    </footer>`;
}

// ==========================================
// VIEW 11: INTERVIEW 32-QUESTION STUDIO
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
        <button class="chip-ctrl" type="button" data-go="#/sop/0">切英文 SOP</button>
        ${bookmarkBtnHTML(`iv_${q.id}`, `#/interview/${idx}`, `${q.id}：${q.questionZh}`, '一面 32 題')}
      </div>
    </div>

    <h1 class="ch-title">外商一面 32 題演練</h1>

    <div class="pill-scroll" aria-label="面試題分類">
      <button class="scroll-pill ${app.ivCat === 'all' ? 'active' : ''}" type="button" data-iv-cat="all">全部 32 題</button>
      ${iv.categories.map((c) => `<button class="scroll-pill ${app.ivCat === c.id ? 'active' : ''}" type="button" data-iv-cat="${c.id}">${esc(c.name)}</button>`).join('')}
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
        <span class="tag mono">${q.targetSeconds}s</span>
      </div>
      <h2 style="margin:10px 0 4px;font-size:1.12rem;font-weight:600;line-height:1.4">${esc(q.questionEn)}</h2>
      <div class="zh-line">${esc(q.questionZh)}</div>
      ${audioControlsHTML(q.questionAudio, 'interviewer_m', q.questionEn, { showLoop: false, label: '美式男主管發問' })}

      <hr class="divider" />
      <div class="tier-bar" role="tablist">
        ${q.levels.map((l) => `<button class="tier-btn ${l.lv === curLv ? 'active' : ''}" type="button" data-tier-q="${esc(q.id)}" data-tier-lv="${l.lv}">Lv.${l.lv} ${l.lv === 1 ? '救命' : l.lv === 2 ? '標準' : '完整'}</button>`).join('')}
      </div>

      ${bilingualBlockHTML({ en: renderedEn, zh: lvObj.zh, cueZh: lvObj.zh })}
      ${audioControlsHTML(lvObj.audio, 'teacher_f', renderedEn, { label: `女老師 Lv.${curLv}` })}

      <div class="timer-row">
        <div>
          <div style="font-size:0.76rem;color:var(--ink-2)">口說倒數</div>
          <div class="timer-val mono" id="timer-val-${esc(q.id)}">${remain} 秒</div>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn-secondary" style="min-height:40px;padding:0 12px" type="button" data-timer-toggle="${esc(q.id)}" data-timer-sec="${q.targetSeconds}">${icons.timer(15)} ${running ? '暫停' : '計時'}</button>
          <button class="btn-secondary" style="min-height:40px;padding:0 10px" type="button" data-timer-reset="${esc(q.id)}" data-timer-sec="${q.targetSeconds}">重設</button>
        </div>
      </div>

      <div class="${q.isTrap ? 'callout-danger' : 'callout-warn'}"><strong>${q.isTrap ? '陷阱提醒：' : '面試要點：'}</strong>${esc(q.tip)}</div>

      <details class="deep-box">
        <summary><span>關鍵詞小抄${q.customSlots?.length ? '＋本機私人案例槽' : ''}</span><span class="chev">${icons.chevron(17)}</span></summary>
        <div class="gloss-row">
          ${q.gloss.map((g) => `<span class="gloss-chip"><span>${esc(g.en)}</span><span class="g-zh">${esc(g.zh)}</span></span>`).join('')}
        </div>
        ${q.customSlots?.length ? `
          <hr class="divider" />
          <p class="zh-line" style="font-size:0.82rem">${icons.lock(13)} 只存在這台裝置，絕不上傳：</p>
          ${q.customSlots.map((s) => `
            <label style="display:block;font-size:0.83rem;font-weight:600">${esc(s.label)}</label>
            <input class="field-input" type="text" data-slot-key="${esc(s.key)}" value="${esc(pdata().customSlots?.[s.key] || '')}" placeholder="${esc(s.defaultVal)}" />`).join('')}
        ` : ''}
      </details>
    </article>

    <div class="stepper-bar">
      <button class="step-nav-btn" type="button" data-go="#/interview/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>${icons.arrowLeft(16)} 上一題</button>
      <span class="step-counter mono">${q.id} (${idx + 1}/${allQs.length})</span>
      ${idx < allQs.length - 1
        ? `<button class="step-nav-btn primary" type="button" data-go="#/interview/${idx + 1}">下一題 ${icons.arrowRight(16)}</button>`
        : `<button class="step-nav-btn primary" type="button" data-go="#/sop/0">練英文 SOP ${icons.arrowRight(16)}</button>`}
    </div>`;
}

// ==========================================
// VIEW 12: ENGLISH SOP 6-PROCEDURE LAB
// ==========================================
function renderSop(rawIdx) {
  const sop = app.data.sop;
  const idx = Math.max(0, Math.min(rawIdx, sop.procedures.length - 1));
  const proc = sop.procedures[idx];

  return `
    <div class="ch-nav-row">
      <button class="back-btn" type="button" data-go="#/home">${icons.arrowLeft(16)} 主頁</button>
      <div class="ch-nav-right">
        <button class="chip-ctrl" type="button" data-go="#/interview/0">切一面 32 題</button>
        ${bookmarkBtnHTML(`sop_${proc.id}`, `#/sop/${idx}`, proc.shortTitle, '英文 SOP')}
      </div>
    </div>

    <h1 class="ch-title">英文 SOP 速讀實驗室</h1>

    ${idx === 0 ? svgSopBlueprint() : ''}

    <div class="pill-scroll" aria-label="選擇 SOP 程序">
      ${sop.procedures.map((pItem, i) => `<button class="scroll-pill ${i === idx ? 'active' : ''}" type="button" data-go="#/sop/${i}">${esc(pItem.shortTitle)}</button>`).join('')}
    </div>

    <article class="focus-stage">
      <h2 style="margin:0 0 4px;font-size:1.08rem;font-weight:600">${esc(proc.title)}</h2>
      <p class="zh-line" style="margin-bottom:12px">${esc(proc.titleZh)}</p>

      ${proc.boxes.map((b) => `
        <div class="sop-box ${b.kind}">
          <div class="sop-box-head"><span class="sop-num mono">${esc(b.boxNo)}</span><span>${esc(b.tag)}</span></div>
          ${bilingualBlockHTML({ en: b.en, zh: b.zh, cueZh: `${b.tag}：${b.zh}` })}
        </div>`).join('')}

      <h3 style="margin:18px 0 8px;font-size:1rem;font-weight:600">男主管現場追問模擬</h3>
      ${proc.followUps.map((fu) => `
        <div style="padding-top:12px;margin-top:12px;border-top:1px solid var(--border)">
          <span class="tag warm mono">${esc(fu.id)}</span>
          <div class="en-sentence" style="font-weight:600;margin-top:6px">${esc(fu.qEn)}</div>
          <div class="zh-line">${esc(fu.qZh)}</div>
          ${audioControlsHTML(fu.qAudio, 'interviewer_m', fu.qEn, { showLoop: false, label: '男主管追問' })}
          <div style="margin-top:6px">
            ${bilingualBlockHTML({ en: fu.aEn, zh: fu.aZh, cueZh: fu.aZh })}
            ${audioControlsHTML(fu.aAudio, 'teacher_f', fu.aEn, { label: '女老師答法' })}
          </div>
        </div>`).join('')}
    </article>

    <div class="stepper-bar">
      <button class="step-nav-btn" type="button" data-go="#/sop/${idx - 1}" ${idx === 0 ? 'disabled' : ''}>${icons.arrowLeft(16)} 上一份</button>
      <span class="step-counter mono">${idx + 1} / ${sop.procedures.length}</span>
      ${idx < sop.procedures.length - 1
        ? `<button class="step-nav-btn primary" type="button" data-go="#/sop/${idx + 1}">下一份 SOP ${icons.arrowRight(16)}</button>`
        : `<button class="step-nav-btn primary" type="button" data-go="#/practice/cards">刷 72 閃卡 ${icons.arrowRight(16)}</button>`}
    </div>`;
}

// ==========================================
// PROFILE + DEVICE + LOOK BOTTOM SHEET
// ==========================================
function renderProfileModal() {
  const body = document.getElementById('profile-modal-body');
  const active = prof();
  const d = pdata();

  body.innerHTML = `
    <div class="plain-words" style="margin-top:0">
      <strong>目前裝置：${esc(app.store.deviceLabel)}</strong><br />
      同一裝置可建立多位使用者，各自獨立保存書籤、上次進度、配色外觀、語速、閃卡與錯題本。
    </div>

    <h3 style="margin:14px 0 8px;font-size:0.94rem;font-weight:600">切換或新增使用者</h3>
    ${app.store.profiles.map((p) => {
      const isCur = p.id === active.id;
      const lr = p.data.lastRead;
      return `
        <div class="prof-card ${isCur ? 'active' : ''}">
          <div style="display:flex;align-items:center;gap:10px;min-width:0">
            <span class="avatar-dot" style="background:${p.color};width:30px;height:30px;font-size:0.85rem">${esc(p.name.slice(0, 1).toUpperCase())}</span>
            <div style="min-width:0">
              <div style="font-weight:600;font-size:0.92rem">${esc(p.name)} ${isCur ? '<span class="tag accent" style="margin-inline-start:4px">使用中</span>' : ''}</div>
              <div style="font-size:0.78rem;color:var(--ink-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                ${lr ? esc(lr.title) : '尚未開始'} · 書籤 ${(p.data.bookmarks || []).length}
              </div>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0">
            ${!isCur ? `<button class="chip-ctrl" type="button" data-prof-switch="${esc(p.id)}">切換</button>` : ''}
            ${app.store.profiles.length > 1 ? `<button class="chip-ctrl" type="button" data-prof-del="${esc(p.id)}">刪除</button>` : ''}
          </div>
        </div>`;
    }).join('')}

    <div style="display:flex;gap:8px;margin-top:10px">
      <input id="input-new-profile" class="field-input" style="margin:0" type="text" placeholder="新使用者名字（如：夥伴 B）" maxlength="16" />
      <button id="btn-add-profile" class="btn-secondary" type="button">${icons.plus(15)} 新增</button>
    </div>

    <div style="display:flex;gap:8px;margin-top:8px">
      <input id="input-rename-profile" class="field-input" style="margin:0" type="text" value="${esc(active.name)}" placeholder="修改名字" maxlength="16" />
      <button id="btn-rename-profile" class="btn-secondary" type="button">改名</button>
    </div>

    <hr class="divider" />
    <h3 style="margin:0 0 6px;font-size:0.94rem;font-weight:600">「${esc(active.name)}」的閱讀配色</h3>
    <div class="look-grid">
      <button class="look-opt ${d.look === 'field' ? 'active' : ''}" type="button" data-set-look="field"><span class="look-swatch" style="background:linear-gradient(90deg,#F5F8F6 50%,#0D6E6E 50%)"></span><span>書卷青綠</span></button>
      <button class="look-opt ${d.look === 'paper' ? 'active' : ''}" type="button" data-set-look="paper"><span class="look-swatch" style="background:linear-gradient(90deg,#FAF7F0 50%,#1D4E7A 50%)"></span><span>暖紙筆記</span></button>
      <button class="look-opt ${d.look === 'night' ? 'active' : ''}" type="button" data-set-look="night"><span class="look-swatch" style="background:linear-gradient(90deg,#0E151B 50%,#4FD1C5 50%)"></span><span>深色夜讀</span></button>
    </div>

    <hr class="divider" />
    <h3 style="margin:0 0 8px;font-size:0.94rem;font-weight:600">跨手機匯出／還原進度</h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn-secondary" type="button" id="btn-export-profile">${icons.download(15)} 匯出進度</button>
      <label class="btn-secondary" style="cursor:pointer">
        ${icons.upload(15)} 匯入還原
        <input id="input-import-profile" type="file" accept=".json,application/json" hidden />
      </label>
    </div>`;
}

function openProfileModal() {
  renderProfileModal();
  document.getElementById('profile-modal').hidden = false;
  document.body.classList.add('sheet-open');
}

function closeProfileModal() {
  document.getElementById('profile-modal').hidden = true;
  document.body.classList.remove('sheet-open');
}

// ==========================================
// MAIN RENDER DISPATCH
// ==========================================
function render() {
  const main = document.getElementById('app');
  if (!app.data.manifest) return;

  applyLookAndControls();

  const r = app.route;
  const showScaffold = (
    ['industry', 'grammar', 'interview', 'sop'].includes(r.view) ||
    (r.view === 'week' && r.sub !== 'quiz') ||
    (r.view === 'office' && r.sub !== 'emails')
  );
  document.getElementById('scaffold-wrap').hidden = !showScaffold;

  if (r.view === 'home') main.innerHTML = renderHome();
  else if (r.view === 'phonics') main.innerHTML = renderPhonics();
  else if (r.view === 'memory') main.innerHTML = renderMemory();
  else if (r.view === 'grammar') main.innerHTML = renderGrammar(r.idx);
  else if (r.view === 'office') main.innerHTML = renderOffice(r.sub, r.idx);
  else if (r.view === 'practice') main.innerHTML = renderPractice(r.sub);
  else if (r.view === 'glossary') main.innerHTML = renderGlossary();
  else if (r.view === 'catalog') main.innerHTML = renderCatalog();
  else if (r.view === 'industry') main.innerHTML = renderIndustry();
  else if (r.view === 'week') main.innerHTML = renderWeek(r.id, r.sub, r.idx);
  else if (r.view === 'interview') main.innerHTML = renderInterview(r.idx);
  else if (r.view === 'sop') main.innerHTML = renderSop(r.idx);
  else main.innerHTML = renderHome();

  let activeNav = 'home';
  if (['catalog', 'week', 'industry', 'phonics', 'memory', 'grammar', 'office', 'glossary'].includes(r.view)) activeNav = 'learn';
  else if (r.view === 'practice') activeNav = 'practice';
  else if (['interview', 'sop'].includes(r.view)) activeNav = 'interview';

  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.nav === activeNav);
  });

  const d = pdata();
  const dueCount = getDueCards(d, app.data.flashcards.cards).length + Object.keys(d.mistakes || {}).length;
  const badge = document.getElementById('nav-due-badge');
  badge.textContent = dueCount > 99 ? '99+' : String(dueCount);
  badge.hidden = true; // Keep bottom nav calm & uncluttered; stats live on Home!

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
      document.getElementById('update-banner-text').textContent = `新版 v${remote.version} 已就緒，進度會保留`;
      document.getElementById('update-banner').hidden = false;
      if (!silent) showToast(`發現新版教材 v${remote.version}！`);
    } else if (!silent) {
      showToast(`已是最新版本（v${remote.version}）`);
    }
    if (app.swReg) app.swReg.update().catch(() => {});
  } catch {
    if (!silent) showToast('離線中，連線後可自動檢查更新');
  }
}

function bindEvents() {
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const ic = btn.querySelector('.nav-ic');
    if (ic && icons[ic.dataset.icon]) ic.innerHTML = icons[ic.dataset.icon](20);
    btn.addEventListener('click', () => {
      const target = btn.dataset.nav;
      if (target === 'home') go('#/home');
      else if (target === 'learn') go('#/catalog');
      else if (target === 'practice') go('#/practice/pictures');
      else if (target === 'interview') go('#/interview/0');
    });
  });

  document.getElementById('btn-top-left').addEventListener('click', () => go('#/home'));
  document.getElementById('btn-profile-open').addEventListener('click', openProfileModal);
  document.getElementById('btn-profile-close').innerHTML = icons.close(18);
  document.getElementById('btn-profile-close').addEventListener('click', closeProfileModal);
  document.getElementById('profile-modal').addEventListener('click', (e) => {
    if (e.target.id === 'profile-modal') closeProfileModal();
  });

  document.getElementById('btn-speed').addEventListener('click', () => {
    const d = pdata();
    d.speed = SPEEDS[(SPEEDS.indexOf(d.speed) + 1) % SPEEDS.length];
    saveStore(app.store);
    applyLookAndControls();
    showToast(`語速已設為 ${d.speed}x`);
  });

  document.querySelectorAll('.scaffold-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      pdata().scaffold = btn.dataset.scaffold;
      saveStore(app.store);
      render();
    });
  });

  document.getElementById('btn-apply-update').addEventListener('click', async () => {
    if (app.swReg && app.swReg.waiting) app.swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    window.location.reload();
  });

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

  document.body.addEventListener('click', (e) => {
    const t = e.target;

    if (t.closest('#sb-open-profile') || t.closest('[data-open-profile]')) { openProfileModal(); return; }

    const goBtn = t.closest('[data-go]');
    if (goBtn && !goBtn.disabled) { go(goBtn.dataset.go); return; }

    const bmBtn = t.closest('[data-bm-id]');
    if (bmBtn) {
      const added = toggleBookmark(app.store, {
        id: bmBtn.dataset.bmId,
        route: bmBtn.dataset.bmRoute,
        title: bmBtn.dataset.bmTitle,
        category: bmBtn.dataset.bmCat,
      });
      render();
      showToast(added ? '已加入書籤' : '已移除書籤');
      return;
    }

    const playBtn = t.closest('[data-audio-play]');
    if (playBtn) {
      e.preventDefault();
      e.stopPropagation();
      playClip(playBtn.dataset.audioPlay, playBtn.dataset.fallback, false);
      return;
    }

    const loopBtn = t.closest('[data-audio-loop]');
    if (loopBtn) {
      const id = loopBtn.dataset.audioLoop;
      if (app.audio.loopId === id) stopAudio();
      else {
        playClip(id, loopBtn.dataset.fallback, true);
        showToast('循環跟讀中（間隔 1.6 秒）');
      }
      return;
    }

    const speakBtn = t.closest('[data-speak-text]');
    if (speakBtn) {
      speakFallback(speakBtn.dataset.speakText);
      return;
    }

    const veil = t.closest('[data-veil]');
    if (veil) { veil.classList.toggle('revealed'); return; }

    // Catalog Phase Tabs
    const phTab = t.closest('[data-phase-tab]');
    if (phTab) { app.catalogPhase = phTab.dataset.phaseTab; render(); return; }

    // Phonics Tabs & Interactive Syllable Tapper & A-Z
    const phSub = t.closest('[data-phonics-tab]');
    if (phSub) { app.phonicsTab = phSub.dataset.phonicsTab; go(`#/phonics/${app.phonicsTab}`); return; }

    const alphaBtn = t.closest('[data-alpha]');
    if (alphaBtn) { app.phonicsLetter = alphaBtn.dataset.alpha; render(); return; }

    const sylBtn = t.closest('[data-syl-tap]');
    if (sylBtn) {
      app.sylPop = sylBtn.dataset.sylTap;
      playClip(sylBtn.dataset.sylAudio, sylBtn.dataset.sylEn, false);
      showToast(sylBtn.dataset.sylStress === '1' ? '這拍是重音！唸響一點、拉長一點' : '這拍是輕音，輕快帶過');
      render();
      return;
    }

    // Memory Tabs & Root Filter
    const memSub = t.closest('[data-memory-tab]');
    if (memSub) { app.memoryTab = memSub.dataset.memoryTab; go(`#/memory/${app.memoryTab}`); return; }

    const rootBtn = t.closest('[data-root-filter]');
    if (rootBtn) { app.rootFilter = rootBtn.dataset.rootFilter; render(); return; }

    // Interactive Grammar Sentence Lego Builder
    const gbPick = t.closest('[data-gb-pick]');
    if (gbPick) {
      const lid = gbPick.dataset.gbPick;
      const tidx = Number(gbPick.dataset.tidx);
      const lesson = app.data.grammar.lessons.find((x) => x.id === lid);
      const gb = ensureGramBuilder(lesson);
      const tok = gb.pool.find((x) => x.idx === tidx);
      if (tok && !gb.picked.some((p) => p.idx === tidx)) {
        gb.picked.push(tok);
        if (gb.picked.length === gb.pool.length) {
          const ok = gb.picked.every((p, i) => p.idx === i);
          gb.status = ok ? 'ok' : 'wrong';
          if (ok) {
            touchActivity(app.store);
            playClip(lesson.builder.audioId, lesson.builder.tokens.join(' '), false);
          }
        } else {
          gb.status = '';
        }
        render();
      }
      return;
    }
    const gbUnpick = t.closest('[data-gb-unpick]');
    if (gbUnpick) {
      const gb = app.gramBuild[gbUnpick.dataset.gbUnpick];
      if (gb) {
        gb.picked.splice(Number(gbUnpick.dataset.pos), 1);
        gb.status = '';
        render();
      }
      return;
    }
    const gbReset = t.closest('[data-gb-reset]');
    if (gbReset) {
      delete app.gramBuild[gbReset.dataset.gbReset];
      render();
      return;
    }

    // Copy Email Template
    const copyEm = t.closest('[data-copy-email]');
    if (copyEm) {
      const em = app.data.office.emails.find((x) => x.id === copyEm.dataset.copyEmail);
      if (em && navigator.clipboard) {
        navigator.clipboard.writeText(`Subject: ${em.subject}\n\n${em.body}`).then(() => showToast('已複製英文信件範本！'));
      }
      return;
    }

    // Interactive Clickable Picture Lab
    const picScene = t.closest('[data-pic-scene]');
    if (picScene) {
      app.picScene = picScene.dataset.picScene;
      app.picSpot = PIC_SPOTS[app.picScene].defaultKey;
      render();
      return;
    }
    const picSpot = t.closest('[data-pic-spot]');
    if (picSpot) {
      const key = picSpot.dataset.picSpot;
      const scene = PIC_SPOTS[app.picScene] || PIC_SPOTS.tools;
      if (scene.items[key]) {
        app.picSpot = key;
        render();
        playClip(scene.items[key].audio, scene.items[key].en, false);
      }
      return;
    }

    // Match Pairs Game
    const mCat = t.closest('[data-match-cat]');
    if (mCat) { startMatchGame(mCat.dataset.matchCat); render(); return; }
    if (t.closest('[data-match-new]')) { startMatchGame(app.matchState?.cat || 'all'); render(); return; }
    const mPick = t.closest('[data-match-pick]');
    if (mPick && app.matchState) {
      const ms = app.matchState;
      const tid = mPick.dataset.matchPick;
      const tile = ms.tiles.find((x) => x.tid === tid);
      if (!tile || ms.matchedIds.includes(tile.pairId)) return;
      if (!ms.selectedId) {
        ms.selectedId = tid;
        ms.wrongPair = [];
        if (tile.kind === 'en') playClip(tile.audio, tile.label, false);
      } else if (ms.selectedId === tid) {
        ms.selectedId = null;
      } else {
        const first = ms.tiles.find((x) => x.tid === ms.selectedId);
        ms.moves += 1;
        if (first && first.pairId === tile.pairId && first.kind !== tile.kind) {
          ms.matchedIds.push(tile.pairId);
          ms.selectedId = null;
          ms.wrongPair = [];
          playClip(tile.audio, tile.label, false);
          if (ms.matchedIds.length === 6) {
            ms.finishedSec = Math.max(1, Math.round((Date.now() - ms.startedAt) / 1000));
            touchActivity(app.store);
          }
        } else {
          ms.wrongPair = [ms.selectedId, tid];
          ms.selectedId = null;
        }
      }
      render();
      return;
    }

    // Listen & Pick Audio Drill
    const lPick = t.closest('[data-listen-pick]');
    if (lPick && app.listenState && app.listenState.picked == null) {
      const oi = Number(lPick.dataset.listenPick);
      app.listenState.picked = oi;
      app.listenState.total += 1;
      if (app.listenState.options[oi].en === app.listenState.cur.en) {
        app.listenState.streak += 1;
        touchActivity(app.store);
      } else {
        app.listenState.streak = 0;
      }
      render();
      return;
    }
    if (t.closest('[data-listen-next]')) {
      nextListenRound();
      render();
      playClip(app.listenState.cur.audioWord, app.listenState.cur.en, false);
      return;
    }

    // List toggles & pickers
    const listToggle = t.closest('[data-toggle-list]');
    if (listToggle) { app.listMode[listToggle.dataset.toggleList] = !app.listMode[listToggle.dataset.toggleList]; render(); return; }
    const pickWk = t.closest('[data-pick-week-item]');
    if (pickWk) { app.listMode[pickWk.dataset.tab] = false; go(`#/week/${pickWk.dataset.pickWeekItem}/${pickWk.dataset.tab}/${pickWk.dataset.idx}`); return; }
    const pickOff = t.closest('[data-pick-office]');
    if (pickOff) { app.listMode[`off_${pickOff.dataset.pickOffice}`] = false; go(`#/office/${pickOff.dataset.pickOffice}/${pickOff.dataset.idx}`); return; }

    // Interview categories, tiers & timers
    const ivCat = t.closest('[data-iv-cat]');
    if (ivCat) {
      app.ivCat = ivCat.dataset.ivCat;
      if (app.ivCat !== 'all') {
        const fi = app.data.interview.questions.findIndex((x) => x.category === app.ivCat);
        if (fi >= 0) { go(`#/interview/${fi}`); return; }
      }
      render();
      return;
    }
    const tierBtn = t.closest('[data-tier-q]');
    if (tierBtn) { stopAudio(); app.tierByQ[tierBtn.dataset.tierQ] = Number(tierBtn.dataset.tierLv); render(); return; }

    const tmToggle = t.closest('[data-timer-toggle]');
    if (tmToggle) {
      const qid = tmToggle.dataset.timerToggle;
      const maxSec = Number(tmToggle.dataset.timerSec);
      const cur = app.timers[qid] || { remain: maxSec, handle: null };
      if (cur.handle) { clearInterval(cur.handle); cur.handle = null; }
      else {
        if (cur.remain <= 0) cur.remain = maxSec;
        cur.handle = setInterval(() => {
          cur.remain -= 1;
          const display = document.getElementById(`timer-val-${qid}`);
          if (display) display.textContent = `${cur.remain} 秒`;
          if (cur.remain <= 0) { clearInterval(cur.handle); cur.handle = null; showToast(`${qid} 計時到！`); render(); }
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

    // Quiz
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
        recordMistake(app.store, { id: key, prompt: `W${wk.week}：${q.prompt}`, rightAnswer: q.options[q.correct].text, tip: q.options[q.correct].explain });
      }
      touchActivity(app.store);
      render();
      return;
    }

    // Flashcards & mistakes
    const fcFilter = t.closest('[data-fc-filter]');
    if (fcFilter) { app.fcFilter = fcFilter.dataset.fcFilter; app.fcFlipped = false; app.fcLastMsg = ''; render(); return; }
    if (t.closest('[data-fc-flip]')) { app.fcFlipped = true; render(); return; }
    const gradeBtn = t.closest('[data-fc-grade]');
    if (gradeBtn) {
      stopAudio();
      const rec = gradeCard(app.store, gradeBtn.dataset.fcGrade, Number(gradeBtn.dataset.rating));
      app.fcFlipped = false;
      app.fcLastMsg = `已排程：${formatNextInterval(rec.intervalDays)}`;
      render();
      return;
    }
    if (t.closest('[data-fc-reset-due]')) {
      const d = pdata();
      for (const c of app.data.flashcards.cards) if (d.srs[c.id]) d.srs[c.id].dueAt = 0;
      saveStore(app.store);
      app.fcFlipped = false;
      app.fcLastMsg = '已重置新一輪閃卡！';
      render();
      return;
    }
    const clearM = t.closest('[data-clear-mistake]');
    if (clearM) { clearMistake(app.store, clearM.dataset.clearMistake); showToast('已移出錯題本'); render(); return; }
    if (t.closest('#btn-check-update')) { checkUpdates(false); return; }

    // Profile drawer
    const swBtn = t.closest('[data-prof-switch]');
    if (swBtn) { switchProfile(app.store, swBtn.dataset.profSwitch); renderProfileModal(); render(); showToast(`已切換至「${prof().name}」`); return; }
    const delBtn = t.closest('[data-prof-del]');
    if (delBtn) { if (deleteProfile(app.store, delBtn.dataset.profDel)) { renderProfileModal(); render(); showToast('已移除檔案'); } return; }
    if (t.closest('#btn-add-profile')) {
      const inp = document.getElementById('input-new-profile');
      const created = addProfile(app.store, inp?.value || '');
      renderProfileModal();
      render();
      showToast(`已建立「${created.name}」`);
      return;
    }
    if (t.closest('#btn-rename-profile')) {
      renameProfile(app.store, prof().id, document.getElementById('input-rename-profile')?.value || '');
      renderProfileModal();
      render();
      showToast(`已改名為「${prof().name}」`);
      return;
    }
    const lookBtn = t.closest('[data-set-look]');
    if (lookBtn) { pdata().look = lookBtn.dataset.setLook; saveStore(app.store); renderProfileModal(); render(); return; }
    if (t.closest('#btn-export-profile')) {
      const blob = new Blob([exportActiveProfileJSON(app.store)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fse-english-${prof().name}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('已匯出專屬進度檔');
    }
  });

  document.body.addEventListener('change', (e) => {
    if (e.target.id === 'glossary-cat') {
      app.glossaryCat = e.target.value;
      const box = document.getElementById('glossary-results');
      if (box) { box.innerHTML = renderGlossaryResultsHTML(); syncAudioButtons(); }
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
      showToast('已存於本機瀏覽器');
      return;
    }
    if (e.target.id === 'input-import-profile' && e.target.files?.[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          importProfileIntoActive(app.store, String(reader.result));
          renderProfileModal();
          render();
          showToast('已還原進度與書籤！');
        } catch { showToast('檔案格式不正確'); }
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
    const fetchJson = (p) => fetch(p).then((r) => { if (!r.ok) throw new Error(`無法載入 ${p}`); return r.json(); });
    const manifest = await fetchJson('./data/manifest.json');
    const [industry, roadmap, phonics, memory, grammar, office, vocabExtra, interview, sop, flashcards, ...weeks] = await Promise.all([
      fetchJson('./' + manifest.modules.industry),
      fetchJson('./' + manifest.modules.roadmap),
      fetchJson('./' + manifest.modules.phonics),
      fetchJson('./' + manifest.modules.memory),
      fetchJson('./' + manifest.modules.grammar),
      fetchJson('./' + manifest.modules.office),
      fetchJson('./' + manifest.modules.vocabExtra),
      fetchJson('./' + manifest.modules.interview),
      fetchJson('./' + manifest.modules.sop),
      fetchJson('./' + manifest.modules.flashcards),
      ...manifest.modules.weeks.map((w) => fetchJson('./' + w.file)),
    ]);

    const weekMap = {};
    const all300 = [];
    for (const wk of weeks) {
      weekMap[wk.id] = wk;
      wk.vocab.forEach((v, vIdx) => {
        all300.push({
          ...v,
          catGroup: 'week',
          badgeLabel: `W${wk.week}`,
          memoryTip: v.analogy || v.mouthTip,
          weekId: wk.id,
          vIdx,
        });
      });
    }
    const catLabels = { fab: '製程', optics_mech: '光電', office: '辦公', meeting_email: '會議', daily_travel: '生活', verbs_interview: '動詞' };
    for (const v of vocabExtra.words) {
      all300.push({ ...v, catGroup: v.cat, badgeLabel: catLabels[v.cat] || '詞庫', weekId: null, vIdx: 0 });
    }

    app.data = { manifest, industry, roadmap, phonics, memory, grammar, office, vocabExtra, weeks, weekMap, all300, interview, sop, flashcards };
    app.route = parseHash(window.location.hash);
    trackReadingProgress();
    render();
  } catch (err) {
    document.getElementById('app').innerHTML = `<div class="callout-danger"><strong>載入失敗：</strong>${esc(err.message)}</div>`;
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
