"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Rocket, type FlameState } from "@/components/brand/Rocket";
import { Starfield } from "@/components/fx/Starfield";
import { Arrow, Mark } from "@/components/sketch/Doodles";
import { useGame } from "@/components/providers/GameProvider";
import { HASHTAG } from "@/data/site";
import { scrollToY } from "@/lib/scroll";
import { cn } from "@/lib/format";

type Phase = "idle" | "countdown" | "liftoff" | "gone";

export interface LaunchStats {
  crew: number;
  stages: number;
  trophies: number;
  fuel: string;
}

// Scene geometry, in the 550 × 500 viewBox the SVG and the absolutely placed pieces share.
const pct = (n: number, of: number) => `${(n / of) * 100}%`;
const ROCKET = { left: pct(225, 550), top: pct(242, 500), width: pct(100, 550) };

const SMOKE = Array.from({ length: 12 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const spread = 50 + (i >> 1) * 34;
  return { x: side * spread, y: -10 - ((i * 37) % 50), size: 70 + ((i * 29) % 60), delay: (i >> 1) * 0.05 };
});

const TRUSS = Array.from({ length: 10 }, (_, i) => 172 + i * 26);

/**
 * The footer launch pad. Press Launch (or the rocket): 3, 2, 1, ignition, and the rocket flies up
 * the page while it scrolls you back to the top. With reduced motion it just scrolls.
 */
export function LaunchPad({ stats }: { stats: LaunchStats }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState(3);
  const [armed, setArmed] = useState(false);
  const [flight, setFlight] = useState<{ left: number; top: number; width: number; height: number; key: number } | null>(null);
  const rocketRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const { unlock, sfx } = useGame();

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const launch = () => {
    if (phase !== "idle") return;
    unlock("liftoff");
    sfx("launch");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scrollToY(0);
      return;
    }
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    setPhase("countdown");
    setCount(3);
    later(420, () => setCount(2));
    later(840, () => setCount(1));
    later(1260, () => {
      const r = rocketRef.current?.getBoundingClientRect();
      if (r) setFlight({ left: r.left, top: r.top, width: r.width, height: r.height, key: Date.now() });
      setPhase("liftoff");
      scrollToY(0, 2.6);
    });
    later(1260 + 3000, () => {
      setFlight(null);
      setPhase("gone");
    });
    later(1260 + 3000 + 1400, () => setPhase("idle"));
  };

  const flame: FlameState = phase === "countdown" ? (count > 1 ? "idle" : "full") : armed && phase === "idle" ? "idle" : "none";
  const away = phase === "liftoff" || phase === "gone";
  const busy = phase !== "idle";

  return (
    <section className="relative mx-auto max-w-[1400px] px-3 sm:px-6" aria-labelledby="launch-title">
      {/* A night launch in either theme: data-theme="dark" keeps the scene's own colours on a paper page. */}
      <div data-theme="dark" className="card-solid relative overflow-hidden !rounded-[2rem] bg-[linear-gradient(180deg,#0b1020_0%,#0a0d16_45%,var(--color-ink)_100%)]">
        <Starfield density={0.8} className="opacity-90" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_70%_60%_at_68%_100%,rgb(255_106_31/0.16),transparent_70%)]" aria-hidden />
        <div className="pointer-events-none absolute -left-20 top-10 size-80 rounded-full bg-[radial-gradient(circle,rgb(197_245_54/0.1),transparent_65%)]" aria-hidden />

        <motion.div
          className="relative grid items-end lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]"
          animate={phase === "liftoff" ? { x: [0, -4, 4, -3, 3, -1, 0] } : { x: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* Copy */}
          <div className="relative z-10 self-center px-6 pb-4 pt-12 sm:px-10 md:px-14 lg:py-16">
            <p className="kicker">
              <span className="kicker-num">T-0</span>
              <span className="kicker-rule" aria-hidden />
              Launch pad
            </p>
            <h2 id="launch-title" className="mt-4 font-display text-[clamp(2.6rem,5.4vw,4.6rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-chalk">
              Same roots.
              <br />
              <Mark>New heights.</Mark>
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-text/70 md:text-lg">
              Born from Team SouL and 8bit, built in Mumbai, still climbing. Thanks for scrolling all the way down.
            </p>

            <ul className="mt-6 flex flex-wrap gap-2 md:hidden">
              {[
                `${stats.crew} creators`,
                `${stats.stages} divisions`,
                `${stats.trophies} titles`,
                `${stats.fuel} subs`,
              ].map((s) => (
                <li key={s} className="rounded-full bg-chalk/[0.05] px-3 py-1 font-mono text-[0.7rem] uppercase tracking-wider text-text/80 shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.1)]">
                  {s}
                </li>
              ))}
            </ul>

            <div className="relative mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={launch}
                onPointerEnter={() => setArmed(true)}
                onPointerLeave={() => setArmed(false)}
                onFocus={() => setArmed(true)}
                onBlur={() => setArmed(false)}
                disabled={busy}
                className="btn btn-primary min-w-48 !py-4 text-base disabled:!opacity-100"
                aria-label="Launch the rocket and fly back to the top of the page"
              >
                <svg viewBox="0 0 24 24" className={cn("size-5", busy && "animate-bounce")} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 2c3 2.5 4.5 6 4.5 10.5V17h-9v-4.5C7.5 8 9 4.5 12 2Z" />
                  <path d="M7.5 13 4 16.5V19h3.5M16.5 13l3.5 3.5V19h-3.5M10 21h4" />
                  <circle cx="12" cy="9.5" r="1.6" />
                </svg>
                <span className="tabular-nums">
                  {phase === "idle" ? "Launch · back to top" : phase === "countdown" ? `T-${count}` : phase === "liftoff" ? "Liftoff!" : "Refuelling…"}
                </span>
              </button>
              <span className="hand hidden text-2xl text-neon sm:inline-flex sm:items-start" aria-hidden>
                <Arrow variant="left" className="mt-1 h-7 w-12" delay={0.6} />
                <span className="-rotate-3">psst, it flies you up!</span>
              </span>
            </div>
          </div>

          {/* Scene */}
          <div className="relative mx-auto aspect-[11/10] w-full max-w-[620px] lg:max-w-none">
            <svg viewBox="0 0 550 500" className="absolute inset-0 size-full overflow-visible" aria-hidden>
              {/* Trajectory to the planet */}
              <path d="M275 232 C 296 150, 370 104, 424 98" fill="none" stroke="var(--color-chalk)" strokeOpacity={0.35} strokeWidth={1.8} strokeDasharray="2 9" strokeLinecap="round" className="dash-flow" />

              {/* Ringed planet */}
              <g className="animate-float">
                <g transform="rotate(-18 470 92)">
                  <path d="M416 92 A54 13 0 0 1 524 92" fill="none" stroke="var(--color-chalk)" strokeOpacity={0.55} strokeWidth={2} />
                </g>
                <circle cx="470" cy="92" r="30" fill="var(--color-neon)" />
                <path d="M447 82 C 458 73, 476 72, 492 79" stroke="#07080b" strokeOpacity={0.22} strokeWidth={4} fill="none" strokeLinecap="round" />
                <path d="M444 98 C 458 104, 478 105, 496 99" stroke="#07080b" strokeOpacity={0.14} strokeWidth={3} fill="none" strokeLinecap="round" />
                <circle cx="482" cy="104" r="4" fill="#07080b" fillOpacity={0.16} />
                <g transform="rotate(-18 470 92)">
                  <path d="M524 92 A54 13 0 0 1 416 92" fill="none" stroke="var(--color-chalk)" strokeWidth={2} />
                </g>
              </g>

              {/* Launch tower */}
              <g stroke="var(--color-chalk)" strokeOpacity={0.5} strokeWidth={1.6} strokeLinecap="round" fill="none">
                <path d="M340 168 V440 M368 168 V440" />
                {TRUSS.map((y, i) => (
                  <path key={y} d={i % 2 ? `M368 ${y} L340 ${y + 26}` : `M340 ${y} L368 ${y + 26}`} strokeOpacity={0.35} />
                ))}
                <path d="M332 160 H376 V168 H332 Z" fill="#141821" />
                <path d="M354 160 V146" />
              </g>
              <circle cx="354" cy="142" r="4" fill="var(--color-live)" className="animate-pulse" />

              {/* Swing arms: they retract on countdown */}
              {[278, 352].map((y) => (
                <g
                  key={y}
                  style={{
                    transformBox: "view-box",
                    transformOrigin: `340px ${y}px`,
                    transform: busy ? "rotate(48deg)" : "rotate(0deg)",
                    transition: "transform 0.6s cubic-bezier(0.5, 0, 0.3, 1)",
                  }}
                >
                  <path d={`M340 ${y} H300`} stroke="var(--color-chalk)" strokeOpacity={0.6} strokeWidth={3} strokeLinecap="round" />
                  <path d={`M300 ${y - 6} V${y + 6}`} stroke="var(--color-neon)" strokeWidth={3} strokeLinecap="round" />
                </g>
              ))}

              {/* Ground and pad */}
              <path d="M0 440 C 120 436, 220 444, 300 439 S 480 437, 550 441" fill="none" stroke="var(--color-chalk)" strokeOpacity={0.3} strokeWidth={1.6} />
              <g stroke="var(--color-chalk)" strokeOpacity={0.12} strokeWidth={1.2}>
                {Array.from({ length: 22 }, (_, i) => (
                  <path key={i} d={`M${12 + i * 25} 452 l-8 10`} />
                ))}
              </g>
              <path d="M214 441 L228 425 H322 L336 441 Z" fill="#161a22" stroke="var(--color-chalk)" strokeOpacity={0.35} strokeWidth={1.4} strokeLinejoin="round" />
              <path d="M240 433 H310" stroke="var(--color-neon)" strokeOpacity={0.5} strokeWidth={1.4} strokeDasharray="6 5" />

              {/* Callout lines */}
              <g className="hidden md:inline" fill="none" stroke="var(--color-chalk)" strokeOpacity={0.45} strokeWidth={1.3} strokeLinecap="round">
                <path d="M196 262 C 222 257, 238 262, 258 268" />
                <path d="M196 334 C 224 330, 240 336, 258 334" />
                <path d="M196 400 C 220 396, 236 402, 252 400" />
                <path d="M196 466 C 212 458, 226 444, 236 428" />
              </g>
              <g className="hidden md:inline" fill="var(--color-neon)">
                <circle cx="258" cy="268" r="2.6" />
                <circle cx="258" cy="334" r="2.6" />
                <circle cx="252" cy="400" r="2.6" />
                <circle cx="236" cy="428" r="2.6" />
              </g>
            </svg>

            {/* Callout labels */}
            {[
              { y: 262, k: "payload", v: `${stats.trophies} titles` },
              { y: 334, k: "crew", v: `${stats.crew} creators` },
              { y: 400, k: "fuel", v: `${stats.fuel} subs` },
              { y: 466, k: "stages", v: `${stats.stages} divisions` },
            ].map((c) => (
              <span
                key={c.k}
                className="hand absolute hidden -translate-y-1/2 text-right text-[clamp(1rem,1.5vw,1.4rem)] text-chalk/80 md:block"
                style={{ right: pct(550 - 190, 550), top: pct(c.y, 500) }}
                aria-hidden
              >
                {c.k} · <span className="text-neon">{c.v}</span>
              </span>
            ))}
            <span className="hand absolute -rotate-6 text-[clamp(1rem,1.6vw,1.5rem)] text-chalk/70" style={{ left: pct(226, 550), top: pct(118, 500) }} aria-hidden>
              next stop ↗
            </span>

            {/* Countdown and the hashtag */}
            <div className="pointer-events-none absolute inset-x-0 top-[14%] grid place-items-center" style={{ left: "-10%" }} aria-live="polite">
              <AnimatePresence mode="popLayout">
                {phase === "countdown" ? (
                  <motion.span
                    key={count}
                    className="font-display text-[clamp(4rem,9vw,7.5rem)] font-extrabold leading-none tracking-tighter text-chalk [text-shadow:0_0_40px_rgb(197_245_54/0.45)]"
                    initial={{ opacity: 0, scale: 1.8, filter: "blur(8px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.3 }}
                  >
                    {count}
                  </motion.span>
                ) : phase === "liftoff" ? (
                  <motion.span
                    key="go"
                    className="hand text-[clamp(2.6rem,5vw,4.2rem)] text-neon"
                    initial={{ opacity: 0, y: 20, rotate: -12, scale: 0.7 }}
                    animate={{ opacity: 1, y: 0, rotate: -5, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 14 }}
                  >
                    {HASHTAG}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Steam while idle, billowing smoke on liftoff */}
            <div className="pointer-events-none absolute" style={{ left: "50%", top: pct(436, 500) }} aria-hidden>
              {!away ? (
                <>
                  <span className="rk-steam absolute -left-8 -top-6 size-10 rounded-full bg-[radial-gradient(circle,rgb(244_241_230/0.45),transparent_70%)]" style={{ "--steam-x": "-22px" } as React.CSSProperties} />
                  <span className="rk-steam-2 absolute -top-6 left-0 size-12 rounded-full bg-[radial-gradient(circle,rgb(244_241_230/0.4),transparent_70%)]" style={{ "--steam-x": "24px" } as React.CSSProperties} />
                </>
              ) : null}
              <AnimatePresence>
                {phase === "countdown" || phase === "liftoff"
                  ? SMOKE.map((s, i) => (
                      <motion.span
                        key={i}
                        className="absolute rounded-full bg-[radial-gradient(circle,rgb(236_232_222/0.9)_0%,rgb(160_160_170/0.5)_45%,transparent_70%)]"
                        style={{ width: s.size, height: s.size, left: -s.size / 2, top: -s.size / 2 }}
                        initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                        animate={
                          phase === "liftoff"
                            ? { x: s.x * 1.6, y: s.y - 10, scale: 2.4, opacity: [0, 0.95, 0.7, 0] }
                            : { x: s.x * 0.25, y: s.y * 0.3, scale: 0.7, opacity: 0.55 }
                        }
                        exit={{ opacity: 0, transition: { duration: 0.6 } }}
                        transition={phase === "liftoff" ? { duration: 2.6, delay: s.delay, ease: [0.16, 1, 0.3, 1] } : { duration: 0.9, delay: s.delay }}
                      />
                    ))
                  : null}
              </AnimatePresence>
            </div>

            {/* The rocket on the pad */}
            <motion.div
              ref={rocketRef}
              className="absolute cursor-pointer"
              style={ROCKET}
              initial={false}
              animate={away ? { opacity: 0, y: -60 } : { opacity: 1, y: 0 }}
              transition={away ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 13 }}
              onClick={launch}
              onPointerEnter={() => setArmed(true)}
              onPointerLeave={() => setArmed(false)}
              data-cursor
            >
              <Rocket flame={flame} rumble={phase === "countdown"} />
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* In flight: a fixed copy of the rocket climbs the screen while the page scrolls up under it. */}
      {flight
        ? createPortal(
            <motion.div
              key={flight.key}
              className="pointer-events-none fixed z-[85]"
              style={{ left: flight.left, top: flight.top, width: flight.width, height: flight.height }}
              initial={{ y: 0, x: 0 }}
              animate={{ y: -(flight.top + flight.height + 500), x: [0, 3, -3, 6, 0] }}
              transition={{ y: { duration: 2.9, ease: [0.5, 0, 0.85, 0.45] }, x: { duration: 2.9 } }}
              aria-hidden
            >
              <motion.span
                className="absolute left-1/2 top-[73%] w-[7px] origin-top -translate-x-1/2 rounded-full bg-gradient-to-b from-[#ffc845] via-flame/60 to-transparent"
                style={{ height: "130vh" }}
                initial={{ scaleY: 0, opacity: 1 }}
                animate={{ scaleY: 1, opacity: [1, 1, 0.2] }}
                transition={{ duration: 2.9, ease: "easeIn" }}
              />
              <Rocket flame="full" rumble />
            </motion.div>,
            document.body,
          )
        : null}
    </section>
  );
}
