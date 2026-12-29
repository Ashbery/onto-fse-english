import type { BookmarkEntry, FlashcardItem, LastReadEntry, LookId, ProfileData, ProfileRecord, ProfileStore } from './types';

const STORE_KEY = 'fse_handbook_profiles_v2';
const LEGACY_KEY = 'onto_fse_handbook_v1';
const PALETTE = ['#0B7275', '#A84B0A', '#12733A', '#1D4ED8', '#6D28D9', '#BE123C'];

export function detectDeviceLabel(): string {
  const ua = navigator.userAgent || '';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return 'Android 手機';
  if (/Macintosh/i.test(ua)) return 'Mac 電腦';
  if (/Windows/i.test(ua)) return 'Windows 電腦';
  return '行動裝置';
}

export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function makeDeviceId(): string {
  return 'dev_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function createEmptyProfileData(): ProfileData {
  return {
    look: 'field',
    speed: 0.9,
    scaffold: 'full',
    tourCompleted: false,
    lastRead: null,
    bookmarks: [],
    visitedChapters: {},
    quizDone: {},
    mistakes: {},
    srs: {},
    listened: {},
    customSlots: {},
    activeDays: [],
    updatedAt: new Date().toISOString(),
  };
}

function createProfile(id: string, name: string, colorIndex = 0): ProfileRecord {
  return {
    id,
    name,
    color: PALETTE[colorIndex % PALETTE.length],
    data: createEmptyProfileData(),
  };
}

export function loadStore(): ProfileStore {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProfileStore;
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        parsed.deviceLabel = detectDeviceLabel();
        parsed.profiles.forEach((p, idx) => {
          const rawColor = p.color === '#C26518' ? '#A84B0A' : p.color;
          p.color = rawColor || PALETTE[idx % PALETTE.length];
          const merged = { ...createEmptyProfileData(), ...(p.data || {}) };
          // Normalize legacy 0.85 speed smoothly to 0.9 if desired, or keep valid
          if (merged.speed === 0.85) merged.speed = 0.9;
          p.data = merged;
        });
        if (!parsed.profiles.some((p) => p.id === parsed.activeProfileId)) {
          parsed.activeProfileId = parsed.profiles[0].id;
        }
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }

  const pA = createProfile('user_a', '學習者 A', 0);
  const pB = createProfile('user_b', '學習者 B', 1);

  try {
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    if (legacyRaw) {
      const leg = JSON.parse(legacyRaw);
      pA.data.speed = leg.speed === 0.85 ? 0.9 : leg.speed || 0.9;
      pA.data.scaffold = leg.scaffold || 'full';
      pA.data.quizDone = leg.quizDone || {};
      pA.data.srs = leg.srs || {};
      pA.data.listened = leg.listened || {};
      pA.data.activeDays = leg.activeDays || [];
    }
  } catch {
    // ignore
  }

  const store: ProfileStore = {
    version: 2,
    deviceId: makeDeviceId(),
    deviceLabel: detectDeviceLabel(),
    activeProfileId: pA.id,
    profiles: [pA, pB],
  };
  saveStore(store);
  return store;
}

export function saveStore(store: ProfileStore): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

export function cloneStore(store: ProfileStore): ProfileStore {
  return structuredClone(store);
}

export function getActiveProfile(store: ProfileStore): ProfileRecord {
  return store.profiles.find((p) => p.id === store.activeProfileId) || store.profiles[0];
}

export function applyLookToDom(look: LookId): void {
  const safe: LookId = look === 'paper' || look === 'night' ? look : 'field';
  document.documentElement.setAttribute('data-look', safe);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', safe === 'night' ? '#0A1118' : safe === 'paper' ? '#FAF5EB' : '#F5F7F5');
  }
}

export function touchActivity(store: ProfileStore): ProfileStore {
  const next = cloneStore(store);
  const d = getActiveProfile(next).data;
  const k = todayKey();
  if (!d.activeDays.includes(k)) d.activeDays.push(k);
  d.updatedAt = new Date().toISOString();
  saveStore(next);
  return next;
}

export function recordLastRead(
  store: ProfileStore,
  entry: Omit<LastReadEntry, 'updatedAt'>
): ProfileStore {
  const next = cloneStore(store);
  const d = getActiveProfile(next).data;
  d.lastRead = { ...entry, updatedAt: new Date().toISOString() };
  d.updatedAt = new Date().toISOString();
  saveStore(next);
  return next;
}

export function markVisited(
  store: ProfileStore,
  chapterId: string,
  itemKey: string,
  totalCount: number
): ProfileStore {
  const next = cloneStore(store);
  const d = getActiveProfile(next).data;
  const rec = d.visitedChapters[chapterId] || { seen: [], total: totalCount };
  rec.total = Math.max(rec.total || 0, totalCount);
  if (!rec.seen.includes(itemKey)) rec.seen.push(itemKey);
  d.visitedChapters[chapterId] = rec;
  saveStore(next);
  return next;
}

export function getChapterPct(data: ProfileData, chapterId: string, fallbackTotal = 1): number {
  const rec = data.visitedChapters?.[chapterId];
  if (!rec || !rec.seen?.length) return 0;
  const denom = Math.max(1, rec.total || fallbackTotal);
  return Math.min(100, Math.round((rec.seen.length / denom) * 100));
}

export function toggleBookmarkInStore(
  store: ProfileStore,
  item: Omit<BookmarkEntry, 'createdAt'>
): { store: ProfileStore; added: boolean } {
  const next = cloneStore(store);
  const d = getActiveProfile(next).data;
  const idx = d.bookmarks.findIndex((b) => b.id === item.id);
  let added = false;
  if (idx >= 0) {
    d.bookmarks.splice(idx, 1);
  } else {
    d.bookmarks.unshift({ ...item, createdAt: new Date().toISOString() });
    added = true;
  }
  d.updatedAt = new Date().toISOString();
  saveStore(next);
  return { store: next, added };
}

export function isBookmarked(data: ProfileData, id: string): boolean {
  return (data.bookmarks || []).some((b) => b.id === id);
}

export function addProfileToStore(store: ProfileStore, name: string): ProfileStore {
  const clean = name.trim().slice(0, 16);
  if (!clean) return store;
  const next = cloneStore(store);
  const id = 'user_' + Math.random().toString(36).slice(2, 8);
  next.profiles.push(createProfile(id, clean, next.profiles.length));
  next.activeProfileId = id;
  saveStore(next);
  return next;
}

export function renameProfileInStore(store: ProfileStore, profileId: string, name: string): ProfileStore {
  const clean = name.trim().slice(0, 16);
  if (!clean) return store;
  const next = cloneStore(store);
  const target = next.profiles.find((p) => p.id === profileId);
  if (target) target.name = clean;
  saveStore(next);
  return next;
}

export function gradeFlashcardInStore(
  store: ProfileStore,
  cardId: string,
  rating: 1 | 2 | 3 | 4
): { store: ProfileStore; label: string } {
  const next = cloneStore(store);
  const d = getActiveProfile(next).data;
  const prev = d.srs[cardId] || { interval: 0, ease: 2.5, reps: 0, due: 0 };
  const now = Date.now();
  let interval = prev.interval;
  let ease = prev.ease;
  let reps = prev.reps;
  let due = now;
  let label = '';

  if (rating === 1) {
    reps = 0;
    interval = 0;
    ease = Math.max(1.3, ease - 0.2);
    due = now + 10 * 60 * 1000;
    label = '10 分鐘後再考一次';
  } else if (rating === 2) {
    reps = Math.max(1, reps);
    interval = Math.max(0.5, interval ? interval * 1.2 : 0.5);
    ease = Math.max(1.3, ease - 0.1);
    due = now + Math.round(interval * 86400000);
    label = interval < 1 ? '12 小時後再複習' : `${Math.round(interval)} 天後複習`;
  } else if (rating === 3) {
    reps += 1;
    interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(interval * ease);
    due = now + interval * 86400000;
    label = `${interval} 天後複習`;
  } else {
    reps += 1;
    ease = Math.min(2.8, ease + 0.15);
    interval = reps === 1 ? 3 : Math.round(Math.max(2, interval) * ease * 1.3);
    due = now + interval * 86400000;
    label = `${interval} 天後再複習`;
  }

  d.srs[cardId] = { interval, ease: Number(ease.toFixed(2)), reps, due };
  const k = todayKey();
  if (!d.activeDays.includes(k)) d.activeDays.push(k);
  saveStore(next);
  return { store: next, label };
}

export function getDueCards(data: ProfileData, allCards: FlashcardItem[]): FlashcardItem[] {
  const now = Date.now();
  return allCards.filter((c) => {
    const rec = data.srs?.[c.id];
    return !rec || rec.due <= now;
  });
}

export function getStreakDays(data: ProfileData): number {
  const set = new Set(data.activeDays || []);
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
    if (set.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function formatRelativeTime(iso: string): string {
  if (!iso) return '';
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return '剛剛';
  if (diffMin < 60) return `${diffMin} 分鐘前`;
  const h = Math.floor(diffMin / 60);
  if (h < 24) return `${h} 小時前`;
  return `${Math.floor(h / 24)} 天前`;
}
