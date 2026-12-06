"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion, useInView, useScroll, useSpring } from "motion/react";
import { fireConfetti } from "@/components/fx/Confetti";
import { useGame } from "@/components/providers/GameProvider";
import { GameEmblem } from "@/components/brand/GameEmblem";
import { Rocket } from "@/components/brand/Rocket";
import { Circle } from "@/components/sketch/Doodles";
import { SketchFrame } from "@/components/sketch/SketchFrame";
import type { FameEntry, FameKind } from "@/data/hall-of-fame";
import { cn } from "@/lib/format";
import { mulberry32, roughVLine } from "@/lib/sketch";

const KIND: Record<FameKind, { label: string; color: string; frame: string; node: string }> = {
  title: { label: "Titles", color: "text-gold", frame: "text-gold/45", node: "bg-gold text-ink" },
  award: { label: "Awards", color: "text-soul", frame: "text-soul/40", node: "bg-soul text-white" },
  milestone: { label: "Milestones", color: "text-neon", frame: "text-neon/35", node: "bg-volt text-night" },
};

function KindIcon({ kind, className }: { kind: FameKind; className?: string }) {
  if (kind === "title") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M6 3h12v3h3v2a5 5 0 0 1-5 5h-.3A5 5 0 0 1 13 15.9V19h4v2H7v-2h4v-3.1A5 5 0 0 1 8.3 13H8a5 5 0 0 1-5-5V6h3V3Zm0 5H5a3 3 0 0 0 1 2.2V8Zm12 0v2.2A3 3 0 0 0 19 8h-1Z" />
      </svg>
    );
  }
  if (kind === "award") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d="M12 1 C 13 8, 16 11, 23 12 C 16 13, 13 16, 12 23 C 11 16, 8 13, 1 12 C 8 11, 11 8, 12 1 Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
    </svg>
  );
}

function EntryCard({ e, side }: { e: FameEntry; side: "left" | "right" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const k = KIND[e.kind];

  // A small burst for the five titles stitched onto the jersey.
  useEffect(() => {
    if (!inView || !e.jerseyStar || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    fireConfetti({ x: r.left + r.width / 2, y: r.top + 20, count: 36, spread: 45 });
  }, [inView, e.jerseyStar]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: side === "left" ? -40 : 40, rotate: side === "left" ? -2.5 : 2.5 }}
      whileInView={{ opacity: 1, x: 0, rotate: side === "left" ? -0.6 : 0.6 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ type: "spring", stiffness: 140, damping: 18 }}
    >
      <a
        href={e.source}
        target="_blank"
        rel="noreferrer"
        className={cn(
          "group relative block overflow-hidden p-5 transition-transform duration-300 hover:-translate-y-1 md:p-6",
          e.kind === "title" ? "card-solid bg-[radial-gradient(circle_at_100%_0%,rgb(255_200_69/0.12),transparent_55%)]" : "card",
        )}
      >
        <SketchFrame radius={20} seed={e.id} className={k.frame} />
        <div className="relative flex items-center justify-between gap-3">
          <span className={cn("flex items-center gap-2 font-mono text-[0.66rem] font-bold uppercase tracking-[0.16em]", k.color)}>
            <KindIcon kind={e.kind} className="size-3.5" />
            {e.title}
          </span>
          {e.jerseyStar ? (
            <motion.span
              className="rounded-md border-2 border-dashed border-gold px-2 py-0.5 font-mono text-[0.58rem] font-bold uppercase tracking-[0.14em] text-gold"
              initial={{ opacity: 0, scale: 1.8, rotate: -18 }}
              whileInView={{ opacity: 1, scale: 1, rotate: -7 }}
              viewport={{ once: true, amount: 1 }}
              transition={{ delay: 0.35, type: "spring", stiffness: 400, damping: 16 }}
            >
              ★ On the jersey
            </motion.span>
          ) : null}
        </div>
        <p className="relative mt-3 font-display text-2xl font-extrabold leading-[1.05] tracking-[-0.03em] text-chalk md:text-[1.75rem]">
          {e.event}
        </p>
        {e.detail ? <p className="relative mt-2 text-sm text-text/60">{e.detail}</p> : null}
        <div className="relative mt-4 flex flex-wrap items-center gap-2 text-xs">
          {e.game ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-chalk/[0.05] py-0.5 pl-1 pr-2.5 text-text/80">
              <span className="grid size-5 place-items-center rounded-full bg-ink text-chalk/90">
                <GameEmblem game={e.game} accent="#ffc845" className="size-[80%]" animated={false} />
              </span>
              {e.game}
            </span>
          ) : null}
          {e.team ? <span className="rounded-full bg-neon/10 px-2.5 py-0.5 font-semibold text-neon">{e.team}</span> : null}
          <span className="ml-auto text-chalk/30 transition-colors group-hover:text-neon">Source ↗</span>
        </div>
      </a>
    </motion.div>
  );
}

/** The wobbly pen line down the middle; it inks itself in as you scroll. */
function Spine({ target }: { target: React.RefObject<HTMLDivElement | null> }) {
  const [h, setH] = useState(0);
  const gid = useId().replace(/:/g, "");
  const { scrollYProgress } = useScroll({ target, offset: ["start 70%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setH(Math.round(entry.contentRect.height)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [target]);

  const d = useMemo(() => (h > 0 ? roughVLine(h, 12, mulberry32(2018), 4, 120) : ""), [h]);

  return (
    <svg
      className="pointer-events-none absolute left-4 top-0 w-6 -translate-x-1/2 overflow-visible md:left-1/2"
      style={{ height: h || "100%" }}
      viewBox={`0 0 24 ${Math.max(h, 1)}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={`spine-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-neon)" />
          <stop offset="55%" stopColor="var(--color-gold)" />
          <stop offset="100%" stopColor="var(--color-soul)" />
        </linearGradient>
      </defs>
      {d ? (
        <>
          <path d={d} fill="none" stroke="rgb(var(--fg) / 0.1)" strokeWidth={2} strokeLinecap="round" />
          <motion.path d={d} fill="none" stroke={`url(#spine-${gid})`} strokeWidth={3} strokeLinecap="round" style={{ pathLength: progress }} />
        </>
      ) : null}
    </svg>
  );
}

export function FameTimeline({ entries }: { entries: FameEntry[] }) {
  const [kind, setKind] = useState<FameKind | "all">("all");
  const track = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const reachedEnd = useInView(end, { once: true });
  const { unlock } = useGame();

  useEffect(() => {
    if (reachedEnd) unlock("historian");
  }, [reachedEnd, unlock]);

  // Group by year; cards alternate sides down the whole timeline.
  const years = useMemo(() => {
    const list = entries.filter((e) => kind === "all" || e.kind === kind).sort((a, b) => a.year - b.year);
    const map = new Map<number, { e: FameEntry; side: "left" | "right" }[]>();
    list.forEach((e, i) => map.set(e.year, [...(map.get(e.year) ?? []), { e, side: i % 2 === 0 ? "left" : "right" }]));
    return [...map.entries()];
  }, [entries, kind]);

  return (
    <div>
      <div className="mb-14 flex flex-wrap justify-center gap-2">
        {(["all", "title", "award", "milestone"] as const).map((k) => (
          <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k} className="chip">
            {k === "all" ? null : <KindIcon kind={k} className="size-3.5" />}
            {k === "all" ? "Everything" : KIND[k].label}
            <span className="chip-count">{k === "all" ? entries.length : entries.filter((e) => e.kind === k).length}</span>
          </button>
        ))}
      </div>

      <div ref={track} className="relative">
        <Spine target={track} />

        <div className="space-y-24">
          {years.map(([year, list]) => (
            <section key={year} aria-label={String(year)} className="relative">
              <div className="relative z-10 mb-10 flex justify-start pl-10 md:justify-center md:pl-0">
                <motion.span
                  initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
                  whileInView={{ scale: 1, opacity: 1, rotate: -3 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 260, damping: 16 }}
                  className="relative bg-ink px-5 py-1 font-display text-6xl font-extrabold leading-none tracking-[-0.05em] text-chalk md:text-7xl"
                >
                  {year}
                  <Circle className="absolute -inset-x-3 -inset-y-4 text-neon/60" delay={0.2} strokeWidth={2} />
                </motion.span>
              </div>
              <div className="space-y-8">
                {list.map(({ e, side }) => (
                  <div key={e.id} className="relative grid items-center md:grid-cols-2 md:gap-20">
                    {/* Node on the spine */}
                    <motion.span
                      className={cn("absolute left-4 top-6 z-10 grid size-8 -translate-x-1/2 place-items-center rounded-full shadow-[0_0_0_5px_var(--color-ink)] md:left-1/2", KIND[e.kind].node)}
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true, amount: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 18 }}
                      aria-hidden
                    >
                      <KindIcon kind={e.kind} className="size-4" />
                    </motion.span>
                    <div className={cn("pl-12 md:pl-0", side === "right" && "md:col-start-2")}>
                      <EntryCard e={e} side={side} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <div ref={end} className="relative mt-28 text-center">
        <div className="mx-auto mb-6 w-10 rotate-12" aria-hidden>
          <div className="rk-hover">
            <Rocket flame="idle" />
          </div>
        </div>
        <p className="hand text-3xl text-neon">to be continued…</p>
        <p className="mt-3 font-display text-5xl font-extrabold tracking-[-0.045em] text-chalk md:text-7xl">
          Next chapter: <span className="text-neon">loading</span>
          <span className="caret text-neon">_</span>
        </p>
      </div>
    </div>
  );
}
