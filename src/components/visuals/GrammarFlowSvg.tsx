'use client';

import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { motionTokens } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/use-safe-motion';

interface FlowBlock {
  label: string;
  sub: string;
  bg: string;
  border: string;
  ink: string;
}

interface FlowConfig {
  captionZh: string;
  blocks: FlowBlock[];
}

const FLOW_MAP: Record<string, FlowConfig> = {
  gram_svo: {
    captionZh: '英文黃金語序：主詞放最前、動作放中間、對象放最後',
    blocks: [
      {
        label: '主詞 S',
        sub: 'I / We',
        bg: 'var(--clover-closed-soft)',
        border: 'var(--clover-closed-border)',
        ink: 'var(--clover-closed-ink)',
      },
      {
        label: '動詞 V',
        sub: 'check',
        bg: 'var(--accent-soft)',
        border: 'var(--accent-border)',
        ink: 'var(--accent)',
      },
      {
        label: '受詞 O',
        sub: 'the sensor',
        bg: 'var(--clover-open-soft)',
        border: 'var(--clover-open-border)',
        ink: 'var(--clover-open-ink)',
      },
    ],
  },
  gram_tense: {
    captionZh: '時間軸三態：修過加 -ed，平常原形，待會做加 will',
    blocks: [
      {
        label: '過去完成',
        sub: 'replaced -ed',
        bg: 'var(--clover-schwa-soft)',
        border: 'var(--clover-schwa-border)',
        ink: 'var(--clover-schwa-ink)',
      },
      {
        label: '現在日常',
        sub: 'support 原形',
        bg: 'var(--accent-soft)',
        border: 'var(--accent-border)',
        ink: 'var(--accent)',
      },
      {
        label: '未來承諾',
        sub: 'will send',
        bg: 'var(--clover-open-soft)',
        border: 'var(--clover-open-border)',
        ink: 'var(--clover-open-ink)',
      },
    ],
  },
  gram_seq: {
    captionZh: '報修步驟路標：用這 3 個字把短句串出專業條理',
    blocks: [
      {
        label: 'First,',
        sub: '首先斷電',
        bg: 'var(--clover-closed-soft)',
        border: 'var(--clover-closed-border)',
        ink: 'var(--clover-closed-ink)',
      },
      {
        label: 'Then,',
        sub: '接著更換',
        bg: 'var(--clover-vce-soft)',
        border: 'var(--clover-vce-border)',
        ink: 'var(--clover-vce-ink)',
      },
      {
        label: 'Finally,',
        sub: '最後驗證',
        bg: 'var(--clover-open-soft)',
        border: 'var(--clover-open-border)',
        ink: 'var(--clover-open-ink)',
      },
    ],
  },
  gram_if: {
    captionZh: 'STE100 排錯公式：先講「如果條件」，加逗號，再接動作',
    blocks: [
      {
        label: 'If 條件',
        sub: 'alarm repeats',
        bg: 'var(--warm-soft)',
        border: 'var(--warm-border)',
        ink: 'var(--warm)',
      },
      {
        label: '逗號隔開',
        sub: '不可寫 so',
        bg: 'var(--surface-tint)',
        border: 'var(--border)',
        ink: 'var(--ink-2)',
      },
      {
        label: '處置動作',
        sub: 'check log',
        bg: 'var(--accent-soft)',
        border: 'var(--accent-border)',
        ink: 'var(--accent)',
      },
    ],
  },
  gram_polite: {
    captionZh: '職場禮貌三階：對客戶與主管用 Could you please 最穩妥',
    blocks: [
      {
        label: 'Can you',
        sub: '熟同事',
        bg: 'var(--clover-closed-soft)',
        border: 'var(--clover-closed-border)',
        ink: 'var(--clover-closed-ink)',
      },
      {
        label: 'Could you',
        sub: '客戶・主管',
        bg: 'var(--accent-soft)',
        border: 'var(--accent-border)',
        ink: 'var(--accent)',
      },
      {
        label: 'Would you',
        sub: '最正式客氣',
        bg: 'var(--clover-vowel-soft)',
        border: 'var(--clover-vowel-border)',
        ink: 'var(--clover-vowel-ink)',
      },
    ],
  },
  gram_cmd: {
    captionZh: 'SOP 祈使與紅線：原形動詞起頭執行，Never / Do not 禁止',
    blocks: [
      {
        label: 'Do not / Never',
        sub: '安全紅線禁令',
        bg: 'var(--danger-soft)',
        border: 'var(--danger-border)',
        ink: 'var(--danger)',
      },
      {
        label: '動詞原形',
        sub: 'Confirm / Check',
        bg: 'var(--accent-soft)',
        border: 'var(--accent-border)',
        ink: 'var(--accent)',
      },
      {
        label: '目標設備',
        sub: 'power-off',
        bg: 'var(--clover-open-soft)',
        border: 'var(--clover-open-border)',
        ink: 'var(--clover-open-ink)',
      },
    ],
  },
  gram_passive: {
    captionZh: '工單狀態句型：主角物品 + is / must be + 完成狀態 (-ed)',
    blocks: [
      {
        label: '設備／零件',
        sub: 'The cover',
        bg: 'var(--clover-closed-soft)',
        border: 'var(--clover-closed-border)',
        ink: 'var(--clover-closed-ink)',
      },
      {
        label: '狀態動詞',
        sub: 'is / must be',
        bg: 'var(--clover-vce-soft)',
        border: 'var(--clover-vce-border)',
        ink: 'var(--clover-vce-ink)',
      },
      {
        label: '完成態 -ed',
        sub: 'seated / verified',
        bg: 'var(--clover-open-soft)',
        border: 'var(--clover-open-border)',
        ink: 'var(--clover-open-ink)',
      },
    ],
  },
  gram_range: {
    captionZh: '數據公差與良率改善：牢記 within（以內）與 from…to…',
    blocks: [
      {
        label: 'within',
        sub: '誤差 0.01 以內',
        bg: 'var(--accent-soft)',
        border: 'var(--accent-border)',
        ink: 'var(--accent)',
      },
      {
        label: 'below',
        sub: '誤判低於 0.5%',
        bg: 'var(--clover-open-soft)',
        border: 'var(--clover-open-border)',
        ink: 'var(--clover-open-ink)',
      },
      {
        label: 'from … to',
        sub: '95% → 99.7%',
        bg: 'var(--clover-vce-soft)',
        border: 'var(--clover-vce-border)',
        ink: 'var(--clover-vce-ink)',
      },
    ],
  },
};

export function GrammarFlowSvg({
  diagram,
  className,
}: {
  diagram: string;
  className?: string;
}) {
  const { reduced } = useSafeMotion();
  const cfg = FLOW_MAP[diagram] ?? FLOW_MAP.gram_svo;

  return (
    <div
      className={cn(
        'flex flex-col items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-tint)] p-3',
        className
      )}
    >
      <svg
        viewBox="0 0 360 74"
        className="w-full max-w-[360px] h-auto"
        role="img"
        aria-label={cfg.captionZh}
      >
        {cfg.blocks.map((block, idx) => {
          const x = 6 + idx * 124;
          const arrowStartX = x + 102;
          const arrowEndX = x + 121;

          return (
            <g key={`${diagram}-${idx}`}>
              <rect
                x={x}
                y="10"
                width="100"
                height="52"
                rx="12"
                fill={block.bg}
                stroke={block.border}
                strokeWidth="1.6"
              />
              <text
                x={x + 50}
                y="32"
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="700"
                fill={block.ink}
              >
                {block.label}
              </text>
              <text
                x={x + 50}
                y="50"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="var(--ink-2)"
              >
                {block.sub}
              </text>

              {idx < cfg.blocks.length - 1 && (
                <g>
                  <motion.path
                    key={`${diagram}-arrow-${idx}`}
                    d={`M ${arrowStartX} 36 L ${arrowEndX} 36`}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    initial={{ pathLength: reduced ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: reduced
                        ? motionTokens.duration.instant
                        : motionTokens.duration.normal,
                      delay: reduced ? 0 : idx * 0.14,
                      ease: motionTokens.easing.smooth,
                    }}
                  />
                  <path
                    d={`M ${arrowEndX - 5} 31 L ${arrowEndX + 1} 36 L ${arrowEndX - 5} 41`}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>

      <p className="text-center text-[12px] font-medium text-[var(--ink-2)] leading-snug">
        {cfg.captionZh}
      </p>
    </div>
  );
}
