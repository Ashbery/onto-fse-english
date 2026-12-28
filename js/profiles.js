// Multi-User & Device-Aware Store + Universal Bookmark & Resume Tracker + Spaced Repetition
// Supports 2+ independent users on one phone/tablet AND cleanly identifies each device.
// Preserves all user progress across textbook JSON updates.

const STORE_KEY = 'onto_fse_profiles_v2';
const LEGACY_KEY = 'onto_fse_progress_v1';

export const AVATAR_COLORS = ['#0D6E6E', '#B45309', '#1D4E7A', '#7C3AED', '#BE185D'];

export function detectDeviceLabel() {
  const ua = navigator.userAgent || '';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad';
  if (/Android/i.test(ua)) return 'Android 手機';
  if (/Windows/i.test(ua)) return 'Windows 電腦';
  if (/Macintosh/i.test(ua)) return 'Mac 電腦';
  return '本機瀏覽器';
}

function makeDeviceId() {
  return 'dev_' + Math.random().toString(36).slice(2, 8);
}

export function createEmptyProfileData() {
  return {
    look: 'field',         // 'field' | 'paper' | 'night'
    scaffold: 'full',      // 'full' | 'bilingual' | 'en_only' | 'blind'
    speed: 0.85,           // 0.75 | 0.85 | 1.0 (zero-beginner friendly default 0.85x!)
    vocabView: 'focus',    // 'focus' | 'list'
    lastRead: null,        // { route, title, subtitle, progressPct, updatedAt }
    bookmarks: [],         // [{ id, route, title, category, savedAt }]
    visitedChapters: {},   // { chapterId: { seenItems: [], total: N, updatedAt } }
    doneSteps: {},
    listened: {},
    quizDone: {},
    mistakes: {},
    srs: {},
    customSlots: {},
    dailyLog: {},
  };
}

export function loadStore() {
  const deviceLabel = detectDeviceLabel();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length) {
        parsed.deviceLabel = deviceLabel;
        if (!parsed.deviceId) parsed.deviceId = makeDeviceId();
        // Ensure every profile has all fields
        parsed.profiles = parsed.profiles.map((p) => ({
          ...p,
          data: { ...createEmptyProfileData(), ...(p.data || {}) },
        }));
        if (!parsed.profiles.some((p) => p.id === parsed.activeId)) {
          parsed.activeId = parsed.profiles[0].id;
        }
        return parsed;
      }
    }
  } catch {
    // fall through
  }

  // Migrate any v1 progress smoothly into Profile 1
  const data1 = createEmptyProfileData();
  try {
    const leg = localStorage.getItem(LEGACY_KEY);
    if (leg) {
      const old = JSON.parse(leg);
      if (old.theme === 'dark') data1.look = 'night';
      if (old.scaffold) data1.scaffold = old.scaffold;
      if (old.speed) data1.speed = old.speed;
      if (old.doneSteps) data1.doneSteps = old.doneSteps;
      if (old.listened) data1.listened = old.listened;
      if (old.quizDone) data1.quizDone = old.quizDone;
      if (old.mistakes) data1.mistakes = old.mistakes;
      if (old.srs) data1.srs = old.srs;
      if (old.customSlots) data1.customSlots = old.customSlots;
      if (old.dailyLog) data1.dailyLog = old.dailyLog;
    }
  } catch {
    // ignore
  }

  const fresh = {
    schemaVersion: 2,
    deviceId: makeDeviceId(),
    deviceLabel,
    activeId: 'u1',
    profiles: [
      { id: 'u1', name: '學習者 A', color: AVATAR_COLORS[0], createdAt: new Date().toISOString(), data: data1 },
    ],
  };
  saveStore(fresh);
  return fresh;
}

export function saveStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

export function getActiveProfile(store) {
  return store.profiles.find((p) => p.id === store.activeId) || store.profiles[0];
}

export function switchProfile(store, id) {
  if (store.profiles.some((p) => p.id === id)) {
    store.activeId = id;
    saveStore(store);
  }
  return getActiveProfile(store);
}

export function addProfile(store, name) {
  const clean = (name || '').trim() || `學習者 ${String.fromCharCode(65 + store.profiles.length)}`;
  const id = 'u_' + Date.now().toString(36);
  const color = AVATAR_COLORS[store.profiles.length % AVATAR_COLORS.length];
  const prof = {
    id,
    name: clean.slice(0, 16),
    color,
    createdAt: new Date().toISOString(),
    data: createEmptyProfileData(),
  };
  store.profiles.push(prof);
  store.activeId = id;
  saveStore(store);
  return prof;
}

export function renameProfile(store, id, newName) {
  const p = store.profiles.find((x) => x.id === id);
  const clean = (newName || '').trim();
  if (p && clean) {
    p.name = clean.slice(0, 16);
    saveStore(store);
  }
}

export function deleteProfile(store, id) {
  if (store.profiles.length <= 1) return false;
  store.profiles = store.profiles.filter((x) => x.id !== id);
  if (store.activeId === id) store.activeId = store.profiles[0].id;
  saveStore(store);
  return true;
}

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function touchActivity(store) {
  const data = getActiveProfile(store).data;
  const key = todayStr();
  data.dailyLog[key] = (data.dailyLog[key] || 0) + 1;
  saveStore(store);
}

export function getStreakDays(data) {
  const days = Object.keys(data.dailyLog || {}).sort().reverse();
  if (!days.length) return 0;
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const k = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
    if (data.dailyLog[k] > 0) streak++;
    else if (i > 0) break;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// Auto-save "Last Read" position for the active user
export function recordLastRead(store, { route, title, subtitle, progressPct }) {
  const data = getActiveProfile(store).data;
  data.lastRead = {
    route,
    title,
    subtitle,
    progressPct: Math.max(0, Math.min(100, Math.round(progressPct || 0))),
    updatedAt: new Date().toISOString(),
  };
  saveStore(store);
}

export function markVisited(store, chapterId, itemKey, totalCount) {
  const data = getActiveProfile(store).data;
  const rec = data.visitedChapters[chapterId] || { seen: [], total: totalCount };
  if (itemKey != null && !rec.seen.includes(String(itemKey))) {
    rec.seen.push(String(itemKey));
  }
  rec.total = totalCount;
  rec.updatedAt = new Date().toISOString();
  data.visitedChapters[chapterId] = rec;
  saveStore(store);
}

export function getChapterPct(data, chapterId, fallbackTotal = 1) {
  const rec = data.visitedChapters?.[chapterId];
  if (!rec) return 0;
  const total = rec.total || fallbackTotal || 1;
  return Math.min(100, Math.round((rec.seen.length / total) * 100));
}

// Bookmarks (per user)
export function isBookmarked(data, bookmarkId) {
  return (data.bookmarks || []).some((b) => b.id === bookmarkId);
}

export function toggleBookmark(store, item) {
  const data = getActiveProfile(store).data;
  const idx = (data.bookmarks || []).findIndex((b) => b.id === item.id);
  let added = false;
  if (idx >= 0) {
    data.bookmarks.splice(idx, 1);
  } else {
    data.bookmarks.unshift({ ...item, savedAt: new Date().toISOString() });
    added = true;
  }
  saveStore(store);
  return added;
}

// Spaced repetition (SM-2 / FSRS-inspired)
export function gradeCard(store, cardId, rating) {
  const data = getActiveProfile(store).data;
  const now = Date.now();
  const prev = data.srs[cardId] || { reps: 0, intervalDays: 0, ease: 2.5, dueAt: 0, lapses: 0 };
  let { reps, intervalDays, ease, lapses } = prev;

  if (rating === 1) {
    reps = 0;
    lapses += 1;
    intervalDays = 0.007;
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
  data.srs[cardId] = { reps, intervalDays, ease: Number(ease.toFixed(2)), dueAt, lapses };
  touchActivity(store);
  return data.srs[cardId];
}

export function getDueCards(data, cards) {
  const now = Date.now();
  return cards.filter((c) => {
    const rec = data.srs?.[c.id];
    return !rec || rec.dueAt <= now;
  });
}

export function formatNextInterval(days) {
  if (days < 0.05) return '10 分鐘後再考一次';
  if (days < 1) return '12 小時後複習';
  if (days === 1) return '明天再複習';
  return `${Math.round(days)} 天後複習`;
}

export function recordMistake(store, item) {
  const data = getActiveProfile(store).data;
  const prev = data.mistakes[item.id];
  data.mistakes[item.id] = {
    ...item,
    count: (prev ? prev.count : 0) + 1,
    lastAt: new Date().toISOString(),
  };
  saveStore(store);
}

export function clearMistake(store, id) {
  const data = getActiveProfile(store).data;
  delete data.mistakes[id];
  saveStore(store);
}

export function exportActiveProfileJSON(store) {
  const prof = getActiveProfile(store);
  return JSON.stringify(
    {
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      fromDevice: store.deviceLabel,
      profile: prof,
    },
    null,
    2
  );
}

export function importProfileIntoActive(store, text) {
  const parsed = JSON.parse(text);
  const prof = getActiveProfile(store);
  if (parsed.profile && parsed.profile.data) {
    prof.name = parsed.profile.name || prof.name;
    prof.data = { ...createEmptyProfileData(), ...parsed.profile.data };
  } else if (parsed.state) {
    prof.data = { ...createEmptyProfileData(), ...parsed.state };
  } else {
    throw new Error('格式不相符');
  }
  saveStore(store);
  return prof;
}

export function formatRelativeTime(iso) {
  if (!iso) return '';
  const diffMin = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return '剛剛';
  if (diffMin < 60) return `${diffMin} 分鐘前`;
  const h = Math.round(diffMin / 60);
  if (h < 24) return `${h} 小時前`;
  return `${Math.round(h / 24)} 天前`;
}
