import { GameEmblem } from "@/components/brand/GameEmblem";
import { FLAG, type Division } from "@/data/esports";

export function DivisionCard({ d }: { d: Division }) {
  return (
    <article
      className="card-solid group relative h-full overflow-hidden !rounded-[1.4rem] p-5 transition-transform duration-300 hover:-translate-y-1"
      style={{ "--div-accent": d.accent } as React.CSSProperties}
    >
      <span className="absolute inset-x-0 top-0 h-[3px] bg-[var(--div-accent)]" aria-hidden />
      <span
        className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full opacity-10 blur-3xl transition-opacity duration-500 group-hover:opacity-35"
        style={{ background: d.accent }}
        aria-hidden
      />

      <div className="relative flex items-start gap-4">
        <span
          className="grid size-16 shrink-0 place-items-center rounded-2xl bg-ink text-chalk transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105"
          style={{ boxShadow: `inset 0 0 0 1px rgb(var(--fg) / 0.1), 0 14px 30px -16px ${d.accent}` }}
        >
          <GameEmblem game={d.id} accent={d.accent} className="size-[70%]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="label !text-[0.6rem]">{d.platform}</p>
          <h3 className="mt-1 font-display text-2xl font-extrabold leading-[0.98] tracking-[-0.03em] text-chalk">{d.game}</h3>
          {d.team ? (
            <p className="hand mt-1 text-xl text-[var(--div-accent)] light:text-[color:color-mix(in_oklab,var(--div-accent)_62%,#000)]">
              {d.team}
            </p>
          ) : null}
        </div>
        {d.badges?.length ? (
          <div className="flex flex-col items-end gap-1">
            {d.badges.map((b) => (
              <span key={b} className="whitespace-nowrap rounded-full bg-chalk/[0.06] px-2 py-0.5 font-mono text-[0.56rem] font-bold uppercase tracking-[0.12em] text-text/80">
                {b}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {d.highlight ? (
        <p className="relative mt-5 flex gap-2.5 text-sm leading-relaxed text-text/80">
          <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0 text-gold" fill="currentColor" aria-hidden>
            <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
          </svg>
          {d.highlight}
        </p>
      ) : null}

      <ul className="relative mt-4 flex flex-wrap gap-1.5">
        {d.players.map((p) => (
          <li
            key={p.ign}
            title={p.name ? `${p.name} (${p.country})` : p.country}
            className="flex items-center gap-1.5 rounded-full bg-chalk/[0.05] px-2.5 py-1 text-xs font-semibold text-text/90 transition-colors group-hover:bg-chalk/[0.08]"
          >
            <span aria-hidden>{FLAG[p.country] ?? "🏳️"}</span>
            {p.ign}
          </li>
        ))}
      </ul>

      <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-dashed border-chalk/10 pt-3 text-[0.7rem] text-mute">
        <span className="truncate">{d.coach ? `Coach · ${d.coach}` : `${d.players.length} player${d.players.length === 1 ? "" : "s"}`}</span>
        <span className="shrink-0 font-mono">as of {d.asOf}</span>
      </div>
    </article>
  );
}
