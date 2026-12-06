import { GameEmblem } from "@/components/brand/GameEmblem";

export interface MarqueeGame {
  id: string;
  game: string;
  accent: string;
}

/** Two tilted bands of every title S8UL plays, each with its animated emblem, scrolling in opposite directions. */
export function GameMarquee({ games }: { games: MarqueeGame[] }) {
  const half = Math.ceil(games.length / 2);
  const rows = [games.slice(0, half), games.slice(half)];

  const band = (list: MarqueeGame[], reverse: boolean, outline: boolean) => (
    <div className="flex overflow-hidden" aria-hidden>
      <div
        className="flex w-max shrink-0 animate-marquee items-center gap-10 whitespace-nowrap pr-10 hover:[animation-play-state:paused]"
        style={{ animationDirection: reverse ? "reverse" : "normal", "--marquee-duration": "55s" } as React.CSSProperties}
      >
        {[...list, ...list, ...list, ...list].map((g, i) => (
          <span key={i} className="group flex shrink-0 items-center gap-4">
            <span
              className="grid size-16 place-items-center rounded-2xl bg-panel-2 text-chalk shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.1)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 md:size-20"
              style={{ boxShadow: `inset 0 0 0 1px rgb(var(--fg) / 0.1), 0 14px 30px -18px ${g.accent}` }}
            >
              <GameEmblem game={g.id} accent={g.accent} className="size-[66%]" />
            </span>
            <span
              className={`font-display text-5xl font-extrabold tracking-[-0.045em] md:text-7xl ${outline ? "text-outline [--outline-fill:var(--color-ink-2)]" : "text-chalk/90"}`}
            >
              {g.game}
            </span>
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative -mx-8 -rotate-2 space-y-5 border-y border-chalk/10 bg-ink-2/80 py-8 backdrop-blur-sm">
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon/60 to-transparent" aria-hidden />
      {band(rows[0], false, false)}
      {band(rows[1], true, true)}
      <p className="sr-only">S8UL competes in: {games.map((g) => g.game).join(", ")}</p>
    </div>
  );
}
