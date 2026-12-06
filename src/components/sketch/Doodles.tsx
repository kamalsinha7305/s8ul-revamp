"use client";

import { motion, type Transition } from "motion/react";
import { cn } from "@/lib/format";

/**
 * Shared "pen stroke" draw-in: the path is drawn once, when it scrolls into view. MotionConfig's
 * reducedMotion only skips transforms, so the `pen` class lets globals.css show the stroke whole instead.
 */
function drawIn(delay = 0, duration = 0.9, amount = 0.6) {
  const transition: Transition = {
    pathLength: { duration, delay, ease: [0.65, 0, 0.35, 1] },
    opacity: { duration: 0.01, delay },
  };
  return {
    className: "pen",
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, amount },
    transition,
  } as const;
}

const UNDERLINES = {
  wave: "M3 13 C 55 5, 115 17, 175 10 S 265 7, 297 12",
  swoosh: "M4 15 C 70 6, 170 4, 296 9",
  double: "M4 9 C 80 4, 200 6, 296 8 M 14 16 C 100 12, 210 14, 286 15",
} as const;

/** A marker underline. Stretches to the width of its box; give it a height of ~0.3em. */
export function Underline({
  className,
  variant = "wave",
  delay = 0.2,
  strokeWidth = 3.4,
}: {
  className?: string;
  variant?: keyof typeof UNDERLINES;
  delay?: number;
  strokeWidth?: number;
}) {
  return (
    <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden className={cn("pointer-events-none overflow-visible", className)}>
      <motion.path d={UNDERLINES[variant]} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" {...drawIn(delay, 0.8)} />
    </svg>
  );
}

/** Text with a hand-drawn underline under it. */
export function Mark({ children, className, lineClassName, delay, variant }: { children: React.ReactNode; className?: string; lineClassName?: string; delay?: number; variant?: keyof typeof UNDERLINES }) {
  return (
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      {children}
      <Underline variant={variant} delay={delay} className={cn("absolute -bottom-[0.14em] left-[-2%] h-[0.28em] w-[104%] text-neon", lineClassName)} />
    </span>
  );
}

/** A loose pen loop drawn around something (position it with absolute inset classes). */
export function Circle({ className, delay = 0.3, strokeWidth = 2.6 }: { className?: string; delay?: number; strokeWidth?: number }) {
  // The position classes go on a span the svg fills. Put on the <svg> itself, top and bottom would be
  // ignored: a positioned svg takes its height from the viewBox's 2:1 ratio, so wide loops grew too tall.
  return (
    <span aria-hidden className={cn("pointer-events-none", className)}>
      <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="block size-full overflow-visible">
        <motion.path
          d="M 152 14 C 112 0, 40 4, 15 32 C -6 58, 32 96, 104 94 C 172 92, 202 62, 186 34 C 172 12, 128 4, 84 9"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          {...drawIn(delay, 1)}
        />
      </svg>
    </span>
  );
}

const ARROWS = {
  // ↷ from the left, landing to the right and slightly down
  "curve-right": { box: "0 0 120 60", shaft: "M6 22 C 34 4, 76 6, 106 38", head: "M92 36 L107 40 L104 25" },
  // ↘ long drop
  "down-right": { box: "0 0 110 90", shaft: "M8 6 C 6 42, 40 72, 96 74", head: "M83 64 L97 74 L84 84" },
  // ↗ climbing
  "up-right": { box: "0 0 120 80", shaft: "M6 72 C 30 46, 64 22, 108 14", head: "M95 7 L109 14 L97 24" },
  // ← pointing back left
  left: { box: "0 0 120 50", shaft: "M114 30 C 84 40, 44 40, 10 24", head: "M23 14 L9 24 L22 34" },
  // ↓ a short drop with a curl
  down: { box: "0 0 60 90", shaft: "M30 4 C 10 24, 52 40, 30 62 L 30 80", head: "M20 70 L30 83 L40 70" },
  // loop-de-loop to the right
  loop: { box: "0 0 140 70", shaft: "M6 52 C 24 14, 64 8, 62 34 C 60 56, 36 50, 46 30 C 58 8, 100 12, 128 34", head: "M114 30 L129 35 L122 21" },
} as const;

export type ArrowVariant = keyof typeof ARROWS;

/** A hand-drawn arrow; the shaft is drawn first, then the head. */
export function Arrow({ variant = "curve-right", className, delay = 0.3, strokeWidth = 2.2 }: { variant?: ArrowVariant; className?: string; delay?: number; strokeWidth?: number }) {
  const a = ARROWS[variant];
  return (
    <svg viewBox={a.box} aria-hidden className={cn("pointer-events-none overflow-visible", className)}>
      <motion.path d={a.shaft} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...drawIn(delay, 0.7)} />
      <motion.path d={a.head} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...drawIn(delay + 0.6, 0.25)} />
    </svg>
  );
}

/** Handwritten note, optionally with an arrow. Position it with absolute classes from the parent. */
export function Note({
  children,
  className,
  rotate = -4,
  arrow,
  arrowClassName,
  delay = 0.2,
}: {
  children: React.ReactNode;
  className?: string;
  rotate?: number;
  arrow?: ArrowVariant;
  arrowClassName?: string;
  delay?: number;
}) {
  return (
    <span className={cn("hand pointer-events-none inline-flex select-none items-end gap-1 text-neon", className)} aria-hidden>
      <motion.span
        className="inline-block whitespace-nowrap"
        style={{ rotate }}
        initial={{ opacity: 0, y: 6 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.5, delay }}
      >
        {children}
      </motion.span>
      {arrow ? <Arrow variant={arrow} delay={delay + 0.25} className={arrowClassName ?? "h-10 w-16"} /> : null}
    </span>
  );
}

/** A five-point star, sketched in, then (optionally) filled. */
export function SketchStar({ className, delay = 0, filled = true }: { className?: string; delay?: number; filled?: boolean }) {
  const d = "M50 6 L61 37 L94 38 L68 58 L78 91 L50 72 L22 91 L32 58 L6 38 L39 37 Z";
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={cn("overflow-visible", className)}>
      {filled ? (
        <motion.path
          d={d}
          fill="var(--star-fill, currentColor)"
          initial={{ opacity: 0, scale: 0.6 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ delay: delay + 0.75, type: "spring", stiffness: 260, damping: 14 }}
          style={{ transformOrigin: "50% 55%" }}
        />
      ) : null}
      <motion.path d={d} fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" {...drawIn(delay, 0.8)} />
      <motion.path
        d="M47 3 L59 35 L96 36 L70 57 L80 93 L50 74 L20 92 L30 60 L3 39 L41 36 Z"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth={1.6}
        strokeLinejoin="round"
        {...drawIn(delay + 0.2, 0.8)}
      />
    </svg>
  );
}

/** A little four-point sparkle that twinkles. */
export function Sparkle({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("animate-twinkle", className)} style={{ animationDelay: `${delay}s` }}>
      <path d="M12 1 C 13 8, 16 11, 23 12 C 16 13, 13 16, 12 23 C 11 16, 8 13, 1 12 C 8 11, 11 8, 12 1 Z" fill="currentColor" />
    </svg>
  );
}

/** Long hand-drawn divider between big sections. */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 24" preserveAspectRatio="none" aria-hidden className={cn("pointer-events-none h-6 w-full overflow-visible text-chalk/15", className)}>
      <motion.path d="M2 13 C 240 6, 520 18, 800 10 S 1120 12, 1198 11" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" {...drawIn(0, 1.6, 0.4)} />
      <motion.path d="M30 15 C 300 11, 640 17, 900 12 S 1140 14, 1170 13" fill="none" stroke="currentColor" strokeOpacity={0.5} strokeWidth={1} strokeLinecap="round" {...drawIn(0.3, 1.6, 0.4)} />
    </svg>
  );
}
