import { icons } from './icons.js';
import {
  loadState,
  saveState,
  touchActivity,
  getStreakDays,
  gradeCard,
  getDueCards,
  formatNextInterval,
  recordMistake,
  clearMistake,
  exportProgressJSON,
  importProgressJSON,
} from './srs.js';

const SPEEDS = [0.75, 0.85, 1.0];

const app = {
  state: loadState(),
  tab: 'today',
  interviewSub: 'qa', // 'qa' | 'sop'
  fcFilter: 'all',    // 'all' | 'L1' | 'L2' | 'L3'
  fcFlipped: false,
  fcLastMsg: '',
  tierByQ: {},        // { Q01: 1 }
  timers: {},         // { Q01: { remain, handle } }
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

// iOS Safari & Android Chrome friendly audio setup
app.audio.el.preload = 'auto';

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

function applyTheme() {
  document.documentElement.setAttribute('data-theme', app.state.theme);
  const btn = document.getElementById('btn-theme');
  btn.innerHTML = app.state.theme === 'dark' ? icons.sun(18) : icons.moon(18);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = app.state.theme === 'dark' ? '#10151C' : '#0F4C81';
}

function applySpeedUI() {
  const btn = document.getElementById('btn-speed');
  const lbl = app.state.speed === 0.75 ? '0.75x 慢' : app.state.speed === 0.85 ? '0.85x' : '1.0x';
  btn.textContent = lbl;
  app.audio.el.playbackRate = app.state.speed;
  app.audio.el.preservesPitch = true;
  app.audio.el.webkitPreservesPitch = true;
}

function applyScaffoldUI() {
  document.querySelectorAll('.scaffold-opt').forEach((b) => {
    b.setAttribute('aria-checked', String(b.dataset.scaffold === app.state.scaffold));
  });
}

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
    const id = btn.dataset.audioPlay;
    const playing = app.audio.activeId === id;
    btn.classList.toggle('playing', playing);
    const ic = btn.querySelector('.a-ic');
    if (ic) ic.innerHTML = playing ? icons.pause(15) : icons.play(15);
  });
  document.querySelectorAll('[data-audio-loop]').forEach((btn) => {
    const id = btn.dataset.audioLoop;
    btn.classList.toggle('active', app.audio.loopId === id);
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
  u.rate = app.state.speed;
  u.onend = () => {
    app.audio.activeId = null;
    syncAudioButtons();
  };
  window.speechSynthesis.speak(u);
}

function playClip(audioId, fallbackText = '', loop = false) {
  const wasSame = app.audio.activeId === audioId && !loop;
  stopAudio();
  if (wasSame) return;

  app.audio.activeId = audioId;
  if (loop) app.audio.loopId = audioId;
  syncAudioButtons();

  const src = `./audio/mp3/${encodeURIComponent(audioId)}.mp3`;
  app.audio.el.src = src;
  app.audio.el.playbackRate = app.state.speed;
  app.audio.el.preservesPitch = true;
  app.audio.el.webkitPreservesPitch = true;

  app.audio.el.onended = () => {
    if (app.audio.loopId === audioId) {
      app.audio.loopTimer = setTimeout(() => {
        if (app.audio.loopId === audioId) {
          app.audio.el.currentTime = 0;
          app.audio.el.playbackRate = app.state.speed;
          app.audio.el.play().catch(() => stopAudio());
        }
      }, 1700);
    } else {
      app.audio.activeId = null;
      syncAudioButtons();
    }
  };

  app.audio.el.onerror = () => {
    speakFallback(fallbackText);
  };

  app.audio.el.play().then(() => {
    app.state.listened[audioId] = (app.state.listened[audioId] || 0) + 1;
    touchActivity(app.state);
  }).catch(() => {
    speakFallback(fallbackText);
  });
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

// Helper: render bilingual block respecting the 4-stage scaffolding slider
function bilingualBlockHTML({ en, zh, syllables = '', cueZh = '' }) {
  const mode = app.state.scaffold;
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
  // blind mode
  return `
    ${cueZh ? `<div class="zh-line"><strong>口說提示：</strong>${esc(cueZh)}</div>` : ''}
    <div class="veil" data-veil>
      <div class="veil-label">盲測模式：先聽音或自己唸，再輕點對照中英原文</div>
      <div class="veil-content">
        <div class="en-sentence">${esc(en)}</div>
        ${syllables ? `<div class="syllable-pill">${esc(syllables)}</div>` : ''}
        <div class="zh-line">${esc(zh)}</div>
      </div>
    </div>`;
}

function resolveSlots(text, slots) {
  let out = text;
  for (const s of slots || []) {
    const val = (app.state.customSlots[s.key] || '').trim() || s.defaultVal;
    out = out.replaceAll(`{{${s.key}}}`, val);
  }
  return out;
}

function updateDueBadge() {
  const cards = app.data.flashcards?.cards || [];
  const dueCount = getDueCards(app.state, cards).length + Object.keys(app.state.mistakes || {}).length;
  const badge = document.getElementById('nav-due-badge');
  if (dueCount > 0) {
    badge.textContent = dueCount > 99 ? '99+' : String(dueCount);
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }
}

// ==========================================
// TAB 1: TODAY (Zero-Friction 5-Min Starter)
// ==========================================
function renderToday() {
  const w01 = app.data.w01;
  const cards = app.data.flashcards.cards;
  const due = getDueCards(app.state, cards).length;
  const mistakes = Object.keys(app.state.mistakes || {}).length;
  const streak = getStreakDays(app.state);
  const doneCount = w01.dailySteps.filter((s) => app.state.doneSteps[`w01_s${s.step}`]).length;
  const pct = Math.round((doneCount / w01.dailySteps.length) * 100);

  return `
    <h1>今天只要 15 分鐘，拆成 3 步無痛上手</h1>
    <p class="lead">面向幾乎零基礎起步：先用頁頂「全輔助」＋「0.75x 慢」，只看音節跟著女老師開口唸，完全不用死背文法。</p>

    <div class="stat-strip">
      <div class="stat-cell">
        <span class="stat-val mono">${streak}</span>
        <span class="stat-lbl">累計練習天數</span>
      </div>
      <div class="stat-cell">
        <span class="stat-val mono">${due}</span>
        <span class="stat-lbl">待複習閃卡</span>
      </div>
      <div class="stat-cell">
        <span class="stat-val mono">${mistakes}</span>
        <span class="stat-lbl">錯題本待清零</span>
      </div>
    </div>

    <section class="sheet">
      <div class="row-between">
        <h3>第 1 週今日微任務（${doneCount}/${w01.dailySteps.length}）</h3>
        <span class="tag accent mono">${pct}%</span>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      ${doneCount === w01.dailySteps.length
        ? `<div class="callout-ok">太棒了！今日 3 個微任務全部達標。明天回來刷 3 分鐘閃卡就能把記憶鎖牢。</div>`
        : ''}

      ${w01.dailySteps.map((s) => {
        const key = `w01_s${s.step}`;
        const isDone = !!app.state.doneSteps[key];
        return `
          <div class="step-row">
            <button class="step-check ${isDone ? 'done' : ''}" type="button" data-toggle-step="${key}" aria-label="標記步驟 ${s.step} 完成">
              ${isDone ? icons.check(20) : `<span class="mono">${s.step}</span>`}
            </button>
            <div class="step-body">
              <div class="step-meta mono">約 ${s.minutes} 分鐘</div>
              <div class="step-title">${esc(s.title)}</div>
              <div class="step-hint">${esc(s.hint)}</div>
              <button class="btn-link" type="button" data-jump-tab="${s.targetTab}" data-jump-anchor="${s.targetAnchor}">
                前往練習
              </button>
            </div>
          </div>`;
      }).join('')}
    </section>

    <section class="sheet">
      <h3>雙聲線學習模式說明</h3>
      <p class="zh-line">本教材語音皆由本機 VoxCPM2 生成：<strong>美式女老師</strong>負責單字音節、萬用句骨與示範答案；<strong>美式男主管</strong>負責模擬 Onto 一面與英文 SOP 現場提問。先聽一句感受看看：</p>
      ${audioControlsHTML('int_q01_q', 'interviewer_m', 'Please introduce yourself.', { showLoop: false, label: '試聽：男主管提問 Q01' })}
      ${audioControlsHTML('int_q01_lv1', 'teacher_f', 'Good afternoon. Thank you for this opportunity.', { showLoop: false, label: '試聽：女老師 Lv.1 救命答法' })}
    </section>

    <button class="btn-primary" type="button" data-jump-tab="learn" data-jump-anchor="sec-onto">
      ${icons.book(18)} 開始第 1 週破冰課程
    </button>`;
}

// ==========================================
// TAB 2: 12-WEEK TEXTBOOK + WEEK 1 FULL LESSON
// ==========================================
function renderLearn() {
  const w01 = app.data.w01;
  const roadmap = app.data.roadmap;
  const mode = app.state.scaffold;

  return `
    <h1>${esc(w01.title)}</h1>
    <p class="lead">${esc(w01.goal)}</p>

    <div class="jump-strip" role="navigation" aria-label="本週章節快速跳轉">
      <button class="jump-pill" type="button" data-scroll-to="sec-onto">Onto 4 產品線</button>
      <button class="jump-pill" type="button" data-scroll-to="sec-vocab">12 個救命詞</button>
      <button class="jump-pill" type="button" data-scroll-to="sec-frames">5 條積木句骨</button>
      <button class="jump-pill" type="button" data-scroll-to="sec-rescue">6 句線上救命</button>
      <button class="jump-pill" type="button" data-scroll-to="sec-quiz">6 題零壓力小測</button>
      <button class="jump-pill" type="button" data-scroll-to="sec-roadmap">12 週總路線</button>
    </div>

    <h2 id="sec-onto">一、先搞懂 Onto Innovation 在做什麼（4 大產品線）</h2>
    <p class="lead">背不下長介紹沒關係，先記住昂圖（Onto Innovation，美商外商，由 Nanometrics 與 Rudolph 合併）的四件事：檢測、量測、微影、數據分析。</p>
    ${w01.ontoMap.map((o) => `
      <article class="sheet">
        <div class="row-between">
          <h3>${esc(o.category)}</h3>
          <span class="tag accent mono">${esc(o.products)}</span>
        </div>
        ${mode === 'full' ? `<div class="syllable-pill">${esc(o.syllables)}</div>` : ''}
        <p class="zh-line">${esc(o.zh)}</p>
        <div class="callout-warn"><strong>大白話比喻：</strong>${esc(o.analogy)}</div>
        ${bilingualBlockHTML({ en: o.spokenEn, zh: o.spokenZh, cueZh: o.zh })}
        ${audioControlsHTML(o.audioId, 'teacher_f', o.spokenEn)}
      </article>`).join('')}

    <h2 id="sec-vocab">二、本週 12 個現場高頻救命詞（音節拆解＋慢速跟讀）</h2>
    <p class="lead">每個單字音檔都會清晰唸 2 遍，先點開跟讀；想看發音嘴型、現場比喻與整句範例再展開下方細節。</p>
    ${w01.vocab.map((v, idx) => `
      <article class="sheet">
        <div class="row-between">
          <div class="en-word">${mode === 'blind' ? `單字 #${idx + 1}` : esc(v.en)}</div>
          <span class="tag mono">${idx + 1} / 12</span>
        </div>
        ${mode === 'full' ? `<div class="syllable-pill">${esc(v.syllables)}</div>` : ''}
        ${mode === 'full' || mode === 'bilingual'
          ? `<div class="zh-line"><strong>${esc(v.zh)}</strong></div>`
          : `<div class="veil" data-veil>
               <div class="veil-label">${mode === 'blind' ? '盲測：先聽音唸出再點開看拼字與中文' : '輕點看中文意思'}</div>
               <div class="veil-content">
                 <div class="en-sentence"><strong>${esc(v.en)}</strong> · ${esc(v.syllables)}</div>
                 <div class="zh-line">${esc(v.zh)}</div>
               </div>
             </div>`}
        ${audioControlsHTML(v.audioWord, 'teacher_f', v.en, { label: '聽單字（唸兩遍）' })}
        <details class="deep-box">
          <summary>
            <span>拆開看懂：發音提醒、比喻與實戰例句</span>
            <span class="chev">${icons.chevron(18)}</span>
          </summary>
          <p class="zh-line"><strong>發音提醒：</strong>${esc(v.mouthTip)}</p>
          <p class="zh-line"><strong>現場比喻：</strong>${esc(v.analogy)}</p>
          <hr class="divider" />
          ${bilingualBlockHTML({ en: v.exampleEn, zh: v.exampleZh, cueZh: v.exampleZh })}
          ${audioControlsHTML(v.audioEx, 'teacher_f', v.exampleEn, { label: '聽實戰例句' })}
          <div class="gloss-row">
            ${v.gloss.map((g) => `<span class="gloss-chip"><span>${esc(g.en)}</span><span class="g-zh">${esc(g.zh)}</span></span>`).join('')}
          </div>
        </details>
      </article>`).join('')}

    <h2 id="sec-frames">三、5 條「換字就能用」的工程萬用積木句骨</h2>
    <p class="lead">零基礎最快融會貫通的秘密：不死背文法規則，把這 5 條句骨練成反射，套換不同詞彙就能講出 50 句現場英文。</p>
    ${w01.frames.map((f, i) => {
      const styledPattern = esc(f.pattern).replace(/\[([^\]]+)\]/g, '<span class="slot-chip">[$1]</span>');
      return `
        <article class="sheet">
          <div class="row-between">
            <h3>句骨 ${i + 1}</h3>
            <span class="tag accent">萬用模板</span>
          </div>
          <div class="en-sentence">${styledPattern}</div>
          <div class="zh-line">${esc(f.zh)}</div>
          <p class="zh-line" style="font-size:0.88rem"><strong>為什麼必背：</strong>${esc(f.whyItWorks)}</p>
          <hr class="divider" />
          ${f.examples.map((ex) => `
            <div>
              ${bilingualBlockHTML({ en: ex.en, zh: ex.zh, cueZh: ex.zh })}
              ${audioControlsHTML(ex.audioId, 'teacher_f', ex.en, { label: '跟讀套用句' })}
            </div>`).join('<hr class="divider" />')}
        </article>`;
    }).join('')}

    <h2 id="sec-rescue">四、線上面試 6 句救命口語（卡殼必備）</h2>
    <p class="lead">英文不好最怕「聽不懂就僵住」。這 6 句練熟，就算對方講超快也能體面救場。</p>
    ${w01.rescuePhrases.map((r) => `
      <article class="sheet">
        <span class="tag accent">${esc(r.situation)}</span>
        ${bilingualBlockHTML({ en: r.en, zh: r.zh, syllables: r.syllables, cueZh: r.situation + '：' + r.zh })}
        ${audioControlsHTML(r.audioId, 'teacher_f', r.en, { label: '女老師帶唸' })}
        <p class="zh-line" style="font-size:0.86rem"><strong>實戰提醒：</strong>${esc(r.tip)}</p>
      </article>`).join('')}

    <h2 id="sec-quiz">五、6 題零壓力即時小測（答錯自動存錯題本）</h2>
    <p class="lead">答錯完全不會扣分，點任何選項都會告訴你白話原因。</p>
    ${w01.quickCheck.map((q, qi) => {
      const rec = app.state.quizDone[`w01_${q.id}`];
      return `
        <article class="sheet" data-quiz-id="${q.id}">
          <div class="row-between">
            <h3>第 ${qi + 1} 題</h3>
            <span class="tag">${esc(q.topicTag)}</span>
          </div>
          <p style="font-weight:600;margin-top:6px">${esc(q.prompt)}</p>
          ${q.options.map((opt, oi) => {
            let cls = 'quiz-opt';
            if (rec && rec.picked === oi) cls += oi === q.correct ? ' correct' : ' wrong';
            else if (rec && rec.ok && oi === q.correct) cls += ' correct';
            return `<button class="${cls}" type="button" data-quiz-pick="${q.id}" data-opt="${oi}">${esc(opt.text)}</button>`;
          }).join('')}
          ${rec ? `
            <div class="quiz-feedback ${rec.ok ? 'callout-ok' : 'callout-warn'}">
              <strong>${rec.ok ? '答對了！' : '這題很容易混，已收進錯題本：'}</strong>
              ${esc(q.options[rec.picked].explain)}
            </div>` : ''}
        </article>`;
    }).join('')}

    <h2 id="sec-roadmap">六、12 週零基礎破關完整地圖</h2>
    <p class="lead">目前為 Unit 1 手機樣板驗證版（第 1 週已完整開放）；確認版面與雙聲線手感滿意後，第 2–12 週將逐週無痛推播更新上來。</p>
    ${roadmap.phases.map((p) => `
      <details class="sheet" ${p.id === 'p1' ? 'open' : ''}>
        <summary style="list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div>
            <div style="font-weight:700">${esc(p.name)}</div>
            <div style="font-size:0.84rem;color:var(--ink-2)">${esc(p.level)} · ${esc(p.goal)}</div>
          </div>
          <span class="chev">${icons.chevron(18)}</span>
        </summary>
        <div style="margin-top:10px">
          ${p.weeks.map((wk) => `
            <div class="week-item">
              <div>
                <div style="font-weight:600">第 ${wk.week} 週｜${esc(wk.title)}</div>
                <div style="font-size:0.85rem;color:var(--ink-2)">${esc(wk.summary)}</div>
              </div>
              <span class="tag ${wk.ready ? 'ok' : ''}" style="white-space:nowrap">${wk.ready ? '已開放' : '待擴充'}</span>
            </div>`).join('')}
        </div>
      </details>`).join('')}`;
}

// ==========================================
// TAB 3: INTERVIEW 3-TIER STUDIO & SOP 4-BOX LAB
// ==========================================
function renderInterview() {
  const iv = app.data.interview;
  const sop = app.data.sop;

  return `
    <h1>主管一面實戰與英文 SOP 速讀</h1>
    <div class="sub-tabs" role="tablist">
      <button class="sub-tab ${app.interviewSub === 'qa' ? 'active' : ''}" type="button" data-iv-sub="qa">一面三階演練（雙聲線）</button>
      <button class="sub-tab ${app.interviewSub === 'sop' ? 'active' : ''}" type="button" data-iv-sub="sop">英文 SOP 四框速讀</button>
    </div>

    ${app.interviewSub === 'qa' ? `
      <div class="sheet-tint" style="font-size:0.88rem">${esc(iv.note)}</div>
      ${iv.questions.map((q) => {
        const curLv = app.tierByQ[q.id] || 1;
        const lvObj = q.levels.find((l) => l.lv === curLv) || q.levels[0];
        const renderedEn = resolveSlots(lvObj.en, q.customSlots);
        const tm = app.timers[q.id];
        const remain = tm ? tm.remain : q.targetSeconds;
        const running = !!(tm && tm.handle);
        return `
          <article class="sheet">
            <div class="row-between">
              <span class="tag ${q.isTrap ? 'trap' : 'accent'} mono">${esc(q.id)} · ${esc(q.badge)}</span>
              <span class="tag mono">目標 ${q.targetSeconds}s</span>
            </div>
            <h3 style="margin-top:10px;font-size:1.12rem">${esc(q.questionEn)}</h3>
            <div class="zh-line">${esc(q.questionZh)}</div>
            ${audioControlsHTML(q.questionAudio, 'interviewer_m', q.questionEn, { showLoop: false, label: '美式男主管發問' })}

            <div class="tier-bar" role="tablist" aria-label="${esc(q.id)} 回答難度切換">
              ${q.levels.map((l) => `
                <button class="tier-btn ${l.lv === curLv ? 'active' : ''}" type="button"
                  data-tier-q="${esc(q.id)}" data-tier-lv="${l.lv}">
                  Lv.${l.lv} ${l.lv === 1 ? '救命' : l.lv === 2 ? '標準' : '完整'}
                </button>`).join('')}
            </div>

            <div style="font-size:0.84rem;color:var(--accent);font-weight:600;margin-bottom:4px">
              ${esc(lvObj.name)} — ${esc(lvObj.desc)}
            </div>

            ${bilingualBlockHTML({ en: renderedEn, zh: lvObj.zh, cueZh: lvObj.zh })}
            ${audioControlsHTML(lvObj.audio, 'teacher_f', renderedEn, { label: `女老師示範 Lv.${curLv}` })}

            <div class="timer-row">
              <div>
                <div style="font-size:0.78rem;color:var(--ink-2)">口說計時器（練到時間內講完）</div>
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
                <span>關鍵單字小抄${q.customSlots?.length ? ' ＋ 自訂我的案例槽（僅存本機）' : ''}</span>
                <span class="chev">${icons.chevron(18)}</span>
              </summary>
              <div class="gloss-row">
                ${q.gloss.map((g) => `<span class="gloss-chip"><span>${esc(g.en)}</span><span class="g-zh">${esc(g.zh)}</span></span>`).join('')}
              </div>
              ${q.customSlots?.length ? `
                <hr class="divider" />
                <p class="zh-line" style="font-size:0.84rem">${icons.lock(14)} 填寫你自己的真實經驗（只存在你的手機瀏覽器，不會上傳雲端）：</p>
                ${q.customSlots.map((s) => `
                  <label style="display:block;font-size:0.84rem;font-weight:600">${esc(s.label)}</label>
                  <input class="slot-input" type="text" data-slot-key="${esc(s.key)}"
                    value="${esc(app.state.customSlots[s.key] || '')}"
                    placeholder="${esc(s.defaultVal)}" />`).join('')}
              ` : ''}
            </details>
          </article>`;
      }).join('')}
    ` : `
      <div class="callout-warn">${esc(sop.methodTip)}</div>
      <div class="sheet-tint" style="font-size:0.84rem">${esc(sop.disclaimer)}</div>
      ${sop.procedures.map((proc) => `
        <article class="sheet">
          <h3>${esc(proc.title)}</h3>
          <div class="zh-line" style="margin-bottom:12px">${esc(proc.titleZh)}</div>
          ${proc.boxes.map((b) => `
            <div class="sop-box ${b.kind}">
              <div class="sop-box-head">
                <span class="sop-num mono">${esc(b.boxNo)}</span>
                <span>${esc(b.tag)}</span>
              </div>
              ${bilingualBlockHTML({ en: b.en, zh: b.zh, cueZh: b.tag + '：' + b.zh })}
            </div>`).join('')}

          <h3 style="margin-top:16px">主管現場追問模擬（先聽男主管問，再跟女老師答）</h3>
          ${proc.followUps.map((fu) => `
            <div style="padding-top:12px;margin-top:12px;border-top:1px solid var(--border)">
              <span class="tag mono">${esc(fu.id)}</span>
              <div class="en-sentence" style="font-weight:600;margin-top:6px">${esc(fu.qEn)}</div>
              <div class="zh-line">${esc(fu.qZh)}</div>
              ${audioControlsHTML(fu.qAudio, 'interviewer_m', fu.qEn, { showLoop: false, label: '男主管追問' })}
              <div style="margin-top:8px">
                ${bilingualBlockHTML({ en: fu.aEn, zh: fu.aZh, cueZh: fu.aZh })}
                ${audioControlsHTML(fu.aAudio, 'teacher_f', fu.aEn, { label: '女老師示範答' })}
              </div>
            </div>`).join('')}
        </article>`).join('')}
    `}`;
}

// ==========================================
// TAB 4: SPACED REPETITION FLASHCARDS, MISTAKE NOTEBOOK, UPDATE & BACKUP
// ==========================================
function renderReview() {
  const allCards = app.data.flashcards.cards;
  const filtered = app.fcFilter === 'all' ? allCards : allCards.filter((c) => c.layer === app.fcFilter);
  const due = getDueCards(app.state, filtered);
  const curCard = due[0] || null;
  const mistakes = Object.values(app.state.mistakes || {});
  const manifest = app.data.manifest;

  return `
    <h1>科學閃卡、錯題本與教材更新</h1>
    <p class="lead">每張卡只考 1 件事（原子化記憶法），系統依你回答熟練度自動排隔天、3 天或 7 天後再考。</p>

    <div class="filter-grid">
      ${[
        ['all', `全部(${allCards.length})`],
        ['L1', 'L1 認詞'],
        ['L2', 'L2 句骨'],
        ['L3', 'L3 陷阱'],
      ].map(([k, lbl]) => `
        <button class="filter-pill ${app.fcFilter === k ? 'active' : ''}" type="button" data-fc-filter="${k}">
          ${lbl}
        </button>`).join('')}
    </div>

    ${app.fcLastMsg ? `<div class="callout-ok">${esc(app.fcLastMsg)}</div>` : ''}

    ${curCard ? `
      <section class="flashcard">
        <div>
          <div class="row-between">
            <span class="tag ${curCard.layer === 'L3' ? 'trap' : 'accent'}">${esc(curCard.layer)} · ${esc(curCard.layerName)}</span>
            <span class="tag mono">剩餘待複習 ${due.length} 張</span>
          </div>
          <div class="fc-front">${esc(curCard.front)}</div>
          <div class="fc-hint">${esc(curCard.frontHint)}</div>
          ${curCard.audio ? audioControlsHTML(curCard.audio, 'teacher_f', curCard.front, { showLoop: false, label: '播女老師語音' }) : ''}
        </div>

        ${app.fcFlipped ? `
          <div class="fc-back">
            <div style="font-size:1.05rem;font-weight:700;margin-bottom:6px">${esc(curCard.back)}</div>
            <div class="zh-line" style="font-size:0.88rem">${esc(curCard.note)}</div>
            <div class="rate-grid">
              <button class="rate-btn r1" type="button" data-fc-grade="${curCard.id}" data-rating="1">再練一次（10分後）</button>
              <button class="rate-btn r2" type="button" data-fc-grade="${curCard.id}" data-rating="2">有點卡（半天後）</button>
              <button class="rate-btn r3" type="button" data-fc-grade="${curCard.id}" data-rating="3">記住了（1–3天）</button>
              <button class="rate-btn r4" type="button" data-fc-grade="${curCard.id}" data-rating="4">秒答反射（3–7天）</button>
            </div>
          </div>
        ` : `
          <button class="btn-primary" style="margin-top:16px" type="button" data-fc-flip>
            先在心裡講出來，再點此看答案
          </button>`}
      </section>
    ` : `
      <section class="sheet">
        <div class="callout-ok" style="margin-top:0">這個分類目前到期閃卡全部清零！你可以切換其他分類，或點下方重練一輪。</div>
        <button class="btn-secondary" type="button" data-fc-reset-due>立刻重練這組閃卡</button>
      </section>`}

    <h2>自動錯題本（${mistakes.length} 題待清零）</h2>
    ${mistakes.length ? mistakes.map((m) => `
      <article class="sheet">
        <div class="row-between">
          <span class="tag trap">曾答錯 ${m.count} 次</span>
          <button class="btn-link" type="button" data-clear-mistake="${esc(m.id)}">我懂了，移出</button>
        </div>
        <p style="font-weight:600;margin-top:8px">${esc(m.prompt)}</p>
        <div class="callout-ok" style="margin:8px 0 0">
          <strong>正確觀念：</strong>${esc(m.rightAnswer)}<br />
          <span style="font-size:0.86rem">${esc(m.tip)}</span>
        </div>
      </article>`).join('') : `
      <section class="sheet-tint">目前沒有未消化的錯題，繼續保持！小測答錯的題目會自動收集在這裡。</section>`}

    <h2>教材版本更新與進度備份</h2>
    <section class="sheet">
      <div class="row-between">
        <div>
          <div style="font-weight:700">目前教材版本：<span class="mono">${esc(manifest.version)}</span></div>
          <div style="font-size:0.84rem;color:var(--ink-2)">更新日期：${esc(manifest.updatedAt)}</div>
        </div>
        <button class="btn-secondary" type="button" id="btn-check-update">
          ${icons.refresh(16)} 檢查教材更新
        </button>
      </div>
      <p class="zh-line" style="font-size:0.86rem;margin-top:8px">${esc(manifest.releaseNotes)}</p>
      <hr class="divider" />
      <p class="zh-line" style="font-size:0.85rem">你的進度、閃卡記憶曲線、錯題本與個人案例槽皆存在本機手機瀏覽器中，更新教材絕不遺失。換手機時可用下方匯出／匯入備份：</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
        <button class="btn-secondary" type="button" id="btn-export-progress">${icons.download(16)} 匯出進度備份</button>
        <label class="btn-secondary" style="cursor:pointer">
          ${icons.upload(16)} 匯入還原進度
          <input id="input-import-progress" type="file" accept=".json,application/json" hidden />
        </label>
      </div>
    </section>`;
}

function render() {
  const main = document.getElementById('app');
  if (!app.data.manifest) return;

  if (app.tab === 'today') main.innerHTML = renderToday();
  else if (app.tab === 'learn') main.innerHTML = renderLearn();
  else if (app.tab === 'interview') main.innerHTML = renderInterview();
  else if (app.tab === 'review') main.innerHTML = renderReview();

  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === app.tab);
  });

  updateDueBadge();
  syncAudioButtons();
}

async function checkUpdates(silent = false) {
  try {
    const res = await fetch(`./data/manifest.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const remote = await res.json();
    if (remote.version !== app.data.manifest.version) {
      document.getElementById('update-banner-text').textContent =
        `偵測到新版教材 ${remote.version}（進度會完整保留）`;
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
      stopAudio();
      app.tab = btn.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  });

  // Theme Toggle
  document.getElementById('btn-theme').addEventListener('click', () => {
    app.state.theme = app.state.theme === 'dark' ? 'light' : 'dark';
    saveState(app.state);
    applyTheme();
  });

  // Speed Toggle
  document.getElementById('btn-speed').addEventListener('click', () => {
    const idx = SPEEDS.indexOf(app.state.speed);
    app.state.speed = SPEEDS[(idx + 1) % SPEEDS.length];
    saveState(app.state);
    applySpeedUI();
    showToast(`語速切換為 ${app.state.speed}x${app.state.speed === 0.75 ? '（零基礎慢速跟讀）' : ''}`);
  });

  // 4-Stage Scaffolding Slider
  document.querySelectorAll('.scaffold-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.state.scaffold = btn.dataset.scaffold;
      saveState(app.state);
      applyScaffoldUI();
      render();
    });
  });

  // Update Banner Apply
  document.getElementById('btn-apply-update').addEventListener('click', async () => {
    if (app.swReg && app.swReg.waiting) {
      app.swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    window.location.reload();
  });

  // Delegated interactions inside #app
  const main = document.getElementById('app');

  main.addEventListener('click', (e) => {
    const t = e.target;

    const playBtn = t.closest('[data-audio-play]');
    if (playBtn) {
      playClip(playBtn.dataset.audioPlay, playBtn.dataset.fallback, false);
      return;
    }

    const loopBtn = t.closest('[data-audio-loop]');
    if (loopBtn) {
      const id = loopBtn.dataset.audioLoop;
      if (app.audio.loopId === id) {
        stopAudio();
      } else {
        playClip(id, loopBtn.dataset.fallback, true);
        showToast('循環跟讀中（每遍間隔 1.7 秒方便開口跟唸）');
      }
      return;
    }

    const veil = t.closest('[data-veil]');
    if (veil) {
      veil.classList.toggle('revealed');
      return;
    }

    const stepBtn = t.closest('[data-toggle-step]');
    if (stepBtn) {
      const key = stepBtn.dataset.toggleStep;
      app.state.doneSteps[key] = !app.state.doneSteps[key];
      touchActivity(app.state);
      render();
      if (app.state.doneSteps[key]) showToast('完成一項今日微任務！');
      return;
    }

    const jumpBtn = t.closest('[data-jump-tab]');
    if (jumpBtn) {
      stopAudio();
      app.tab = jumpBtn.dataset.jumpTab;
      render();
      const anchor = jumpBtn.dataset.jumpAnchor;
      requestAnimationFrame(() => {
        const el = anchor && document.getElementById(anchor);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0 });
      });
      return;
    }

    const scrollBtn = t.closest('[data-scroll-to]');
    if (scrollBtn) {
      const el = document.getElementById(scrollBtn.dataset.scrollTo);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const quizBtn = t.closest('[data-quiz-pick]');
    if (quizBtn) {
      const qid = quizBtn.dataset.quizPick;
      const optIdx = Number(quizBtn.dataset.opt);
      const q = app.data.w01.quickCheck.find((x) => x.id === qid);
      if (!q) return;
      const ok = optIdx === q.correct;
      app.state.quizDone[`w01_${qid}`] = { ok, picked: optIdx };
      if (!ok) {
        recordMistake(app.state, {
          id: `w01_${qid}`,
          prompt: q.prompt,
          rightAnswer: q.options[q.correct].text,
          tip: q.options[q.correct].explain,
        });
      }
      touchActivity(app.state);
      render();
      return;
    }

    const ivSubBtn = t.closest('[data-iv-sub]');
    if (ivSubBtn) {
      stopAudio();
      app.interviewSub = ivSubBtn.dataset.ivSub;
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
            showToast(`${qid} 計時結束！做得很棒！`);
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
      const maxSec = Number(tmReset.dataset.timerSec);
      if (app.timers[qid]?.handle) clearInterval(app.timers[qid].handle);
      app.timers[qid] = { remain: maxSec, handle: null };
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
      const cid = gradeBtn.dataset.fcGrade;
      const rating = Number(gradeBtn.dataset.rating);
      const rec = gradeCard(app.state, cid, rating);
      app.fcFlipped = false;
      app.fcLastMsg = `已記錄！這張卡片排程：${formatNextInterval(rec.intervalDays)}`;
      render();
      return;
    }

    if (t.closest('[data-fc-reset-due]')) {
      const allCards = app.data.flashcards.cards;
      const filtered = app.fcFilter === 'all' ? allCards : allCards.filter((c) => c.layer === app.fcFilter);
      for (const c of filtered) {
        if (app.state.srs[c.id]) app.state.srs[c.id].dueAt = 0;
      }
      saveState(app.state);
      app.fcFlipped = false;
      app.fcLastMsg = '已開啟新一輪練習！';
      render();
      return;
    }

    const clearM = t.closest('[data-clear-mistake]');
    if (clearM) {
      clearMistake(app.state, clearM.dataset.clearMistake);
      showToast('已從錯題本清零！');
      render();
      return;
    }

    if (t.closest('#btn-check-update')) {
      checkUpdates(false);
      return;
    }

    if (t.closest('#btn-export-progress')) {
      const blob = new Blob([exportProgressJSON(app.state)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `onto-fse-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('已匯出學習進度備份檔');
      return;
    }
  });

  // Private custom slot editing (localStorage only, never uploaded)
  main.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-slot-key]');
    if (inp) {
      app.state.customSlots[inp.dataset.slotKey] = inp.value.trim();
      saveState(app.state);
      render();
      showToast('已套用你的本機案例欄位（僅存此手機）');
      return;
    }
    if (e.target.id === 'input-import-progress' && e.target.files?.[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          app.state = importProgressJSON(String(reader.result));
          applyTheme();
          applySpeedUI();
          applyScaffoldUI();
          render();
          showToast('學習進度還原成功！');
        } catch {
          showToast('匯入失敗：檔案格式不正確');
        }
      };
      reader.readAsText(e.target.files[0]);
    }
  });

  // Stop audio cleanly if phone switches background app (fixes iOS Safari deadlock)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAudio();
  });
}

async function init() {
  applyTheme();
  applySpeedUI();
  applyScaffoldUI();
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
    app.state.seenVersion = manifest.version;
    saveState(app.state);
    render();
  } catch (err) {
    document.getElementById('app').innerHTML = `
      <div class="callout-danger">
        <strong>教材載入失敗：</strong>${esc(err.message)}。請重新整理頁面。
      </div>`;
  }

  // Register Service Worker for offline PWA + update checks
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
