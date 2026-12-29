export type LookId = 'field' | 'paper' | 'night';
export type ScaffoldMode = 'full' | 'bilingual' | 'en_only' | 'blind';

export type VoiceKey =
  | 'coach_f_us'
  | 'engineer_f_us'
  | 'manager_m_us'
  | 'lead_m_uk'
  | 'mentor_f_calm'
  | 'peer_m_casual';

export interface VoiceMeta {
  label: string;
  accent: string;
  role: string;
  gender: 'female' | 'male';
}

export interface TimestampsManifest {
  version: number;
  voices: Record<string, VoiceKey>;
  clips: Record<string, { d: number; w: [string, number, number][] }>;
}

export interface ManifestData {
  schemaVersion: number;
  version: string;
  updatedAt: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  releaseNotes: string;
  voices?: Record<VoiceKey, VoiceMeta>;
  voiceMap?: Record<string, VoiceKey>;
  modules: {
    industry: string;
    roadmap: string;
    phonics: string;
    memory: string;
    grammar: string;
    office: string;
    vocabExtra: string;
    weeks: { id: string; week: number; file: string; ready: boolean }[];
    interview: string;
    sop: string;
    flashcards: string;
    timestamps?: string;
  };
}

export interface IndustryData {
  title: string;
  oneLine: string;
  domains: {
    id: string;
    category: string;
    syllables: string;
    examples: string;
    zh: string;
    analogy: string;
    spokenEn: string;
    spokenZh: string;
    audioId: string;
  }[];
  referenceVendors: { vendor: string; focus: string }[];
  fabGlossary: { term: string; zh: string }[];
}

export interface RoadmapData {
  phases: {
    id: string;
    shortTab: string;
    range: string;
    name: string;
    level: string;
    goal: string;
    weeks: {
      week: number;
      id: string;
      shortTitle: string;
      tags: string[];
      minutes: number;
      ready: boolean;
      summary: string;
    }[];
  }[];
}

export type MouthDiagramType =
  | 'open_vowel'
  | 'stop_burst'
  | 'lip_bite_v'
  | 'round_lips_w'
  | 'tongue_teeth_th'
  | 'airflow_sh'
  | 'tongue_up_l'
  | 'tongue_curl_r';

export type CloverTypeId =
  | 'closed'
  | 'cle'
  | 'open'
  | 'vowel_team'
  | 'vce'
  | 'bossy_r'
  | 'schwa';

export interface SoundWallFamily {
  id: string;
  nameZh: string;
  descZh: string;
}

export interface SoundWallItem {
  id: string;
  family: string;
  grapheme: string;
  labelZh: string;
  mouthCueZh: string;
  mouthDiagramType: MouthDiagramType;
  voiced: boolean;
  anchorWord: string;
  anchorZh: string;
  highlightPart: string;
  audioId: string;
}

export interface ElkoninBox {
  letters: string;
  soundCueZh: string;
  type: 'consonant' | 'vowel' | 'digraph' | 'bossy_r' | 'silent';
  silent?: boolean;
}

export interface ElkoninWord {
  id: string;
  word: string;
  zh: string;
  audioId: string;
  boxes: ElkoninBox[];
}

export interface CloverTypeCard {
  code: 'C' | 'L' | 'O' | 'V' | 'E' | 'R';
  id: Exclude<CloverTypeId, 'schwa'>;
  nameEn: string;
  nameZh: string;
  ruleZh: string;
  vowelRuleZh: string;
  examples: { word: string; split: string; zh: string; audioId: string }[];
}

export interface MagicEPair {
  shortWord: string;
  longWord: string;
  shortZh: string;
  longZh: string;
  vowel: string;
  consonant: string;
  audioId: string;
}

export interface ScoopSyllable {
  text: string;
  clover: CloverTypeId;
  stressed?: boolean;
  tipZh?: string;
}

export interface ScoopWordEntry {
  word: string;
  zh: string;
  audioId: string;
  syllables: ScoopSyllable[];
}

export interface HeartWordPart {
  text: string;
  heart?: boolean;
  hintZh: string;
}

export interface HeartWordEntry {
  word: string;
  zh: string;
  audioId: string;
  reasonZh: string;
  parts: HeartWordPart[];
  quizChoices: string[];
}

export interface PhonicsData {
  title: string;
  oneLine: string;
  soundWall: {
    families: SoundWallFamily[];
    sounds: SoundWallItem[];
  };
  elkoninWords: ElkoninWord[];
  cloverTypes: CloverTypeCard[];
  magicEPairs: MagicEPair[];
  scoopWords: ScoopWordEntry[];
  heartWords: HeartWordEntry[];
  syllableRules: { no: string; title: string; short: string; detail: string; example: string }[];
  alphabet: { letter: string; sound: string; sample: string; zh: string; tip: string }[];
  traps: { id: string; pair: string; wrong: string; right: string; mouth: string; audio: string }[];
  syllableDrills: { en: string; zh: string; parts: string[]; stress: number; audio: string }[];
}

export interface MemoryData {
  title: string;
  oneLine: string;
  methods: { no: string; name: string; short: string; how: string }[];
  roots: { part: string; kind: string; meaning: string; words: string[] }[];
  antonyms: { a: string; aZh: string; b: string; bZh: string; audioA: string; audioB: string }[];
}

export interface GrammarLesson {
  id: string;
  short: string;
  title: string;
  diagram: string;
  rule: string;
  pitfall: string;
  examples: { en: string; zh: string; audioId: string }[];
  builder: { zhPrompt: string; tokens: string[]; audioId: string };
}

export interface GrammarData {
  title: string;
  oneLine: string;
  lessons: GrammarLesson[];
}

export interface OfficeData {
  title: string;
  oneLine: string;
  sections: {
    id: string;
    short: string;
    desc: string;
    items: {
      id: string;
      tag: string;
      en: string;
      syllables: string;
      zh: string;
      tip: string;
      audioId: string;
    }[];
  }[];
  emails: {
    id: string;
    title: string;
    tag: string;
    subject: string;
    body: string;
    zh: string;
  }[];
}

export interface VocabItem {
  id: string;
  en: string;
  syllables: string;
  mouthTip?: string;
  memoryTip?: string;
  zh: string;
  analogy?: string;
  exampleEn: string;
  exampleZh: string;
  gloss?: { en: string; zh: string }[];
  audioWord: string;
  audioEx: string;
}

export interface UnifiedWord extends VocabItem {
  catGroup: string;
  badgeLabel: string;
  memoryTip: string;
}

export interface WeekData {
  id: string;
  week: number;
  phase: string;
  title: string;
  level: string;
  estimatedMinutes: number;
  oneLine: string;
  diagram: string;
  vocab: VocabItem[];
  frames: {
    id: string;
    pattern: string;
    zh: string;
    whyItWorks: string;
    examples: { en: string; zh: string; audioId: string }[];
  }[];
  spoken: {
    id: string;
    situation: string;
    en: string;
    syllables: string;
    zh: string;
    tip: string;
    audioId: string;
  }[];
  quickCheck: {
    id: string;
    prompt: string;
    options: { text: string; explain: string }[];
    correct: number;
    topicTag: string;
  }[];
}

export interface VocabExtraData {
  categories: { id: string; name: string; desc: string }[];
  words: (VocabItem & { cat: string; memoryTip: string })[];
}

export interface InterviewQuestion {
  id: string;
  category: string;
  badge: string;
  isTrap: boolean;
  targetSeconds: number;
  questionEn: string;
  questionZh: string;
  questionAudio: string;
  customSlots: { key: string; label: string; defaultVal: string }[];
  levels: { lv: number; name: string; desc: string; en: string; zh: string; audio: string }[];
  gloss: { en: string; zh: string }[];
  tip: string;
}

export interface InterviewData {
  note: string;
  categories: { id: string; name: string; range: string }[];
  questions: InterviewQuestion[];
}

export interface SopProcedure {
  id: string;
  shortTitle: string;
  title: string;
  titleZh: string;
  boxes: { boxNo: string; tag: string; kind: 'info' | 'warn' | 'spec' | 'danger'; en: string; zh: string }[];
  followUps: { id: string; qEn: string; qZh: string; qAudio: string; aEn: string; aZh: string; aAudio: string }[];
}

export interface SopData {
  disclaimer: string;
  methodTip: string;
  procedures: SopProcedure[];
}

export interface FlashcardItem {
  id: string;
  week: number;
  layer: 'L1' | 'L2' | 'L3';
  layerName: string;
  front: string;
  frontHint: string;
  back: string;
  note: string;
  audio?: string;
}

export interface FlashcardsData {
  cards: FlashcardItem[];
}

export interface AllCurriculumData {
  manifest: ManifestData;
  industry: IndustryData;
  roadmap: RoadmapData;
  phonics: PhonicsData;
  memory: MemoryData;
  grammar: GrammarData;
  office: OfficeData;
  vocabExtra: VocabExtraData;
  weeks: WeekData[];
  weekMap: Record<string, WeekData>;
  interview: InterviewData;
  sop: SopData;
  flashcards: FlashcardsData;
  all300: UnifiedWord[];
}

export interface BookmarkEntry {
  id: string;
  route: string;
  title: string;
  category: string;
  createdAt: string;
}

export interface LastReadEntry {
  route: string;
  title: string;
  subtitle: string;
  progressPct: number;
  updatedAt: string;
}

export interface MistakeEntry {
  id: string;
  prompt: string;
  rightAnswer: string;
  tip: string;
  count: number;
  updatedAt: string;
}

export interface ProfileData {
  look: LookId;
  speed: number;
  scaffold: ScaffoldMode;
  tourCompleted: boolean;
  lastRead: LastReadEntry | null;
  bookmarks: BookmarkEntry[];
  visitedChapters: Record<string, { seen: string[]; total: number }>;
  quizDone: Record<string, { picked: number; ok: boolean; at: string }>;
  mistakes: Record<string, MistakeEntry>;
  srs: Record<string, { interval: number; ease: number; reps: number; due: number }>;
  listened: Record<string, number>;
  customSlots: Record<string, string>;
  activeDays: string[];
  updatedAt: string;
}

export interface ProfileRecord {
  id: string;
  name: string;
  color: string;
  data: ProfileData;
}

export interface ProfileStore {
  version: number;
  deviceId: string;
  deviceLabel: string;
  activeProfileId: string;
  profiles: ProfileRecord[];
}

export type RouteState = {
  view:
    | 'home'
    | 'catalog'
    | 'industry'
    | 'phonics'
    | 'memory'
    | 'grammar'
    | 'office'
    | 'practice'
    | 'glossary'
    | 'week'
    | 'interview'
    | 'sop';
  sub: string;
  id: string;
  idx: number;
};
