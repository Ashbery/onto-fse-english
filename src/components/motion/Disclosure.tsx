'use client';

import React, { useId, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { springs } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

export interface DisclosureProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
}

export function Disclosure({
  trigger,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
  triggerClassName,
  contentClassName,
}: DisclosureProps) {
  const { reduced } = useSafeMotion();
  const contentId = useId();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const handleToggle = () => {
    const next = !isOpen;
    if (!isControlled) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  };

  return (
    <div className={cn('w-full', className)}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={handleToggle}
        className={cn(
          'flex w-full min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
          triggerClassName
        )}
      >
        <span className="min-w-0 flex-1">{trigger}</span>
        <motion.span
          aria-hidden="true"
          className="inline-flex shrink-0 items-center justify-center text-[var(--ink-2)]"
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : springs.snappy}
        >
          <ChevronDown className="size-4" />
        </motion.span>
      </button>

      <div
        id={contentId}
        data-open={isOpen ? 'true' : 'false'}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className="disclosure-grid"
      >
        <div className={cn('disclosure-inner', contentClassName)}>{children}</div>
      </div>
    </div>
  );
}
