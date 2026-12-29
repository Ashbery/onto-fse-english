import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Gauge,
  GitBranch,
  Layers,
  MessageSquareHeart,
  ShieldAlert,
  TextQuote,
  Volume2,
  Wrench,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioEngine } from '@/lib/audio';
import { AudioBar, Badge, Card } from '@/components/ui/primitives';

export interface HotspotItem {
  key: string;
  label: string;
  en: string;
  syl: string;
  zh: string;
  tip: string;
  audio: string;
  x: number; // % from left
  y: number; // % from top
}

export const PICTURE_SCENES: Record<
  'tools' | 'machine' | 'office',
  {
    title: string;
    subtitle: string;
    image: string;
    defaultKey: string;
    spots: HotspotItem[];
  }
> = {
  tools: {
    title: '常用手工具與安全裝備',
    subtitle: '點圖上編號聽英文發音與說明',
    image: './images/pic_tools.webp',
    defaultKey: 'torque',
    spots: [
      { key: 'torque', label: '扭力起子', en: 'torque screwdriver', syl: 'TORK SKROO-drai-ver', zh: '扭力起子', tip: '鎖精密蓋板絕不憑手感，必照 SOP 規格值（如 0.8 N·m）。', audio: 'w02_v02_word', x: 20.5, y: 27 },
      { key: 'allen', label: '內六角扳手', en: 'Allen key', syl: 'A-len kee', zh: '內六角扳手（六角板手）', tip: '外商最常直接講 Allen key 或 hex key。', audio: 'w02_v01_word', x: 50, y: 27 },
      { key: 'dvm', label: '三用電表', en: 'digital multimeter', syl: 'DI-ji-tul mul-TI-mi-ter', zh: '數位三用電表（DVM）', tip: '量 24V 電源匯流排前先查檔位，量導通前必先斷電確認 0V。', audio: 'w02_v04_word', x: 76, y: 28 },
      { key: 'loto', label: '斷電上鎖', en: 'lockout tagout', syl: 'LOK-owt TAG-owt', zh: '斷電上鎖掛牌（LOTO）', tip: '外商第一安全鐵律！修電路板或開主蓋前必掛個人鎖與牌。', audio: 'w02_v07_word', x: 21, y: 74 },
      { key: 'esd', label: '防靜電手環', en: 'ESD wrist strap', syl: 'E-S-D rist strap', zh: '防靜電手環（接地）', tip: '拿控制電路板前必戴並確認已接地，且只握板卡邊緣。', audio: 'pic_esd_strap', x: 49, y: 74 },
      { key: 'wrench', label: '開口扳手', en: 'wrench', syl: 'RENCH', zh: '扳手（w 不發音！）', tip: '字首 w 不發音，直接唸 RENCH，鎖氣動接頭常常用到。', audio: 'w02_v03_word', x: 78, y: 74 },
    ],
  },
  machine: {
    title: '光學檢測機台內部零件',
    subtitle: '點機台零件聽英文發音與說明',
    image: './images/pic_machine.webp',
    defaultKey: 'wafer',
    spots: [
      { key: 'lens', label: '光學鏡頭', en: 'lens', syl: 'LENZ', zh: '光學鏡頭', tip: '影像模糊或對焦跑掉，先檢查鏡頭潔淨度、對焦與校正狀態。', audio: 'ex_om_01_w', x: 37, y: 39 },
      { key: 'prism', label: '3D 稜鏡', en: 'optical prism', syl: 'OP-ti-kul PRI-zum', zh: '光學稜鏡', tip: '3D 量測精密光路核心元件，負責分光與角度導引。', audio: 'pic_optical_prism', x: 50, y: 28 },
      { key: 'light', label: '環形光源', en: 'illumination', syl: 'i-loo-mi-NAY-shun', zh: '光學照明系統', tip: '調整亮度與曝光時間，讓晶圓表面缺陷邊緣對比清晰。', audio: 'w05_v05_word', x: 62, y: 36 },
      { key: 'wafer', label: '晶圓與吸盤', en: 'wafer', syl: 'WAY-fer', zh: '晶圓（置於真空吸盤）', tip: '晶圓由真空吸盤（chuck）吸穩，確保高速掃描不滑動。', audio: 'ex_fab_01_w', x: 50, y: 51 },
      { key: 'valve', label: '氣動電磁閥', en: 'solenoid valve', syl: 'SO-le-noid valv', zh: '氣動電磁閥', tip: 'PLC 訊號正常但機構沒動時，先確認主氣壓與電磁閥響應。', audio: 'w06_v02_word', x: 35, y: 63 },
      { key: 'plc', label: 'PLC 控制板', en: 'circuit board', syl: 'SER-kit bord', zh: 'PLC 與控制電路板', tip: '電控大腦：換板前必做 LOTO＋ESD，並核對備品料號與韌體。', audio: 'w08_v01_word', x: 60, y: 67 },
    ],
  },
  office: {
    title: '辦公室與開會桌面物品',
    subtitle: '點桌面物品聽英文發音與用法',
    image: './images/pic_office.webp',
    defaultKey: 'mute',
    spots: [
      { key: 'mute', label: '開關麥克風', en: 'unmute', syl: 'un-MYOOT', zh: '解除靜音（開麥克風）', tip: 'Teams 視訊必說：Sorry, I was on mute. Can you hear me now?', audio: 'ex_mtg_unmute_w', x: 19, y: 30 },
      { key: 'screen', label: '分享螢幕', en: 'screen share', syl: 'SKREEN shair', zh: '分享螢幕畫面', tip: '跨國看 Log 必說：Let me share my screen so we can review the log.', audio: 'ex_mtg_03_w', x: 50, y: 29 },
      { key: 'attach', label: '郵件附檔', en: 'attachment', syl: 'a-TACH-ment', zh: '電子郵件附檔', tip: '寄驗收報告開場：Please find attached the acceptance report.', audio: 'ex_off_04_w', x: 80, y: 30 },
      { key: 'agenda', label: '會議議程', en: 'agenda', syl: 'a-JEN-da', zh: '會議議程清單', tip: '開會前先看 agenda，預先抓重點就不怕聽力跟不上。', audio: 'ex_off_01_w', x: 20, y: 74 },
      { key: 'badge', label: '廠區識別證', en: 'access badge', syl: 'AK-ses baj', zh: '門禁識別證', tip: '進晶圓廠與外商辦公室必帶，遺失或過期須立即通報櫃台。', audio: 'pic_access_badge', x: 50, y: 74 },
      { key: 'receipt', label: '差旅收據', en: 'receipt', syl: 're-SEET', zh: '報帳收據（p 不發音！）', tip: '退房報帳必說：Could I get an itemized receipt for my company?', audio: 'w09_v10_word', x: 80, y: 74 },
    ],
  },
};

export function InteractivePictureLab({
  sceneKey,
  activeSpotKey,
  onSelectSpot,
}: {
  sceneKey: 'tools' | 'machine' | 'office';
  activeSpotKey: string;
  onSelectSpot: (key: string) => void;
}) {
  const scene = PICTURE_SCENES[sceneKey];
  const current = scene.spots.find((s) => s.key === activeSpotKey) || scene.spots[0];

  const handlePick = (spot: HotspotItem) => {
    onSelectSpot(spot.key);
    audioEngine.play(spot.audio, spot.en, false);
  };

  return (
    <div className="flex flex-col gap-3.5">
      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-tint)]/65 px-3.5 py-2.5">
          <div className="min-w-0">
            <div className="truncate text-[14px] font-semibold text-[var(--ink)]">{scene.title}</div>
            <div className="truncate text-[12px] text-[var(--ink-2)]">{scene.subtitle}</div>
          </div>
        </div>

        <div className="relative aspect-video w-full overflow-hidden bg-[var(--surface-tint)] select-none">
          <img
            src={scene.image}
            alt={scene.title}
            className="studio-img size-full object-cover"
            draggable={false}
          />

          {/* Interactive Hotspot Pins (44x44 hitbox wrapping 22px visible circle) */}
          {scene.spots.map((spot, idx) => {
            const isActive = spot.key === current.key;
            return (
              <button
                key={spot.key}
                type="button"
                data-pic-spot={spot.key}
                aria-label={`${spot.label} (${spot.en})`}
                aria-pressed={isActive}
                onClick={() => handlePick(spot)}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                className="group absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full cursor-pointer transition-transform duration-100 ease-out active:scale-[0.92] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span className="relative flex size-[22px] items-center justify-center">
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="pin-ring absolute inset-0 rounded-full bg-[var(--accent)]"
                    />
                  )}
                  <span
                    className={cn(
                      'relative flex size-[22px] items-center justify-center rounded-full border-[1.5px] font-mono text-[11px] font-semibold tabular-nums shadow-md transition-transform duration-150 motion-reduce:transition-none',
                      isActive
                        ? 'scale-110 motion-reduce:scale-100 border-[var(--accent-ink)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[#EDF3F8]/90 bg-[#0F1C1E]/85 text-[#EDF3F8]'
                    )}
                  >
                    {idx + 1}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick Pill Dock underneath so thumbs can tap any of the 6 objects effortlessly */}
        <div className="grid grid-cols-3 gap-1.5 border-t border-[var(--border)] bg-[var(--surface)] p-2.5">
          {scene.spots.map((spot, idx) => {
            const isActive = spot.key === current.key;
            return (
              <button
                key={spot.key}
                type="button"
                onClick={() => handlePick(spot)}
                className={cn(
                  'flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-[12.5px] font-semibold whitespace-nowrap cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                  isActive
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-2)]'
                )}
              >
                <span className="font-mono text-[11px] tabular-nums">{idx + 1}</span>
                <span className="truncate">{spot.label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Selected item spotlight card (non-blocking enter fade) */}
      <motion.div
        key={`${sceneKey}-${current.key}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.14 }}
      >
        <Card className="border-[var(--accent-border)]">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[22px] font-semibold leading-tight text-[var(--ink)]">{current.en}</div>
              <div className="mt-1.5 inline-block rounded-md bg-[var(--surface-tint)] px-2.5 py-1 font-mono text-[13px] font-semibold text-[var(--accent)]">
                {current.syl}
              </div>
            </div>
            <AudioBar
              audioId={current.audio}
              fallbackText={current.en}
              showLoop={false}
              compact
              label="聽發音"
            />
          </div>
          <div className="mt-2.5 text-[16px] font-semibold text-[var(--ink)]">{current.zh}</div>
          <div className="mt-2 rounded-xl bg-[var(--surface-tint)] px-3.5 py-2.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
            {current.tip}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

/* ============================================================
   Interactive 4-Stage Semiconductor Fab Line Studio Illustration
   ============================================================ */
const FAB_STATIONS = [
  { id: 'dom-litho-process', label: '1. 微影製程', x: 24, y: 55 },
  { id: 'dom-inspection', label: '2. 光學檢測', x: 44, y: 48 },
  { id: 'dom-metrology', label: '3. 3D 量測', x: 61, y: 44 },
  { id: 'dom-analytics', label: '4. 良率控制', x: 79, y: 35 },
];

export function FabLineStudioVisual({
  activeId,
  onPick,
}: {
  activeId: string;
  onPick: (id: string) => void;
}) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-tint)]/65 px-3.5 py-2.5">
        <span className="text-[13.5px] font-semibold text-[var(--ink)]">晶圓廠 4 個主要站點</span>
      </div>
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--surface-tint)] select-none">
        <img
          src="./images/pic_fab.webp"
          alt="半導體晶圓廠 4 站設備產線 3D 立體圖"
          className="studio-img size-full object-cover"
          draggable={false}
        />
        {FAB_STATIONS.map((st, idx) => {
          const active = st.id === activeId;
          return (
            <button
              key={st.id}
              type="button"
              aria-label={st.label}
              aria-pressed={active}
              onClick={() => onPick(st.id)}
              style={{ left: `${st.x}%`, top: `${st.y}%` }}
              className="absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full cursor-pointer transition-transform duration-100 ease-out active:scale-[0.92] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span className="relative flex size-[22px] items-center justify-center">
                {active && <span aria-hidden="true" className="pin-ring absolute inset-0 rounded-full bg-[var(--accent)]" />}
                <span
                  className={cn(
                    'relative flex size-[22px] items-center justify-center rounded-full border-[1.5px] font-mono text-[11px] font-semibold tabular-nums shadow-md transition-transform duration-150 motion-reduce:transition-none',
                    active
                      ? 'scale-110 motion-reduce:scale-100 border-[var(--accent-ink)] bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[#EDF3F8]/90 bg-[#0F1C1E]/85 text-[#EDF3F8]'
                  )}
                >
                  {idx + 1}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-1.5 border-t border-[var(--border)] p-2.5 sm:grid-cols-4">
        {FAB_STATIONS.map((st) => {
          const active = st.id === activeId;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => onPick(st.id)}
              className={cn(
                'min-h-[44px] rounded-lg border px-2 text-[12.5px] font-semibold whitespace-nowrap cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-2)]'
              )}
            >
              {st.label}
            </button>
          );
        })}
      </div>
    </Card>
  );
}

/* ============================================================
   Interactive Phonics Stress Wave & Word-Root Lego
   ============================================================ */
export function InteractiveStressWave() {
  const beats = [
    { txt: 'me', stress: false, note: '輕拍' },
    { txt: 'TRO', stress: true, note: '重音拉長' },
    { txt: 'lo', stress: false, note: '輕拍' },
    { txt: 'gy', stress: false, note: '輕拍' },
  ];
  const [activeBeat, setActiveBeat] = useState(1);

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--ink)]">
          <Volume2 className="size-4 text-[var(--accent)]" />
          <span>metrology（點拍試聽）</span>
        </span>
        <Badge variant="accent">4 音節</Badge>
      </div>
      <div className="grid grid-cols-4 items-end gap-2 pt-2">
        {beats.map((b, i) => (
          <motion.button
            key={b.txt}
            type="button"
            whileTap={{ scale: 0.94 }}
            animate={{
              y: activeBeat === i ? (b.stress ? -6 : -3) : 0,
              scale: activeBeat === i ? 1.04 : 1,
            }}
            transition={{ type: 'spring', stiffness: 460, damping: 22 }}
            onClick={() => {
              setActiveBeat(i);
              audioEngine.play('w01_v04_word', 'metrology', false);
            }}
            className={cn(
              'flex flex-col items-center justify-center rounded-xl border px-1 cursor-pointer transition-colors duration-100',
              b.stress
                ? 'min-h-[68px] border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'min-h-[48px] border-[var(--border)] bg-[var(--surface-tint)] text-[var(--ink-2)]'
            )}
          >
            <span className={cn('font-mono font-semibold', b.stress ? 'text-[17px]' : 'text-[14px]')}>{b.txt}</span>
            <span className={cn('text-[11px] font-medium', b.stress ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-2)]')}>
              {b.note}
            </span>
          </motion.button>
        ))}
      </div>
      <p className="m-0 text-[13px] leading-relaxed text-[var(--ink-2)]">
        英文靠「大寫重音拍」分辨詞意，重音唸響拉長，其他音節輕快帶過就自然像母語人士。
      </p>
    </Card>
  );
}

export function WordRootLegoVisual() {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--ink)]">
          <Layers className="size-4 text-[var(--accent)]" />
          拆字範例
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-[var(--warm-soft)] p-2.5 text-center">
          <div className="font-mono text-[15px] font-semibold text-[var(--warm)]">re-</div>
          <div className="mt-0.5 text-[11.5px] text-[var(--ink-2)]">字首：再一次</div>
        </div>
        <div className="rounded-xl bg-[var(--accent-soft)] p-2.5 text-center">
          <div className="font-mono text-[15px] font-semibold text-[var(--accent)]">peat</div>
          <div className="mt-0.5 text-[11.5px] text-[var(--ink-2)]">主幹：重複</div>
        </div>
        <div className="rounded-xl bg-[var(--ok-soft)] p-2.5 text-center">
          <div className="font-mono text-[15px] font-semibold text-[var(--ok)]">-ability</div>
          <div className="mt-0.5 text-[11.5px] text-[var(--ink-2)]">字尾：能力</div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-2 rounded-xl bg-[var(--surface-tint)] px-3 py-2 text-center text-[13px] font-semibold text-[var(--ink)]">
        <span className="font-mono text-[var(--accent)]">repeatability</span>
        <span>＝ 重複性（3 塊積木直接看懂）</span>
      </div>
    </Card>
  );
}

/* ============================================================
   8 Visual Grammar Blueprints (Static Clean Cards, Zero Stagger)
   ============================================================ */
export function GrammarBlueprint({ diagram }: { diagram: string }) {
  const configs: Record<
    string,
    {
      icon: React.ReactNode;
      caption: string;
      nodes: { tag: string; text: string; tone: 'accent' | 'warm' | 'ok' | 'danger' }[];
    }
  > = {
    gram_svo: {
      icon: <TextQuote className="size-4 text-[var(--accent)]" />,
      caption: '永遠把「動詞」放中間，三格湊齊就是標準短句',
      nodes: [
        { tag: '1. 誰 (S)', text: 'I / We', tone: 'accent' },
        { tag: '2. 動作 (V)', text: 'check', tone: 'warm' },
        { tag: '3. 對象 (O)', text: 'the sensor.', tone: 'ok' },
      ],
    },
    gram_tense: {
      icon: <Clock className="size-4 text-[var(--accent)]" />,
      caption: '職場三時態：平常原形 · 修完加 -ed · 待會加 will',
      nodes: [
        { tag: '過去實績', text: 'replaced (-ed)', tone: 'ok' },
        { tag: '現在日常', text: 'support', tone: 'accent' },
        { tag: '未來承諾', text: 'will send', tone: 'warm' },
      ],
    },
    gram_seq: {
      icon: <ArrowRight className="size-4 text-[var(--accent)]" />,
      caption: '4 個路標詞串起短句，聽起來立刻條理分明',
      nodes: [
        { tag: 'Step 1', text: 'First,', tone: 'accent' },
        { tag: 'Step 2', text: 'Then,', tone: 'warm' },
        { tag: 'Step 3', text: 'Finally,', tone: 'ok' },
      ],
    },
    gram_if: {
      icon: <GitBranch className="size-4 text-[var(--warm)]" />,
      caption: 'ASD-STE100 鐵則：If 條件在前 ＋ 逗號 ＋ 處置動作（絕不加 so）',
      nodes: [
        { tag: '如果發生…', text: 'If alarm repeats,', tone: 'warm' },
        { tag: '處置指令', text: 'check the log.', tone: 'accent' },
      ],
    },
    gram_polite: {
      icon: <MessageSquareHeart className="size-4 text-[var(--ok)]" />,
      caption: '外商萬用護身符：對客戶主管一律說 Could you please...',
      nodes: [
        { tag: '熟同事', text: 'Can you...', tone: 'accent' },
        { tag: '客戶主管（最穩）', text: 'Could you please...', tone: 'ok' },
        { tag: '超客氣', text: 'Would you mind...', tone: 'warm' },
      ],
    },
    gram_cmd: {
      icon: <ShieldAlert className="size-4 text-[var(--danger)]" />,
      caption: 'SOP 指令沒有主詞：原形動詞＝必做，Do not / Never＝紅線禁止',
      nodes: [
        { tag: '必做動作', text: 'Confirm power-off.', tone: 'ok' },
        { tag: '紅線禁止', text: 'Never bypass LOTO.', tone: 'danger' },
      ],
    },
    gram_passive: {
      icon: <Wrench className="size-4 text-[var(--accent)]" />,
      caption: '看到 is / must be + -ed ＝ 零件「處於已完成／必須被完成」狀態',
      nodes: [
        { tag: '零件對象', text: 'Calibration', tone: 'accent' },
        { tag: '狀態詞', text: 'must be', tone: 'warm' },
        { tag: '完成態', text: 'verified.', tone: 'ok' },
      ],
    },
    gram_range: {
      icon: <Gauge className="size-4 text-[var(--accent)]" />,
      caption: '熟記這 4 組介系詞，公差、良率與改善幅度講得精準無誤',
      nodes: [
        { tag: '公差以內', text: 'within 0.01 mm', tone: 'ok' },
        { tag: '低於上限', text: 'below 0.5%', tone: 'accent' },
        { tag: '改善區間', text: 'from 95% to 99.7%', tone: 'warm' },
      ],
    },
  };

  const cfg = configs[diagram] || configs.gram_svo;
  const toneCls = {
    accent: 'bg-[var(--accent-soft)] text-[var(--accent)]',
    warm: 'bg-[var(--warm-soft)] text-[var(--warm)]',
    ok: 'bg-[var(--ok-soft)] text-[var(--ok)]',
    danger: 'bg-[var(--danger-soft)] text-[var(--danger)]',
  };

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[var(--ink-2)]">
        {cfg.icon}
        <span>句型順序</span>
      </div>
      <div className={cn('grid gap-2', cfg.nodes.length === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
        {cfg.nodes.map((node) => (
          <div
            key={node.tag}
            className={cn('flex flex-col items-center justify-center rounded-xl px-2 py-3 text-center', toneCls[node.tone])}
          >
            <span className="text-[11px] font-semibold">{node.tag}</span>
            <span className="mt-1 font-mono text-[13px] font-semibold leading-snug text-[var(--ink)]">{node.text}</span>
          </div>
        ))}
      </div>
      <p className="m-0 flex items-center gap-1.5 text-[12.5px] text-[var(--ink-2)]">
        <CheckCircle2 className="size-3.5 shrink-0 text-[var(--ok)]" />
        <span>{cfg.caption}</span>
      </p>
    </Card>
  );
}

export function SopFourBoxBadge({ kind }: { kind: 'info' | 'warn' | 'spec' | 'danger' }) {
  if (kind === 'danger') return <AlertTriangle className="size-4 text-[var(--danger)]" />;
  if (kind === 'warn') return <ShieldAlert className="size-4 text-[var(--warm)]" />;
  if (kind === 'spec') return <Wrench className="size-4 text-[var(--accent)]" />;
  return <CheckCircle2 className="size-4 text-[var(--ok)]" />;
}
