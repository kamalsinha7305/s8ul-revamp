"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { Rocket } from "@/components/brand/Rocket";
import { scrollToY } from "@/lib/scroll";

const TICKS = Array.from({ length: 11 }, (_, i) => i);

/**
 * Altitude meter on the right edge (large screens): a small rocket climbs as you read down the page.
 * Click it to fly back to the top.
 */
export function ScrollRocket() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const top = useTransform(smooth, [0, 1], ["100%", "0%"]);
  const [alt, setAlt] = useState(0);
  const [shown, setShown] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setAlt(Math.round(v * 100));
    setShown(v > 0.04);
  });

  return (
    <motion.div
      className="fixed right-3 top-1/2 z-40 hidden h-[42vh] w-10 -translate-y-1/2 xl:block"
      initial={false}
      animate={{ opacity: shown ? 1 : 0, x: shown ? 0 : 16 }}
      transition={{ duration: 0.35 }}
      style={{ pointerEvents: shown ? "auto" : "none" }}
    >
      {/* Track and ticks */}
      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 border-l border-dashed border-chalk/20" aria-hidden />
      {TICKS.map((t) => (
        <span
          key={t}
          className={`absolute left-1/2 h-px -translate-x-1/2 bg-chalk/25 ${t % 5 === 0 ? "w-3" : "w-1.5"}`}
          style={{ top: `${t * 10}%` }}
          aria-hidden
        />
      ))}
      <span className="label absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap !text-[0.56rem]" aria-hidden>
        100km
      </span>

      <motion.button
        type="button"
        onClick={() => scrollToY(0, 1.6)}
        className="group absolute left-1/2 w-5 -translate-x-1/2 -translate-y-1/2"
        style={{ top }}
        aria-label={`Back to top. You're ${alt}% of the way down the page.`}
      >
        <span className="rk-hover block">
          <Rocket flame="idle" />
        </span>
        <span className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-panel-2 px-2 py-1 font-mono text-[0.62rem] uppercase tracking-wider text-neon opacity-0 shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.1)] transition-opacity group-hover:opacity-100">
          Alt {alt}km · fly up
        </span>
      </motion.button>

      <span className="label absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap !text-[0.56rem] tabular-nums" aria-hidden>
        {alt}km
      </span>
    </motion.div>
  );
}
