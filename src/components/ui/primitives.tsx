import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { AnimatePresence, motion } from 'motion/react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { Bookmark, Eye, Pause, Play, Repeat, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { audioEngine } from '@/lib/audio';
import { RippleButton } from '@/components/magicui/ripple-button';
import type { ScaffoldMode } from '@/lib/types';

/* ============================================================
   shadcn/ui CVA Button (with tactile Duolingo-inspired 3D variants)
   ============================================================ */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
  {
    variants: {
      variant: {
        primary: 'bg-[var(--accent)] text-[var(--accent-ink)] btn-3d',
        secondary: 'bg-[var(--surface)] text-[var(--ink)] border border-[var(--border)] btn-3d-surface',
        soft: 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-border)] btn-3d-surface',
        warm: 'bg-[var(--warm)] text-white btn-3d-warm',
        ok: 'bg-[var(--ok)] text-white btn-3d-ok',
        ghost: 'bg-transparent text-[var(--ink-2)] active:scale-[0.97] transition-transform duration-100',
      },
      size: {
        default: 'min-h-[46px] px-4 py-2',
        sm: 'min-h-[38px] px-3 py-1.5 text-[13px]',
        lg: 'min-h-[50px] px-5 py-2.5 text-[15px]',
        icon: 'size-10 p-0',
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
   shadcn/ui Card & Badge & Alert & Radix Progress
   ============================================================ */
export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'relative rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_1px_2px_rgba(15,28,30,0.04)]',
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
  className,
  children,
}: {
  tone?: 'accent' | 'warm' | 'ok' | 'danger';
  className?: string;
  children: React.ReactNode;
}) {
  const styles = {
    accent: 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--ink)]',
    warm: 'bg-[var(--warm-soft)] border-[var(--warm-border)] text-[var(--ink)]',
    ok: 'bg-[var(--ok-soft)] border-[var(--ok-border)] text-[var(--ink)]',
    danger: 'bg-[var(--danger-soft)] border-[var(--danger-border)] text-[var(--ink)]',
  }[tone];

  return (
    <div className={cn('rounded-xl border px-3.5 py-3 text-[14px] leading-relaxed', styles, className)}>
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
        className="h-full rounded-full bg-[var(--accent)] transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${100 - clamped}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

/* ============================================================
   Spring Sliding Segmented Control (Motion layoutId — emil-design-eng)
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
  return (
    <div
      role="tablist"
      className={cn(
        'grid gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-tint)] p-1',
        items.length === 3 ? 'grid-cols-3' : items.length === 2 ? 'grid-cols-2' : 'grid-cols-4',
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
              'relative z-10 min-h-[38px] rounded-lg px-1.5 py-1.5 text-[13px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150',
              active ? 'text-[var(--accent)]' : 'text-[var(--ink-2)]'
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutGroup}
                transition={{ type: 'spring', stiffness: 460, damping: 34, mass: 0.7 }}
                className="absolute inset-0 -z-10 rounded-lg bg-[var(--surface)] shadow-[0_1px_3px_rgba(15,28,30,0.08)]"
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
   Live Equalizer Wave + Dual-Voice Audio Bar (Magic UI RippleButton!)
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
  voice = 'teacher_f',
  fallbackText = '',
  showLoop = true,
  label,
  compact = false,
}: {
  audioId: string;
  voice?: 'teacher_f' | 'interviewer_m';
  fallbackText?: string;
  showLoop?: boolean;
  label?: string;
  compact?: boolean;
}) {
  const snap = useAudioState();
  const playing = snap.activeId === audioId;
  const looping = snap.loopId === audioId;
  const isInterviewer = voice === 'interviewer_m';
  const btnText = label || (isInterviewer ? '男主管提問' : '女老師示範');

  return (
    <div className={cn('flex flex-wrap items-center gap-2', compact ? 'my-1.5' : 'my-3')}>
      <RippleButton
        type="button"
        onClick={() => audioEngine.play(audioId, fallbackText, false)}
        rippleColor={isInterviewer ? '#F59E42' : '#2DD4BF'}
        className={cn(
          'inline-flex items-center gap-2 rounded-xl border font-semibold whitespace-nowrap transition-colors duration-150',
          compact ? 'min-h-[38px] px-3 py-1.5 text-[13px]' : 'min-h-[44px] px-4 py-2 text-[14px]',
          playing
            ? isInterviewer
              ? 'border-[var(--warm)] bg-[var(--warm)] text-white'
              : 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
            : isInterviewer
              ? 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm)]'
              : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
        )}
      >
        <span className="inline-flex items-center gap-2">
          {playing ? <LiveWaveform /> : <Play className="size-4 fill-current" />}
          <span>{playing ? '播放中（點停）' : btnText}</span>
        </span>
      </RippleButton>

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
      onClick={(e) => {
        e.stopPropagation();
        audioEngine.play(audioId, fallbackText || '', false);
      }}
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-xl border cursor-pointer transition-colors duration-150 btn-3d-surface',
        playing
          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]'
      )}
    >
      {playing ? <Pause className="size-4 fill-current" /> : <Volume2 className="size-4" />}
    </button>
  );
}

/* ============================================================
   Bookmark Toggle Button with Spring Pop
   ============================================================ */
export function BookmarkButton({
  active,
  onClick,
}: {
  active: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      aria-label={active ? '移除書籤' : '加入書籤'}
      className={cn(
        'inline-flex size-10 items-center justify-center rounded-xl border cursor-pointer transition-colors duration-150',
        active
          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)]'
      )}
    >
      <Bookmark className={cn('size-[18px]', active && 'fill-current')} />
    </motion.button>
  );
}

/* ============================================================
   4-Stage Scaffolding Bilingual Block with Smooth Animated Veil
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
          <div className="inline-block self-start rounded-lg border border-[var(--border)] bg-[var(--surface-tint)] px-2.5 py-1 font-mono text-[13px] font-medium text-[var(--accent)]">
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
          className="flex flex-col gap-1.5 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-tint)] px-3.5 py-2.5 text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
            <Eye className="size-3.5" />
            {revealed ? '再點一次遮起中文' : '輕點偷看中文意思'}
          </span>
          <AnimatePresence initial={false}>
            {revealed && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="overflow-hidden text-[15px] text-[var(--ink-2)]"
              >
                {zh}
              </motion.div>
            )}
          </AnimatePresence>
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
        className="flex flex-col gap-2 rounded-xl border border-dashed border-[var(--accent-border)] bg-[var(--accent-soft)]/50 px-3.5 py-3 text-left cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
          <Eye className="size-3.5" />
          {revealed ? '收合盲測原文' : '盲測：先聽音開口唸，再輕點對照原文'}
        </span>
        <AnimatePresence initial={false}>
          {revealed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="flex flex-col gap-1.5 overflow-hidden"
            >
              <div className="text-[16px] font-medium text-[var(--ink)]">{en}</div>
              {syllables && (
                <div className="font-mono text-xs text-[var(--accent)]">{syllables}</div>
              )}
              <div className="text-[14px] text-[var(--ink-2)]">{zh}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}
