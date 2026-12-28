// Persistent learner state, SM-2/FSRS-style spaced repetition, Mistake Notebook, & private case slots.
// Survives textbook updates because all progress is keyed by stable item IDs in localStorage.

const STORAGE_KEY = 'onto_fse_progress_v1';

const DEFAULT_STATE = () => ({
  scaffold: 'full',      // 'full' | 'bilingual' | 'en_only' | 'blind'
  theme: 'light',        // 'light' | 'dark'
  speed: 1.0,            // 0.75 | 0.85 | 1.0
  seenVersion: null,
  doneSteps: {},         // { "w01_s1": true }
  listened: {},          // { audioId: count }
  quizDone: {},          // { "w01_q01": { ok: true, tries: 1 } }
  mistakes: {},          // { id: { id, prompt, rightAnswer, tip, audio, count, lastAt } }
  srs: {},               // { cardId: { reps, intervalDays, ease, dueAt, lapses } }
  customSlots: {},       // { key: value } - stays strictly on this phone!
  dailyLog: {},          // { "YYYY-MM-DD": actionsCount }
});

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE();
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE(), ...parsed };
  } catch {
    return DEFAULT_STATE();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors on private browsing
  }
}

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function touchActivity(state) {
  const key = todayStr();
  state.dailyLog[key] = (state.dailyLog[key] || 0) + 1;
  saveState(state);
}

export function getStreakDays(state) {
  const days = Object.keys(state.dailyLog || {}).sort().reverse();
  if (!days.length) return 0;
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const k = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
    if (state.dailyLog[k] > 0) {
      streak++;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Grade a flashcard (rating: 1 = 再練一次, 2 = 有點卡, 3 = 記住了, 4 = 秒答反射)
 */
export function gradeCard(state, cardId, rating) {
  const now = Date.now();
  const prev = state.srs[cardId] || { reps: 0, intervalDays: 0, ease: 2.5, dueAt: 0, lapses: 0 };
  let { reps, intervalDays, ease, lapses } = prev;

  if (rating === 1) {
    reps = 0;
    lapses += 1;
    intervalDays = 0.007; // ~10 minutes later
    ease = Math.max(1.3, ease - 0.2);
  } else if (rating === 2) {
    reps = Math.max(1, reps);
    intervalDays = reps === 1 ? 0.5 : Math.max(1, intervalDays * 1.2);
    ease = Math.max(1.3, ease - 0.12);
  } else if (rating === 3) {
    reps += 1;
    if (reps === 1) intervalDays = 1;
    else if (reps === 2) intervalDays = 3;
    else intervalDays = Math.round(intervalDays * ease);
  } else {
    reps += 1;
    if (reps === 1) intervalDays = 3;
    else if (reps === 2) intervalDays = 7;
    else intervalDays = Math.round(intervalDays * ease * 1.3);
    ease = Math.min(3.0, ease + 0.12);
  }

  const dueAt = now + Math.round(intervalDays * 86400 * 1000);
  state.srs[cardId] = { reps, intervalDays, ease: Number(ease.toFixed(2)), dueAt, lapses };
  touchActivity(state);
  return state.srs[cardId];
}

export function getDueCards(state, cards) {
  const now = Date.now();
  return cards.filter((c) => {
    const rec = state.srs[c.id];
    return !rec || rec.dueAt <= now;
  });
}

export function formatNextInterval(days) {
  if (days < 0.05) return '10 分鐘後再考一次';
  if (days < 1) return '12 小時後複習';
  if (days === 1) return '明天再複習';
  return `${Math.round(days)} 天後複習`;
}

export function recordMistake(state, item) {
  const prev = state.mistakes[item.id];
  state.mistakes[item.id] = {
    ...item,
    count: (prev ? prev.count : 0) + 1,
    lastAt: new Date().toISOString(),
  };
  saveState(state);
}

export function clearMistake(state, id) {
  delete state.mistakes[id];
  saveState(state);
}

export function exportProgressJSON(state) {
  return JSON.stringify({ exportedAt: new Date().toISOString(), state }, null, 2);
}

export function importProgressJSON(text) {
  const parsed = JSON.parse(text);
  const next = parsed.state ? { ...DEFAULT_STATE(), ...parsed.state } : { ...DEFAULT_STATE(), ...parsed };
  saveState(next);
  return next;
}
