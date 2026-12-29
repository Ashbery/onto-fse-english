import type { ManifestData, TimestampsManifest, VoiceKey, VoiceMeta } from './types';

export const DEFAULT_VOICES: Record<VoiceKey, VoiceMeta> = {
  coach_f_us: {
    label: 'Emma · 美式女教練',
    accent: '美式英語',
    role: '自然拼讀、單字音節與文法教練',
    gender: 'female',
  },
  engineer_f_us: {
    label: 'Maya · 加州女工程師',
    accent: '美式西岸',
    role: '無塵室日常、現場例句與看圖認字',
    gender: 'female',
  },
  manager_m_us: {
    label: 'David · 美式男主管',
    accent: '美式英語',
    role: '外商主管一面提問與關鍵追問',
    gender: 'male',
  },
  lead_m_uk: {
    label: 'Oliver · 英式資深技師',
    accent: '英式國際',
    role: '跨國會議、郵件溝通與英文 SOP 演練',
    gender: 'male',
  },
  mentor_f_calm: {
    label: 'Claire · 沉穩女講師',
    accent: '北美中低音',
    role: '產業導覽、安全程序與面試完整示範',
    gender: 'female',
  },
  peer_m_casual: {
    label: 'Jake · 美式男同事',
    accent: '美式日常',
    role: '辦公室寒暄、海外出差與輕鬆對答',
    gender: 'male',
  },
};

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

let cachedTimestamps: TimestampsManifest | null = null;
let loadPromise: Promise<TimestampsManifest | null> | null = null;

/**
 * Lazily fetches `data/timestamps.json` once and caches in memory.
 * Returns null cleanly if offline or not yet generated so KTV gracefully falls back.
 */
export function loadTimestamps(): Promise<TimestampsManifest | null> {
  if (cachedTimestamps) return Promise.resolve(cachedTimestamps);
  if (!loadPromise) {
    loadPromise = fetch('./data/timestamps.json')
      .then((res) => {
        if (!res.ok) return null;
        return res.json() as Promise<TimestampsManifest>;
      })
      .then((parsed) => {
        if (parsed && parsed.clips && typeof parsed.clips === 'object') {
          cachedTimestamps = parsed;
          return parsed;
        }
        return null;
      })
      .catch(() => null);
  }
  return loadPromise;
}

export function getCachedTimestamps(): TimestampsManifest | null {
  return cachedTimestamps;
}

export function resolveVoiceKey(
  audioId: string,
  fallbackVoice?: VoiceKey | 'teacher_f' | 'interviewer_m',
  timestamps?: TimestampsManifest | null
): VoiceKey {
  const fromTs = timestamps?.voices?.[audioId];
  if (fromTs && fromTs in DEFAULT_VOICES) return fromTs;
  if (fallbackVoice && fallbackVoice in DEFAULT_VOICES) return fallbackVoice as VoiceKey;
  if (fallbackVoice === 'interviewer_m') return 'manager_m_us';
  // Heuristic fallback matching our 6-speaker audio routing
  if (audioId.startsWith('int_') && audioId.endsWith('_q')) return 'manager_m_us';
  if (audioId.startsWith('int_')) return 'mentor_f_calm';
  if (audioId.startsWith('sop_') && audioId.endsWith('_q')) return 'lead_m_uk';
  if (audioId.startsWith('sop_') || audioId.startsWith('ind_')) return 'mentor_f_calm';
  if (audioId.startsWith('mtg_')) return 'lead_m_uk';
  if (audioId.startsWith('off_') || audioId.startsWith('day_')) return 'peer_m_casual';
  if (audioId.startsWith('pic_') || audioId.endsWith('_ex') || audioId.endsWith('_e')) return 'engineer_f_us';
  return 'coach_f_us';
}

export function resolveVoiceMeta(
  audioId: string,
  manifest?: ManifestData | null,
  fallbackVoice?: VoiceKey | 'teacher_f' | 'interviewer_m',
  timestamps?: TimestampsManifest | null
): VoiceMeta & { key: VoiceKey } {
  const key = resolveVoiceKey(audioId, fallbackVoice, timestamps ?? cachedTimestamps);
  const meta = manifest?.voices?.[key] || DEFAULT_VOICES[key] || DEFAULT_VOICES.coach_f_us;
  return { ...meta, key };
}

/**
 * Estimates syllable weight for fallback KTV timings when a custom TTS sentence
 * or missing clip entry has no Whisper timestamps.
 */
function syllableWeight(token: string): number {
  const letters = token.toLowerCase().replace(/[^a-z]/g, '');
  if (!letters) return 0.6;
  const groups = letters.match(/[aeiouy]+/g);
  const base = Math.max(1, groups ? groups.length : 1);
  const punctBoost = /[.!?]$/.test(token) ? 0.55 : /[,;:]$/.test(token) ? 0.3 : 0;
  return base + punctBoost;
}

export function buildPseudoWordTimings(text: string, durationSec?: number): WordTiming[] {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const weights = tokens.map(syllableWeight);
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  const totalDur = Math.max(0.8, durationSec && durationSec > 0.2 ? durationSec : Math.max(1.2, totalW * 0.26));
  const lead = 0.04;
  const usable = Math.max(0.4, totalDur - lead * 2);
  let cursor = lead;
  return tokens.map((word, idx) => {
    const span = (weights[idx] / totalW) * usable;
    const start = Number(cursor.toFixed(3));
    const end = Number((cursor + span).toFixed(3));
    cursor += span;
    return { word, start, end };
  });
}

/**
 * Resolves live Whisper word timings for an audioId aligned onto the display text,
 * falling back smoothly to syllable-weighted pseudo-timings if unavailable.
 */
export function resolveWordTimings(
  audioId: string,
  displayText: string,
  timestamps: TimestampsManifest | null,
  audioDuration?: number
): { words: WordTiming[]; duration: number; source: 'whisper' | 'estimated' } {
  const clip = timestamps?.clips?.[audioId];
  const displayTokens = displayText.trim().split(/\s+/).filter(Boolean);
  if (clip && Array.isArray(clip.w) && clip.w.length > 0) {
    // If token counts match or are close, preserve exact Whisper word timing list
    const whisperWords: WordTiming[] = clip.w.map(([w, s, e]) => ({
      word: w,
      start: s,
      end: Math.max(s + 0.06, e),
    }));
    // If display text matches whisper word count, prefer display punctuation/casing
    if (displayTokens.length === whisperWords.length) {
      return {
        words: whisperWords.map((item, idx) => ({ ...item, word: displayTokens[idx] })),
        duration: Math.max(clip.d || 0, whisperWords[whisperWords.length - 1].end),
        source: 'whisper',
      };
    }
    return {
      words: whisperWords,
      duration: Math.max(clip.d || 0, whisperWords[whisperWords.length - 1].end),
      source: 'whisper',
    };
  }

  const est = buildPseudoWordTimings(displayText, audioDuration);
  const dur = est.length > 0 ? est[est.length - 1].end : Math.max(1, audioDuration || 1);
  return { words: est, duration: dur, source: 'estimated' };
}
