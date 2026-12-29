'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion } from 'motion/react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { Eye, Repeat } from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioEngine } from '@/lib/audio';
import { resolveVoiceMeta } from '@/lib/data';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { BookmarkIcon, PauseIcon, PlayIcon, VolumeIcon } from '@/components/icons/AnimatedIcons';
import type { ManifestData, ScaffoldMode, VoiceKey } from '@/lib/types';

/* ============================================================
   Button (clean flat/border tokens + crisp 100ms tactile press)
   ============================================================ */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
  {
    variants: {
      variant: {
        primary: 'bg-[var(--accent)] text-[var(--accent-ink)]',
        secondary: 'bg-[var(--surface)] text-[var(--ink)] border border-[var(--border)]',
        soft: 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)]',
        warm: 'bg-[var(--warm)] text-[var(--warm-ink)]',
        ok: 'bg-[var(--ok)] text-[var(--ok-ink)]',
        ghost: 'bg-transparent text-[var(--ink-2)]',
      },
      size: {
        default: 'min-h-[46px] px-4 py-2',
        sm: 'min-h-[44px] px-3.5 py-2 text-[13px]',
        lg: 'min-h-[50px] px-5 py-2.5 text-[15px]',
        icon: 'min-h-[44px] min-w-[44px] size-11 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = 'Button';

/* ============================================================
   Studio Card & Badge & Alert & Radix Progress
   ============================================================ */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'relative rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5',
        className
      )}
      {...props}
    />
  );
}

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap border',
  {
    variants: {
      variant: {
        default: 'bg-[var(--surface-tint)] text-[var(--ink-2)] border-[var(--border)]',
        accent: 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]',
        warm: 'bg-[var(--warm-soft)] text-[var(--warm)] border-[var(--warm-border)]',
        ok: 'bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok-border)]',
        danger: 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger-border)]',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export function AlertBox({
  tone = 'accent',
  inline = false,
  className,
  children,
}: {
  tone?: 'accent' | 'warm' | 'ok' | 'danger';
  inline?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  if (inline) {
    return (
      <div className={cn('border-t border-[var(--border)] pt-3.5 text-[14px] leading-relaxed text-[var(--ink)]', className)}>
        {children}
      </div>
    );
  }

  const styles = {
    accent: 'bg-[var(--accent-soft)] text-[var(--ink)]',
    warm: 'bg-[var(--warm-soft)] text-[var(--ink)]',
    ok: 'bg-[var(--ok-soft)] text-[var(--ink)]',
    danger: 'bg-[var(--danger-soft)] text-[var(--ink)]',
  }[tone];

  return (
    <div className={cn('rounded-xl px-4 py-3.5 text-[14px] leading-relaxed', styles, className)}>
      {children}
    </div>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <ProgressPrimitive.Root
      value={clamped}
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-[var(--surface-tint)]', className)}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-[var(--accent)] transition-transform duration-300 ease-[var(--ease-out)] motion-reduce:transition-none"
        style={{ transform: `translateX(-${100 - clamped}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

/* ============================================================
   Spring Sliding Segmented Control (Motion layoutId + 2..5+ items)
   ============================================================ */
export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  layoutGroup,
  className,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  layoutGroup: string;
  className?: string;
}) {
  const isScrollable = items.length >= 5;

  if (isScrollable) {
    return (
      <div
        className={cn(
          'rounded-xl border border-[var(--border)] bg-[var(--surface-tint)] p-1',
          className
        )}
      >
        <div
          role="tablist"
          className="flex gap-1 overflow-x-auto no-scrollbar pr-4 [mask-image:linear-gradient(to_right,black_0%,black_90%,transparent_100%)]"
        >
          {items.map((item) => {
            const active = item.id === value;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-tab-id={item.id}
                onClick={() => onChange(item.id)}
                className={cn(
                  'relative z-10 min-h-[44px] shrink-0 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100',
                  active ? 'text-[var(--accent)]' : 'text-[var(--ink-2)]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId={layoutGroup}
                    transition={springs.snappy}
                    className="absolute inset-0 -z-10 rounded-lg bg-[var(--surface-elevated)] shadow-[0_1px_2px_rgba(15,28,30,0.08)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const gridCls =
    items.length === 2
      ? 'grid grid-cols-2'
      : items.length === 3
        ? 'grid grid-cols-3'
        : 'grid grid-cols-4';

  return (
    <div
      role="tablist"
      className={cn(
        'gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-tint)] p-1',
        gridCls,
        className
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            data-tab-id={item.id}
            onClick={() => onChange(item.id)}
            className={cn(
              'relative z-10 min-h-[44px] rounded-lg px-1.5 py-1.5 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100',
              active ? 'text-[var(--accent)]' : 'text-[var(--ink-2)]'
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutGroup}
                transition={springs.snappy}
                className="absolute inset-0 -z-10 rounded-lg bg-[var(--surface-elevated)] shadow-[0_1px_2px_rgba(15,28,30,0.08)]"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================
   Live Equalizer Wave + Multi-Speaker Studio Audio Bar
   ============================================================ */
export function useAudioState() {
  return useSyncExternalStore(
    (cb) => audioEngine.subscribe(cb),
    () => audioEngine.getSnapshot()
  );
}

export function LiveWaveform() {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2.5px]" aria-hidden="true">
      <span className="eq-bar" style={{ animationDelay: '0ms' }} />
      <span className="eq-bar" style={{ animationDelay: '160ms' }} />
      <span className="eq-bar" style={{ animationDelay: '320ms' }} />
      <span className="eq-bar" style={{ animationDelay: '90ms' }} />
    </span>
  );
}

export function AudioBar({
  audioId,
  voice,
  manifest,
  showSpeakerBadge = true,
  fallbackText = '',
  showLoop = true,
  label,
  compact = false,
}: {
  audioId: string;
  voice?: VoiceKey | 'teacher_f' | 'interviewer_m';
  manifest?: ManifestData | null;
  showSpeakerBadge?: boolean;
  fallbackText?: string;
  showLoop?: boolean;
  label?: string;
  compact?: boolean;
}) {
  const snap = useAudioState();
  const playing = snap.activeId === audioId;
  const looping = snap.loopId === audioId;
  const speakerMeta = resolveVoiceMeta(audioId, manifest, voice);
  const isInterviewer = voice === 'interviewer_m' || speakerMeta.key === 'manager_m_us';
  const btnText = label || (isInterviewer ? '男主管提問' : '聽發音');

  return (
    <div className={cn('flex flex-wrap items-center gap-2', compact ? 'my-1.5' : 'my-3')}>
      <button
        type="button"
        onClick={() => audioEngine.play(audioId, fallbackText, false)}
        aria-pressed={playing}
        className={cn(
          'inline-grid min-h-[44px] min-w-[104px] place-items-center rounded-xl border px-3.5 py-2 font-semibold whitespace-nowrap cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
          compact ? 'text-[13px]' : 'text-[14px]',
          playing
            ? isInterviewer
              ? 'border-[var(--warm)] bg-[var(--warm)] text-[var(--warm-ink)]'
              : 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
            : isInterviewer
              ? 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm)]'
              : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
        )}
      >
        <span
          aria-hidden={playing}
          className={cn(
            'col-start-1 row-start-1 inline-flex items-center gap-2',
            playing && 'invisible pointer-events-none select-none'
          )}
        >
          <PlayIcon size={16} active={false} className="shrink-0" />
          <span>{btnText}</span>
        </span>
        <span
          aria-hidden={!playing}
          className={cn(
            'col-start-1 row-start-1 inline-flex items-center gap-2',
            !playing && 'invisible pointer-events-none select-none'
          )}
        >
          <LiveWaveform />
          <span>停止播放</span>
        </span>
      </button>

      {showLoop && (
        <Button
          type="button"
          variant={looping ? 'soft' : 'secondary'}
          size={compact ? 'sm' : 'default'}
          onClick={() => audioEngine.play(audioId, fallbackText, true)}
          aria-pressed={looping}
        >
          <Repeat className="size-4" />
          <span>{looping ? '跟讀循環中' : '循環跟讀'}</span>
        </Button>
      )}

      {showSpeakerBadge && (
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap',
            isInterviewer
              ? 'border-[var(--warm-border)] bg-[var(--warm-soft)]/70 text-[var(--warm)]'
              : 'border-[var(--border)] bg-[var(--surface-tint)] text-[var(--ink-2)]'
          )}
        >
          <span>{speakerMeta.label}</span>
        </span>
      )}
    </div>
  );
}

export function PlayIconButton({
  audioId,
  fallbackText,
  ariaLabel,
}: {
  audioId: string;
  fallbackText?: string;
  ariaLabel: string;
}) {
  const snap = useAudioState();
  const playing = snap.activeId === audioId;
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={playing}
      onClick={(e) => {
        e.stopPropagation();
        audioEngine.play(audioId, fallbackText || '', false);
      }}
      className={cn(
        'inline-flex min-h-[44px] min-w-[44px] size-11 shrink-0 items-center justify-center rounded-xl border cursor-pointer transition-transform duration-100 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
        playing
          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]'
      )}
    >
      {playing ? <PauseIcon size={16} active /> : <VolumeIcon size={16} active={false} />}
    </button>
  );
}

/* ============================================================
   Bookmark Toggle Button
   ============================================================ */
export function BookmarkButton({
  active,
  onClick,
}: {
  active: boolean;
  onClick: () => void;
}) {
  const { reduced } = useSafeMotion();
  return (
    <motion.button
      type="button"
      whileTap={reduced ? undefined : { scale: motionTokens.scale.press }}
      transition={springs.snappy}
      onClick={onClick}
      aria-label={active ? '移除書籤' : '加入書籤'}
      aria-pressed={active}
      className={cn(
        'inline-flex min-h-[44px] min-w-[44px] size-11 items-center justify-center rounded-xl border cursor-pointer transition-colors duration-150',
        active
          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
      )}
    >
      <BookmarkIcon size={18} active={active} />
    </motion.button>
  );
}

/* ============================================================
   4-Stage Scaffolding Bilingual Block with Smooth Disclosure Grid
   ============================================================ */
export function BilingualBlock({
  en,
  zh,
  syllables,
  cueZh,
  scaffold,
}: {
  en: string;
  zh: string;
  syllables?: string;
  cueZh?: string;
  scaffold: ScaffoldMode;
}) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [en, scaffold]);

  if (scaffold === 'full') {
    return (
      <div className="flex flex-col gap-2">
        <div className="text-[17px] font-medium leading-relaxed text-[var(--ink)]">{en}</div>
        {syllables && (
          <div className="inline-block self-start rounded-md bg-[var(--surface-tint)] px-2.5 py-1 font-mono text-[13px] font-medium text-[var(--accent)]">
            {syllables}
          </div>
        )}
        <div className="text-[15px] leading-relaxed text-[var(--ink-2)]">{zh}</div>
      </div>
    );
  }

  if (scaffold === 'bilingual') {
    return (
      <div className="flex flex-col gap-1.5">
        <div className="text-[17px] font-medium leading-relaxed text-[var(--ink)]">{en}</div>
        <div className="text-[15px] leading-relaxed text-[var(--ink-2)]">{zh}</div>
      </div>
    );
  }

  if (scaffold === 'en_only') {
    return (
      <div className="flex flex-col gap-2">
        <div className="text-[17px] font-medium leading-relaxed text-[var(--ink)]">{en}</div>
        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          aria-expanded={revealed}
          className="mt-1 flex min-h-[44px] flex-col justify-center gap-1.5 border-t border-[var(--border)] pt-2.5 text-left cursor-pointer transition-transform duration-100 ease-out active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
            <Eye className="size-3.5" />
            {revealed ? '再點一次遮起中文' : '點擊看中文意思'}
          </span>
          <div className="disclosure-grid" data-open={revealed ? 'true' : 'false'} inert={!revealed}>
            <div className="disclosure-inner text-[15px] leading-relaxed text-[var(--ink-2)]">
              <div className="pt-1">{zh}</div>
            </div>
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {cueZh && (
        <div className="text-[14px] text-[var(--ink-2)]">
          <strong className="font-semibold text-[var(--ink)]">情境提示：</strong>
          {cueZh}
        </div>
      )}
      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        aria-expanded={revealed}
        className="mt-1 flex min-h-[44px] flex-col justify-center gap-2 border-t border-[var(--border)] pt-2.5 text-left cursor-pointer transition-transform duration-100 ease-out active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
          <Eye className="size-3.5" />
          {revealed ? '收合盲測原文' : '盲測：先聽音開口唸，再點擊對照原文'}
        </span>
        <div className="disclosure-grid" data-open={revealed ? 'true' : 'false'} inert={!revealed}>
          <div className="disclosure-inner flex flex-col gap-1.5">
            <div className="pt-1 text-[16px] font-medium leading-relaxed text-[var(--ink)]">{en}</div>
            {syllables && (
              <div className="font-mono text-xs text-[var(--accent)]">{syllables}</div>
            )}
            <div className="text-[14px] leading-relaxed text-[var(--ink-2)]">{zh}</div>
          </div>
        </div>
      </button>
    </div>
  );
}
