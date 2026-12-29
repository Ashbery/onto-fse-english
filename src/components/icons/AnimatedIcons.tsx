'use client';

import type { Variants } from 'motion/react';
import { motion } from 'motion/react';
import { useSafeMotion } from '@/hooks/use-safe-motion';
import { motionTokens, springs } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

export interface AnimatedIconProps {
  size?: number;
  active?: boolean;
  className?: string;
}

const SVG_BASE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  viewBox: '0 0 24 24',
  xmlns: 'http://www.w3.org/2000/svg',
};

const playVariants: Variants = {
  normal: { x: 0, rotate: 0, scale: 1 },
  animate: {
    x: [0, -1, 2, 0],
    rotate: [0, -8, 0, 0],
    scale: [1, motionTokens.scale.pop, 1],
    transition: {
      duration: motionTokens.duration.normal,
      ease: motionTokens.easing.smooth,
    },
  },
};

export function PlayIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size}>
        <motion.polygon points="6 3 20 12 6 21 6 3" variants={playVariants} />
      </svg>
    </motion.span>
  );
}

const pauseLeftVariants: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, 2, 0],
    transition: {
      duration: motionTokens.duration.normal,
      ease: motionTokens.easing.smooth,
    },
  },
};

const pauseRightVariants: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, -2, 0],
    transition: {
      duration: motionTokens.duration.normal,
      ease: motionTokens.easing.smooth,
    },
  },
};

export function PauseIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size}>
        <motion.rect x="6" y="4" width="4" height="16" rx="1" variants={pauseLeftVariants} />
        <motion.rect x="14" y="4" width="4" height="16" rx="1" variants={pauseRightVariants} />
      </svg>
    </motion.span>
  );
}

const volumeInnerWaveVariants: Variants = {
  normal: { opacity: 0.9, scale: 1 },
  animate: {
    opacity: [0.45, 1, 0.85, 1],
    scale: [0.95, motionTokens.scale.pop, 1],
    transition: {
      duration: motionTokens.duration.normal,
      ease: motionTokens.easing.smooth,
    },
  },
};

const volumeOuterWaveVariants: Variants = {
  normal: { opacity: 0.72, scale: 1 },
  animate: {
    opacity: [0.2, 1, 0.7, 1],
    scale: [0.92, motionTokens.scale.pop, 1],
    transition: {
      duration: motionTokens.duration.slow,
      delay: motionTokens.duration.instant,
      ease: motionTokens.easing.smooth,
    },
  },
};

export function VolumeIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size}>
        <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
        <motion.path
          d="M15.5 8.5a5 5 0 0 1 0 7"
          variants={volumeInnerWaveVariants}
          style={{ originX: 0.2, originY: 0.5 }}
        />
        <motion.path
          d="M19 5a9 9 0 0 1 0 14"
          variants={volumeOuterWaveVariants}
          style={{ originX: 0.2, originY: 0.5 }}
        />
      </svg>
    </motion.span>
  );
}

const bookmarkVariants: Variants = {
  normal: { scaleY: 1, scaleX: 1 },
  animate: {
    scaleY: [1, 1.24, 0.94, 1.04, 1],
    scaleX: [1, 0.92, 1.06, 0.98, 1],
    transition: {
      duration: motionTokens.duration.slow,
      ease: motionTokens.easing.smooth,
    },
  },
};

export function BookmarkIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size}>
        <motion.path
          d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"
          fill={active ? 'currentColor' : 'none'}
          style={{ originX: 0.5, originY: 0.5 }}
          variants={bookmarkVariants}
        />
      </svg>
    </motion.span>
  );
}

const checkVariants: Variants = {
  normal: { opacity: 1, pathLength: 1, scale: 1 },
  animate: {
    opacity: [0.4, 1],
    pathLength: [0.15, 1],
    scale: [0.88, 1],
    transition: {
      duration: motionTokens.duration.normal,
      ease: motionTokens.easing.smooth,
    },
  },
};

export function CheckIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size}>
        <motion.path d="M4 12 9 17L20 6" variants={checkVariants} />
      </svg>
    </motion.span>
  );
}

const heartVariants: Variants = {
  normal: { scale: 1 },
  animate: {
    scale: [1, 1.14, 0.98, 1.08, 1],
    transition: {
      duration: motionTokens.duration.slow,
      ease: motionTokens.easing.bounce,
    },
  },
};

export function HeartIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size}>
        <motion.path
          d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
          fill={active ? 'currentColor' : 'none'}
          style={{ originX: 0.5, originY: 0.5 }}
          variants={heartVariants}
        />
      </svg>
    </motion.span>
  );
}

const micCapsuleVariants: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, -2.5, 0, -1.5, 0],
    transition: {
      duration: motionTokens.duration.slow,
      ease: motionTokens.easing.smooth,
    },
  },
};

export function MicIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size} overflow="visible">
        <path d="M12 19v3" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <motion.rect x="9" y="2" width="6" height="13" rx="3" variants={micCapsuleVariants} />
      </svg>
    </motion.span>
  );
}

const compassNeedleVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: 360,
    transition: springs.gentle,
  },
};

export function CompassIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size}>
        <circle cx="12" cy="12" r="10" />
        <motion.polygon
          points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"
          style={{ originX: 0.5, originY: 0.5 }}
          variants={compassNeedleVariants}
        />
      </svg>
    </motion.span>
  );
}

const rotateCcwVariants: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: -50,
    transition: springs.snappy,
  },
};

export function RotateCcwIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <motion.svg
        {...SVG_BASE}
        width={size}
        height={size}
        style={{ originX: 0.5, originY: 0.5 }}
        variants={rotateCcwVariants}
      >
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
      </motion.svg>
    </motion.span>
  );
}

const layersMidVariants: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, -3.5, 0],
    transition: springs.gentle,
  },
};

const layersBottomVariants: Variants = {
  normal: { y: 0 },
  animate: {
    y: [0, -6, 0],
    transition: springs.gentle,
  },
};

export function LayersIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size}>
        <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
        <motion.path
          d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"
          variants={layersMidVariants}
        />
        <motion.path
          d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"
          variants={layersBottomVariants}
        />
      </svg>
    </motion.span>
  );
}

const flameVariants: Variants = {
  normal: { pathLength: 1, opacity: 1, scale: 1 },
  animate: {
    pathLength: [0.3, 1],
    opacity: [0.65, 1],
    scale: [0.96, motionTokens.scale.pop, 1],
    transition: {
      duration: motionTokens.duration.normal,
      ease: motionTokens.easing.smooth,
    },
  },
};

export function FlameIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size}>
        <motion.path
          d="M8.9 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
          fill={active ? 'currentColor' : 'none'}
          style={{ originX: 0.5, originY: 0.7 }}
          variants={flameVariants}
        />
      </svg>
    </motion.span>
  );
}

const sparkleMainVariants: Variants = {
  normal: { y: 0, scale: 1 },
  animate: {
    y: [0, -1.5, 0],
    scale: [1, motionTokens.scale.pop, 1],
    transition: {
      duration: motionTokens.duration.slow,
      ease: motionTokens.easing.smooth,
    },
  },
};

const sparkleStarVariants: Variants = {
  normal: { opacity: 1, scale: 1 },
  animate: {
    opacity: [0.25, 1, 0.35, 1],
    scale: [0.85, 1.15, 0.95, 1],
    transition: {
      duration: motionTokens.duration.slow,
      ease: motionTokens.easing.smooth,
    },
  },
};

export function SparklesIcon({ size = 20, active = false, className }: AnimatedIconProps) {
  const { reduced } = useSafeMotion();
  return (
    <motion.span
      className={cn('inline-flex items-center justify-center shrink-0', className)}
      aria-hidden="true"
      initial="normal"
      animate={reduced ? 'normal' : active ? 'animate' : 'normal'}
      whileHover={reduced ? 'normal' : 'animate'}
    >
      <svg {...SVG_BASE} width={size} height={size}>
        <motion.path
          d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
          fill={active ? 'currentColor' : 'none'}
          style={{ originX: 0.5, originY: 0.5 }}
          variants={sparkleMainVariants}
        />
        <motion.path d="M20 3v4" variants={sparkleStarVariants} />
        <motion.path d="M22 5h-4" variants={sparkleStarVariants} />
        <motion.path d="M4 17v2" variants={sparkleStarVariants} />
        <motion.path d="M5 18H3" variants={sparkleStarVariants} />
      </svg>
    </motion.span>
  );
}
