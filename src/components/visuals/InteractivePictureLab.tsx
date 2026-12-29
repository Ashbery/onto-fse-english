'use client';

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
  Wrench,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioEngine } from '@/lib/audio';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion, useVisibilityPause } from '@/hooks/use-safe-motion';
import { VolumeIcon } from '@/components/icons/AnimatedIcons';
import { SyllableScoopWord, parseSyllablesToScoops } from '@/components/phonics/SyllableScoopWord';
import { AudioBar, Badge, Card } from '@/components/ui/primitives';

export type PictureSceneKey = 'tools' | 'machine' | 'cleanroom' | 'optics' | 'office';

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
  PictureSceneKey,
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
      { key: 'torque', label: '扭力起子', en: 'torque screwdriver', syl: 'torque  SCREW · driv · er', zh: '扭力起子', tip: '鎖精密蓋板絕不憑手感，必照 SOP 規格值（如 0.8 N·m）。', audio: 'w02_v02_word', x: 20.5, y: 27 },
      { key: 'allen', label: '內六角扳手', en: 'Allen key', syl: 'AL · len  key', zh: '內六角扳手（六角板手）', tip: '外商最常直接講 Allen key 或 hex key。', audio: 'w02_v01_word', x: 50, y: 27 },
      { key: 'dvm', label: '三用電表', en: 'digital multimeter', syl: 'DI · gi · tal  mul · TI · me · ter', zh: '數位三用電表（DVM）', tip: '量 24V 電源匯流排前先查檔位，量導通前必先斷電確認 0V。', audio: 'w02_v04_word', x: 76, y: 28 },
      { key: 'loto', label: '斷電上鎖', en: 'lockout tagout', syl: 'LOCK · out  TAG · out', zh: '斷電上鎖掛牌（LOTO）', tip: '外商第一安全鐵律！修電路板或開主蓋前必掛個人鎖與牌。', audio: 'w02_v07_word', x: 21, y: 74 },
      { key: 'esd', label: '防靜電手環', en: 'ESD wrist strap', syl: 'E · S · D  wrist  strap', zh: '防靜電手環（接地）', tip: '拿控制電路板前必戴並確認已接地，且只握板卡邊緣。', audio: 'pic_esd_strap', x: 49, y: 74 },
      { key: 'wrench', label: '開口扳手', en: 'wrench', syl: 'WRENCH', zh: '扳手（字首 w 不發音）', tip: '字首 wr 組合中 w 不發音，直接讀出 wrench，鎖氣動接頭常常用到。', audio: 'w02_v03_word', x: 78, y: 74 },
    ],
  },
  machine: {
    title: '光學檢測機台內部零件',
    subtitle: '點機台零件聽英文發音與說明',
    image: './images/pic_machine.webp',
    defaultKey: 'wafer',
    spots: [
      { key: 'lens', label: '光學鏡頭', en: 'lens', syl: 'LENS', zh: '光學鏡頭', tip: '影像模糊或對焦跑掉，先檢查鏡頭潔淨度、對焦與校正狀態。', audio: 'ex_om_01_w', x: 37, y: 39 },
      { key: 'prism', label: '3D 稜鏡', en: 'optical prism', syl: 'OP · ti · cal  PRI · sm', zh: '光學稜鏡', tip: '3D 量測精密光路核心元件，負責分光與角度導引。', audio: 'pic_optical_prism', x: 50, y: 28 },
      { key: 'light', label: '環形光源', en: 'illumination', syl: 'il · lu · mi · NA · tion', zh: '光學照明系統', tip: '調整亮度與曝光時間，讓晶圓表面缺陷邊緣對比清晰。', audio: 'w05_v05_word', x: 62, y: 36 },
      { key: 'wafer', label: '晶圓與吸盤', en: 'wafer', syl: 'WA · fer', zh: '晶圓（置於真空吸盤）', tip: '晶圓由真空吸盤（chuck）吸穩，確保高速掃描不滑動。', audio: 'ex_fab_01_w', x: 50, y: 51 },
      { key: 'valve', label: '氣動電磁閥', en: 'solenoid valve', syl: 'SO · le · noid  valve', zh: '氣動電磁閥', tip: 'PLC 訊號正常但機構沒動時，先確認主氣壓與電磁閥響應。', audio: 'w06_v02_word', x: 35, y: 63 },
      { key: 'plc', label: 'PLC 控制板', en: 'circuit board', syl: 'CIR · cuit  board', zh: 'PLC 與控制電路板', tip: '電控大腦：換板前必做 LOTO＋ESD，並核對備品料號與韌體。', audio: 'w08_v01_word', x: 60, y: 67 },
    ],
  },
  cleanroom: {
    title: '無塵室穿衣與 PPE',
    subtitle: '進無塵室前必備全套潔淨與靜電防護裝備',
    image: './images/scene_cleanroom_gowning.webp',
    defaultKey: 'bunny_suit',
    spots: [
      { key: 'bunny_suit', label: '無塵連身衣', en: 'bunny suit', syl: 'BUN · ny  suit', zh: '無塵連身衣', tip: '無塵室全身防護服，穿脫時絕不可讓袖口或褲管碰觸地面。', audio: 'pic_bunny_suit', x: 17, y: 27 },
      { key: 'hood_mask', label: '無塵頭套', en: 'cleanroom hood', syl: 'CLEAN · room  hood', zh: '無塵頭套與口罩', tip: '須完整包覆頭髮與下巴，進氣閘前檢查頭套與口罩密合度。', audio: 'pic_hood_mask', x: 50, y: 27 },
      { key: 'safety_goggles', label: '防霧護目鏡', en: 'safety goggles', syl: 'SAFE · ty  GOG · gles', zh: '防霧護目鏡', tip: '操作化學品或進入黃光區與機台檢修區域務必全程配戴。', audio: 'pic_safety_goggles', x: 83, y: 27 },
      { key: 'nitrile_gloves', label: '丁腈手套', en: 'nitrile gloves', syl: 'NI · trile  gloves', zh: '丁腈無塵手套', tip: '嚴選低落塵丁腈材質，拉高覆蓋無塵衣袖口防止微粒外漏。', audio: 'pic_nitrile_gloves', x: 17, y: 73 },
      { key: 'esd_boots', label: '防靜電靴', en: 'ESD boots', syl: 'E · S · D  boots', zh: '防靜電無塵靴', tip: '進無塵室必通過腳底與手腕 ESD 接地測試站（strap checker）。', audio: 'pic_esd_boots', x: 50, y: 73 },
      { key: 'air_shower', label: '空氣浴塵室', en: 'air shower', syl: 'air  SHOW · er', zh: '空氣浴塵室', tip: '高壓潔淨氣流吹除衣物表面微塵，等指示燈轉綠才能開門。', audio: 'pic_air_shower', x: 83, y: 73 },
    ],
  },
  optics: {
    title: '光學量測核心模組',
    subtitle: '認識高階 AOI 與 3D 量測機台的關鍵光學元件',
    image: './images/scene_metrology_optics.webp',
    defaultKey: 'laser_source',
    spots: [
      { key: 'laser_source', label: '雷射光源', en: 'laser source', syl: 'LA · ser  source', zh: '雷射光源模組', tip: '提供穩定單色光與相位基準，光功率衰減會影響量測重複性。', audio: 'pic_laser_source', x: 18, y: 27 },
      { key: 'beam_splitter', label: '分光稜鏡', en: 'beam splitter', syl: 'beam  SPLIT · ter', zh: '分光稜鏡', tip: '將入射光按比例分成參考光束與量測光束，光路對準極為關鍵。', audio: 'pic_beam_splitter', x: 50, y: 27 },
      { key: 'ccd_camera', label: 'CCD 相機', en: 'CCD camera', syl: 'C · C · D  CAM · er · a', zh: 'CCD 工業檢測相機', tip: '擷取晶圓圖形干涉影像，排查連線與雜訊時需檢查影像訊號與曝光值。', audio: 'pic_ccd_camera', x: 82, y: 27 },
      { key: 'objective_lens', label: '顯微物鏡', en: 'objective lens', syl: 'ob · JEC · tive  lens', zh: '顯微物鏡組', tip: '決定解析度與放大倍率，切換倍率後務必確認工作距離與對焦。', audio: 'pic_objective_lens', x: 18, y: 73 },
      { key: 'wafer_chuck', label: '晶圓吸盤', en: 'wafer chuck', syl: 'WA · fer  chuck', zh: '真空晶圓吸盤', tip: '高精度平面載台搭配真空吸附，保持晶圓高速移動時零位移。', audio: 'pic_wafer_chuck', x: 50, y: 73 },
      { key: 'cal_wafer', label: '校正標準片', en: 'calibration wafer', syl: 'cal · i · BRA · tion  WA · fer', zh: '校正標準片', tip: '裝機與 PM 後必用標準片驗證精度（accuracy）與機台匹配度。', audio: 'pic_cal_wafer', x: 82, y: 73 },
    ],
  },
  office: {
    title: '辦公室與開會桌面物品',
    subtitle: '點桌面物品聽英文發音與用法',
    image: './images/pic_office.webp',
    defaultKey: 'mute',
    spots: [
      { key: 'mute', label: '開關麥克風', en: 'unmute', syl: 'un · MUTE', zh: '解除靜音（開麥克風）', tip: 'Teams 視訊必說：Sorry, I was on mute. Can you hear me now?', audio: 'ex_mtg_unmute_w', x: 19, y: 30 },
      { key: 'screen', label: '分享螢幕', en: 'screen share', syl: 'SCREEN  share', zh: '分享螢幕畫面', tip: '跨國看 Log 必說：Let me share my screen so we can review the log.', audio: 'ex_mtg_03_w', x: 50, y: 29 },
      { key: 'attach', label: '郵件附檔', en: 'attachment', syl: 'at · TACH · ment', zh: '電子郵件附檔', tip: '寄驗收報告開場：Please find attached the acceptance report.', audio: 'ex_off_04_w', x: 80, y: 30 },
      { key: 'agenda', label: '會議議程', en: 'agenda', syl: 'a · GEN · da', zh: '會議議程清單', tip: '開會前先看 agenda，預先抓重點就不怕聽力跟不上。', audio: 'ex_off_01_w', x: 20, y: 74 },
      { key: 'badge', label: '廠區識別證', en: 'access badge', syl: 'AC · cess  badge', zh: '門禁識別證', tip: '進晶圓廠與外商辦公室必帶，遺失或過期須立即通報櫃台。', audio: 'pic_access_badge', x: 50, y: 74 },
      { key: 'receipt', label: '差旅收據', en: 'receipt', syl: 're · CEIPT', zh: '報帳收據（p 不發音）', tip: '退房報帳必說：Could I get an itemized receipt for my company?', audio: 'w09_v10_word', x: 80, y: 74 },
    ],
  },
};

export function InteractivePictureLab({
  sceneKey,
  activeSpotKey,
  onSelectSpot,
}: {
  sceneKey: PictureSceneKey;
  activeSpotKey: string;
  onSelectSpot: (key: string) => void;
}) {
  const scene = PICTURE_SCENES[sceneKey];
  const current = scene.spots.find((s) => s.key === activeSpotKey) || scene.spots[0];
  const paused = useVisibilityPause();
  const { reduced } = useSafeMotion();

  const handlePick = (spot: HotspotItem) => {
    onSelectSpot(spot.key);
    audioEngine.play(spot.audio, spot.en, false);
  };

  return (
    <div className="flex flex-col gap-3.5">
      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-tint)]/65 px-4 py-3">
          <div className="min-w-0">
            <div className="truncate text-[14px] font-semibold text-[var(--ink)]">{scene.title}</div>
            <div className="truncate text-[12px] text-[var(--ink-2)]">{scene.subtitle}</div>
          </div>
          <Badge variant="accent" className="shrink-0 font-mono tabular-nums">
            {scene.spots.length} 點
          </Badge>
        </div>

        <div className="relative aspect-video w-full overflow-hidden bg-[var(--surface-tint)] select-none">
          <img
            src={scene.image}
            alt={scene.title}
            className="studio-img size-full object-cover"
            draggable={false}
          />

          {/* Interactive Hotspot Pins (44x44 hitbox wrapping 24px visible circle) */}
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
                  {isActive && !paused && (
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

      {/* Selected item spotlight card with SyllableScoopWord + AudioBar */}
      <motion.div
        key={`${sceneKey}-${current.key}`}
        initial={{ opacity: 0, y: reduced ? 0 : motionTokens.distance.xs }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: motionTokens.duration.fast, ease: motionTokens.easing.smooth }}
      >
        <Card className="flex flex-col gap-3 border-[var(--accent-border)]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="break-words text-[22px] font-semibold leading-tight text-[var(--ink)]">{current.en}</div>
              <div className="mt-1 text-[16px] font-semibold leading-snug text-[var(--ink-2)]">{current.zh}</div>
            </div>
            <AudioBar
              audioId={current.audio}
              voice="engineer_f_us"
              fallbackText={current.en}
              showLoop={false}
              compact
              label="聽發音"
            />
          </div>

          <SyllableScoopWord
            word={current.en}
            syllables={parseSyllablesToScoops(current.en, current.syl)}
            audioId={current.audio}
            compact
            hideWordTitle
          />

          <div className="rounded-xl bg-[var(--surface-tint)] px-3.5 py-2.5 text-[14px] leading-relaxed text-[var(--ink-2)]">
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
  const paused = useVisibilityPause();

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-tint)]/65 px-4 py-3">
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
                {active && !paused && <span aria-hidden="true" className="pin-ring absolute inset-0 rounded-full bg-[var(--accent)]" />}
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
  const { reduced } = useSafeMotion();

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--ink)]">
          <VolumeIcon size={16} active={false} className="text-[var(--accent)]" />
          <span>metrology（點拍試聽）</span>
        </span>
        <Badge variant="accent">4 音節</Badge>
      </div>
      <div className="grid grid-cols-4 items-end gap-2 pt-2">
        {beats.map((b, i) => (
          <motion.button
            key={b.txt}
            type="button"
            whileTap={reduced ? undefined : { scale: motionTokens.scale.press }}
            animate={
              reduced
                ? undefined
                : {
                    y: activeBeat === i ? (b.stress ? -6 : -3) : 0,
                    scale: activeBeat === i ? motionTokens.scale.pop : 1,
                  }
            }
            transition={springs.snappy}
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
        英文靠「大寫重音拍」分辨詞意，重音唸響拉長，其他音節輕快帶過就自然清晰。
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
   8 Visual Grammar Blueprints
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
