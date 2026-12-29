'use client';

import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion, useVisibilityPause } from '@/hooks/use-safe-motion';
import type { MouthDiagramType } from '@/lib/types';

interface PostureSpec {
  badgeZh: string;
  tonguePath: string;
  upperLipY: number;
  lowerLipY: number;
  lipProtrude: number;
  jawDrop: number;
  airPath: string;
  airArrowTip: string;
  nasalAir?: boolean;
}

const POSTURE_MAP: Record<MouthDiagramType, PostureSpec> = {
  open_vowel: {
    badgeZh: '下巴打開・舌面平放',
    tonguePath: 'M 86 124 Q 140 112 192 118 Q 200 123 190 130 L 90 134 Z',
    upperLipY: 74,
    lowerLipY: 112,
    lipProtrude: 0,
    jawDrop: 10,
    airPath: 'M 105 92 Q 162 88 232 94',
    airArrowTip: 'M 225 89 L 234 94 L 225 99',
  },
  stop_burst: {
    badgeZh: '先蓄氣擋住・再瞬間彈開',
    tonguePath: 'M 86 122 Q 138 78 186 72 Q 196 76 186 96 L 90 130 Z',
    upperLipY: 81,
    lowerLipY: 93,
    lipProtrude: 2,
    jawDrop: 0,
    airPath: 'M 130 85 Q 185 84 236 86',
    airArrowTip: 'M 229 81 L 238 86 L 229 91',
  },
  lip_bite_v: {
    badgeZh: '上門牙輕碰下嘴唇內側',
    tonguePath: 'M 86 122 Q 138 102 186 106 Q 194 112 186 120 L 90 130 Z',
    upperLipY: 74,
    lowerLipY: 87,
    lipProtrude: -2,
    jawDrop: 1,
    airPath: 'M 122 86 Q 180 86 234 90',
    airArrowTip: 'M 227 85 L 236 90 L 226 95',
  },
  round_lips_w: {
    badgeZh: '雙唇往前嘟成小圓・不碰牙',
    tonguePath: 'M 86 120 Q 124 84 164 100 Q 184 110 178 122 L 90 130 Z',
    upperLipY: 78,
    lowerLipY: 96,
    lipProtrude: 11,
    jawDrop: 2,
    airPath: 'M 118 88 Q 178 86 244 87',
    airArrowTip: 'M 237 82 L 246 87 L 237 92',
  },
  tongue_teeth_th: {
    badgeZh: '舌尖輕伸上下門牙之間',
    tonguePath: 'M 86 122 Q 142 94 192 85 Q 214 84 226 88 Q 214 95 190 98 L 90 128 Z',
    upperLipY: 75,
    lowerLipY: 100,
    lipProtrude: 1,
    jawDrop: 4,
    airPath: 'M 126 82 Q 184 80 242 84',
    airArrowTip: 'M 235 79 L 244 84 L 234 89',
  },
  airflow_sh: {
    badgeZh: '舌面抬高・氣流從窄縫吹出',
    tonguePath: 'M 86 122 Q 136 74 184 78 Q 196 82 188 92 L 90 128 Z',
    upperLipY: 76,
    lowerLipY: 98,
    lipProtrude: 6,
    jawDrop: 3,
    airPath: 'M 114 76 Q 178 74 238 86',
    airArrowTip: 'M 231 80 L 240 86 L 230 90',
  },
  tongue_up_l: {
    badgeZh: '舌尖穩頂上齒齦・氣流走兩側',
    tonguePath: 'M 86 124 Q 138 102 178 84 Q 192 70 198 70 Q 202 75 188 96 L 90 128 Z',
    upperLipY: 75,
    lowerLipY: 102,
    lipProtrude: 0,
    jawDrop: 5,
    airPath: 'M 118 96 Q 176 92 232 92',
    airArrowTip: 'M 225 87 L 234 92 L 225 97',
  },
  tongue_curl_r: {
    badgeZh: '舌尖微捲懸空・不碰上顎',
    tonguePath: 'M 86 122 Q 124 96 156 80 Q 170 70 160 68 Q 148 80 144 106 L 90 128 Z',
    upperLipY: 77,
    lowerLipY: 99,
    lipProtrude: 5,
    jawDrop: 3,
    airPath: 'M 114 90 Q 174 84 238 87',
    airArrowTip: 'M 231 82 L 240 87 L 231 92',
  },
};

export function MouthAirflowSvg({
  type,
  voiced,
  grapheme,
  className,
}: {
  type: MouthDiagramType;
  voiced: boolean;
  grapheme: string;
  className?: string;
}) {
  const { reduced } = useSafeMotion();
  const paused = useVisibilityPause();
  const spec = POSTURE_MAP[type] ?? POSTURE_MAP.open_vowel;

  const lipX = 208 + spec.lipProtrude;
  const lowerTeethY = 92 + spec.jawDrop;
  const chinY = 128 + spec.jawDrop;

  const lowerTeethPath = `M 192 ${lowerTeethY} L 203 ${lowerTeethY} L 202 ${lowerTeethY + 12} L 192 ${lowerTeethY + 12} Z`;
  const upperLipPath = `M 202 68 Q ${lipX + 6} ${spec.upperLipY - 3} ${lipX} ${spec.upperLipY + 5} Q 204 ${spec.upperLipY + 7} 199 73 Z`;
  const lowerLipPath = `M 199 ${spec.lowerLipY - 2} Q ${lipX + 5} ${spec.lowerLipY - 4} ${lipX} ${spec.lowerLipY + 6} Q 202 ${spec.lowerLipY + 10} 196 ${spec.lowerLipY + 5} Z`;

  return (
    <div
      className={cn(
        'flex flex-col items-center gap-2.5 rounded-[14px] bg-[var(--surface-tint)] p-3',
        className
      )}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[14px] font-bold text-[var(--accent)] leading-tight">
          {grapheme}
        </span>
        <span className="text-xs font-semibold text-[var(--ink-2)] leading-snug">
          {spec.badgeZh}
        </span>
      </div>

      <svg
        viewBox="0 0 320 180"
        className="w-full max-w-[320px] h-auto select-none"
        role="img"
        aria-label={`${grapheme} 口腔氣流與聲帶發音剖面圖：${spec.badgeZh}`}
      >
        <defs>
          <linearGradient id="fv-cavity-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--surface)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--surface-tint)" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Background subtle cleanroom frame */}
        <rect
          x="6"
          y="6"
          width="308"
          height="168"
          rx="14"
          fill="var(--surface)"
          stroke="var(--border)"
          strokeWidth="1.2"
        />

        {/* Nasal cavity */}
        <path
          d="M 96 42 Q 145 20 202 44 Q 178 52 104 52 Z"
          fill="var(--surface-tint)"
          stroke="var(--border)"
          strokeWidth="1.2"
        />

        {/* Head & facial cross-section profile */}
        <path
          d={`M 72 18 L 178 18 Q 204 20 218 48 L 228 58 Q 229 63 215 67 L ${lipX} ${spec.upperLipY} Q 200 ${spec.upperLipY + 3} 196 72 L 194 64 Q 145 50 96 64 Q 78 72 78 110 L 78 164`}
          fill="url(#fv-cavity-grad)"
          stroke="var(--ink-2)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Hard & soft palate arch */}
        <path
          d="M 98 68 Q 146 52 194 68"
          fill="none"
          stroke="var(--ink-3)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Upper front teeth */}
        <path
          d="M 193 68 L 204 69 L 203 82 Q 198 84 193 81 Z"
          fill="var(--surface)"
          stroke="var(--ink)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Lower jaw & chin */}
        <path
          d={`M 92 164 L 92 138 Q 142 138 196 ${chinY - 4} Q 212 ${chinY} 212 ${chinY - 12} L ${lipX} ${spec.lowerLipY}`}
          fill="none"
          stroke="var(--ink-2)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Lower front teeth */}
        <motion.path
          d={lowerTeethPath}
          initial={{ d: lowerTeethPath }}
          animate={{ d: lowerTeethPath }}
          transition={reduced ? { duration: motionTokens.duration.instant } : springs.snappy}
          fill="var(--surface)"
          stroke="var(--ink)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Animated Upper & Lower Lips */}
        <motion.path
          d={upperLipPath}
          initial={{ d: upperLipPath }}
          animate={{ d: upperLipPath }}
          transition={reduced ? { duration: motionTokens.duration.instant } : springs.snappy}
          fill="var(--warm-soft)"
          stroke="var(--warm)"
          strokeWidth="1.6"
        />
        <motion.path
          d={lowerLipPath}
          initial={{ d: lowerLipPath }}
          animate={{ d: lowerLipPath }}
          transition={reduced ? { duration: motionTokens.duration.instant } : springs.snappy}
          fill="var(--warm-soft)"
          stroke="var(--warm)"
          strokeWidth="1.6"
        />

        {/* Animated Tongue Posture */}
        <motion.path
          d={spec.tonguePath}
          initial={{ d: spec.tonguePath }}
          animate={{ d: spec.tonguePath }}
          transition={reduced ? { duration: motionTokens.duration.instant } : springs.gentle}
          fill="var(--clover-heart-soft)"
          stroke="var(--clover-heart-ink)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Animated Airflow Stream */}
        <motion.path
          d={spec.airPath}
          fill="none"
          stroke={voiced ? 'var(--accent)' : 'var(--ink-2)'}
          strokeWidth="2.4"
          strokeDasharray="6 5"
          strokeLinecap="round"
          animate={
            paused
              ? { strokeDashoffset: 0 }
              : { strokeDashoffset: [0, -22] }
          }
          transition={
            paused
              ? { duration: 0 }
              : {
                  duration: motionTokens.duration.crawl,
                  repeat: Infinity,
                  ease: motionTokens.easing.linear,
                }
          }
        />
        <path
          d={spec.airArrowTip}
          fill="none"
          stroke={voiced ? 'var(--accent)' : 'var(--ink-2)'}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Throat / Vocal Cord Indicator (Bottom-Left) */}
        <g transform="translate(52, 138)">
          {voiced ? (
            <>
              {!paused && (
                <motion.circle
                  cx="0"
                  cy="0"
                  r="14"
                  fill="none"
                  stroke="var(--warm)"
                  strokeWidth="2"
                  animate={{ scale: [0.85, 1.45], opacity: [0.75, 0] }}
                  transition={{
                    duration: 1.25,
                    repeat: Infinity,
                    ease: motionTokens.easing.smooth,
                  }}
                />
              )}
              <circle
                cx="0"
                cy="0"
                r="11"
                fill="var(--warm-soft)"
                stroke="var(--warm)"
                strokeWidth="2"
              />
              <path
                d="M -5 0 Q -2 -5 0 0 Q 2 5 5 0"
                fill="none"
                stroke="var(--warm)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <circle
                cx="0"
                cy="0"
                r="11"
                fill="var(--surface-tint)"
                stroke="var(--border)"
                strokeWidth="1.8"
                strokeDasharray="3 3"
              />
              <line
                x1="-5"
                y1="0"
                x2="5"
                y2="0"
                stroke="var(--ink-3)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}
        </g>

        {/* Subtle label inside right edge */}
        <text
          x="266"
          y="78"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill={voiced ? 'var(--accent)' : 'var(--ink-2)'}
        >
          氣流
        </text>
      </svg>

      {/* Throat voicing badge */}
      <div
        className={cn(
          'inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold leading-snug',
          voiced
            ? 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm)]'
            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
        )}
      >
        <span
          className={cn(
            'size-2 rounded-full shrink-0',
            voiced ? 'bg-[var(--warm)]' : 'bg-[var(--ink-3)]'
          )}
          aria-hidden="true"
        />
        <span>
          {voiced ? '有聲震動（摸喉嚨會震）' : '無聲吐氣（只有氣流）'}
        </span>
      </div>
    </div>
  );
}
