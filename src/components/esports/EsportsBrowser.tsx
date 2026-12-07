"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GameEmblem } from "@/components/brand/GameEmblem";
import { useGame } from "@/components/providers/GameProvider";
import { SketchStar } from "@/components/sketch/Doodles";
import { SketchFrame } from "@/components/sketch/SketchFrame";
import { DIVISIONS, FLAG, PLATFORMS, type Division } from "@/data/esports";
import { cn } from "@/lib/format";

const TILT = ["-rotate-[1.2deg]", "rotate-[0.9deg]", "-rotate-[0.5deg]", "rotate-[1.4deg]", "-rotate-[0.9deg]", "rotate-[0.4deg]"];

/** Accent text that stays readable on paper (darkened in light mode, as in the emblems). */
const ACCENT_TEXT = "text-[var(--div-accent)] light:text-[color:color-mix(in_oklab,var(--div-accent)_62%,#000)]";

function Dossier({ d, index, total, onStep }: { d: Division; index: number; total: number; onStep: (dir: 1 | -1) => void }) {
  return (
    <article className="card-solid relative !rounded-[1.8rem] p-6 md:p-8" style={{ "--div-accent": d.accent } as React.CSSProperties}>
      <SketchFrame radius={28} seed={`dossier-${d.id}`} className="text-chalk/25" />
      <span className="tape -top-3 left-14 -rotate-6" aria-hidden />
      <span className="tape -top-3 right-14 rotate-[5deg]" aria-hidden />
      <div
        className="pointer-events-none absolute -right-16 -top-16 size-72 rounded-full opacity-25 blur-3xl"
        style={{ background: d.accent }}
        aria-hidden
      />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={d.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
          className="relative"
        >
          {/* Header: emblem, game, team */}
          <div className="flex flex-wrap items-start gap-5 md:gap-7">
            <span
              className="grid size-24 shrink-0 place-items-center rounded-full bg-panel-2 text-chalk md:size-28"
              style={{ boxShadow: `inset 0 0 0 1px rgb(var(--fg) / 0.12), 0 22px 44px -22px ${d.accent}` }}
            >
              <GameEmblem game={d.id} accent={d.accent} className="size-[66%]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="label">
                {d.platform} · squad {String(index + 1).padStart(2, "0")} of {total}
              </p>
              <h3 className="mt-2 font-display text-[clamp(2.2rem,4.4vw,3.6rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-chalk">
                {d.game}
              </h3>
              {d.team ? <p className={cn("hand mt-1 text-3xl", ACCENT_TEXT)}>{d.team}</p> : null}
              {d.badges?.length ? (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {d.badges.map((b) => (
                    <span
                      key={b}
                      className={cn(
                        "chamfer px-2.5 py-1 font-hud text-[0.66rem] font-bold uppercase tracking-[0.1em] [--cut:5px]",
                        b === "EWC 2026" ? "bg-gold/15 text-gold" : "bg-chalk/[0.07] text-text/85",
                      )}
                    >
                      {b}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {d.highlight ? (
            <p className="mt-6 flex max-w-2xl gap-3 text-lg leading-relaxed text-text/85">
              <span className="mt-0.5 w-6 shrink-0 text-gold [--star-fill:var(--gold-fill)]">
                <SketchStar className="w-full" />
              </span>
              {d.highlight}
            </p>
          ) : null}

          {/* The line-up, as index cards pinned to the page */}
          <p className="kicker mt-6">
            <span className="kicker-num">{d.players.length}</span>
            <span className="kicker-rule" aria-hidden />
            Line-up
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {d.players.map((p, i) => (
              <li
                key={p.ign}
                title={p.name ? `${p.name} (${p.country})` : p.country}
                className={cn("card px-4 py-2.5 transition-transform duration-300 hover:rotate-0 hover:-translate-y-0.5", TILT[i % TILT.length])}
              >
                <p className="flex items-center gap-2 font-display text-lg font-bold leading-tight tracking-tight text-chalk">
                  <span aria-hidden className="text-base">
                    {FLAG[p.country] ?? "🏳️"}
                  </span>
                  <span className="truncate">{p.ign}</span>
                </p>
                <p className="mt-0.5 truncate text-xs text-mute">{p.name ?? p.country}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-chalk/15 pt-4">
            <p className="text-sm text-mute">
              {d.coach ? (
                <>
                  Coach · <span className="text-text/90">{d.coach}</span> ·{" "}
                </>
              ) : null}
              <span className="font-mono text-xs">roster as of {d.asOf}</span>
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => onStep(-1)} className="btn btn-ghost btn-sm" aria-label="Previous squad">
                ← Prev
              </button>
              <button type="button" onClick={() => onStep(1)} className="btn btn-primary btn-sm" aria-label="Next squad">
                Next →
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </article>
  );
}

/**
 * Squad select: a notebook index of every division, grouped by platform, beside one big dossier
 * for the picked squad (emblem, team, highlight, the line-up as index cards, coach). Arrows flip through.
 */
export function EsportsBrowser() {
  const [id, setId] = useState(DIVISIONS[0].id);
  const { sfx } = useGame();
  const strip = useRef<HTMLDivElement>(null);
  const index = Math.max(0, DIVISIONS.findIndex((d) => d.id === id));
  const current = DIVISIONS[index];

  const pick = (next: string) => {
    if (next === id) return;
    sfx("click");
    setId(next);
  };

  // Keep the picked squad visible in the phone strip (also when flipping with the arrows).
  useEffect(() => {
    const row = strip.current;
    const chip = row?.querySelector<HTMLElement>("[aria-pressed=\"true\"]");
    if (!row || !chip || row.offsetParent === null) return;
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.clientWidth) / 2, behavior: "smooth" });
  }, [id]);
  const step = (dir: 1 | -1) => pick(DIVISIONS[(index + dir + DIVISIONS.length) % DIVISIONS.length].id);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)] lg:gap-12">
      {/* Phones: one swipeable row of squads */}
      <div ref={strip} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden" role="group" aria-label="Divisions">
        {DIVISIONS.map((d) => (
          <button key={d.id} type="button" aria-pressed={d.id === id} onClick={() => pick(d.id)} className="chip shrink-0 !pl-1.5">
            <span className="grid size-6 place-items-center rounded-full bg-panel-2 text-chalk">
              <GameEmblem game={d.id} accent={d.accent} className="size-[70%]" animated={false} />
            </span>
            {d.game}
          </button>
        ))}
      </div>

      {/* Wide screens: the notebook index, grouped by platform */}
      <nav aria-label="Divisions" className="hidden lg:block">
        {PLATFORMS.map((platform) => {
          const list = DIVISIONS.filter((d) => d.platform === platform);
          if (!list.length) return null;
          return (
            <div key={platform} className="mb-5 last:mb-0">
              <p className="label mb-2 flex items-center gap-3">
                {platform}
                <span className="h-px flex-1 border-t border-dashed border-chalk/20" aria-hidden />
                <span className="font-mono text-mute">{list.length}</span>
              </p>
              <ul>
                {list.map((d) => {
                  const on = d.id === id;
                  return (
                    <li key={d.id}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => pick(d.id)}
                        className={cn(
                          "group relative flex w-full items-center gap-3 rounded-xl px-2.5 py-1.5 text-left transition-colors",
                          on ? "bg-chalk/[0.06]" : "hover:bg-chalk/[0.035]",
                        )}
                        style={{ "--div-accent": d.accent } as React.CSSProperties}
                      >
                        <span
                          className={cn(
                            "absolute inset-y-2 left-0 w-[3px] rounded-full bg-[var(--div-accent)] transition-opacity",
                            on ? "opacity-100" : "opacity-0",
                          )}
                          aria-hidden
                        />
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-panel-2 text-chalk shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.1)]">
                          <GameEmblem game={d.id} accent={d.accent} className="size-[64%]" animated={on} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={cn("block truncate font-display font-bold leading-tight tracking-tight", on ? "text-chalk" : "text-text/80 group-hover:text-chalk")}>
                            {d.game}
                          </span>
                          {d.team ? <span className={cn("hand block truncate text-lg leading-none", ACCENT_TEXT)}>{d.team}</span> : null}
                        </span>
                        {d.badges?.includes("EWC 2026") ? (
                          <span className="chamfer shrink-0 bg-gold/15 px-1.5 py-0.5 font-hud text-[0.58rem] font-bold uppercase tracking-[0.1em] text-gold [--cut:4px]">
                            EWC
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Dossier */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <Dossier d={current} index={index} total={DIVISIONS.length} onStep={step} />
      </div>
    </div>
  );
}
