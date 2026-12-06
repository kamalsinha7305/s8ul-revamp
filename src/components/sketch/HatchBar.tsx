"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/format";

/**
 * A pen-sketched progress bar: a faint outlined track and a cross-hatched fill that grows into
 * place when it scrolls into view. Colour comes from `currentColor`.
 */
export function HatchBar({ value, className, delay = 0, height = 10 }: { value: number; className?: string; delay?: number; height?: number }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <span className={cn("relative block w-full", className)} style={{ height }} aria-hidden>
      <span className="rough absolute inset-0 rounded-[3px_6px_4px_5px/5px_3px_6px_4px] border border-chalk/15" />
      <motion.span
        className="rough hatch absolute inset-y-0 left-0 rounded-[3px_6px_4px_5px/5px_3px_6px_4px] border-[1.5px] border-current"
        initial={{ width: "0%" }}
        whileInView={{ width: `${pct}%` }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
      />
    </span>
  );
}
