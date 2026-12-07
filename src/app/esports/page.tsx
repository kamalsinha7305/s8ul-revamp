import type { Metadata } from "next";
import Link from "next/link";
import { DIVISIONS, ESPORTS_SOURCE } from "@/data/esports";
import { FAME } from "@/data/hall-of-fame";
import { PageHeader } from "@/components/ui/PageHeader";
import { EsportsBrowser } from "@/components/esports/EsportsBrowser";
import { RevealGroup, RevealItem } from "@/components/fx/Reveal";
import { GameEmblem } from "@/components/brand/GameEmblem";
import { Mark, Note } from "@/components/sketch/Doodles";
import { SketchFrame } from "@/components/sketch/SketchFrame";

export const metadata: Metadata = {
  title: "Esports",
  description: "Every S8UL esports division: iQOO SouL (BGMI), Pokémon UNITE, Honor of Kings, VALORANT, Apex Legends and more.",
};

/** The EWC line-up riding a slow carousel around the year. */
function EwcRing({ games }: { games: { id: string; game: string; accent: string }[] }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[320px]" aria-hidden>
      <div className="absolute inset-[6%] rounded-full border border-dashed border-gold/30" />
      <div className="absolute inset-[24%] rounded-full border border-gold/15" />
      <div className="absolute inset-[30%] rounded-full bg-[radial-gradient(circle,rgb(255_200_69/0.2),transparent_70%)] blur-xl" />
      <div className="absolute inset-0 grid place-items-center text-center">
        <span>
          <span className="block font-display text-4xl font-extrabold tracking-tight text-gold">EWC</span>
          <span className="hand block text-2xl text-chalk">2026</span>
        </span>
      </div>
      <div className="absolute inset-0 animate-[spin_48s_linear_infinite]">
        {games.map((g, i) => {
          const a = (i / games.length) * Math.PI * 2 - Math.PI / 2;
          return (
            <div
              key={g.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(50 + 44 * Math.cos(a)).toFixed(2)}%`, top: `${(50 + 44 * Math.sin(a)).toFixed(2)}%` }}
            >
              <span className="grid size-12 animate-[spin_48s_linear_infinite_reverse] place-items-center rounded-full bg-panel-2 text-chalk shadow-[inset_0_0_0_1px_rgb(255_200_69/0.35)] sm:size-14">
                <GameEmblem game={g.id} accent={g.accent} className="size-[64%]" />
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function EsportsPage() {
  const recent = FAME.filter((f) => f.kind === "title" && f.year >= 2025).reverse();
  const ewc = DIVISIONS.filter((d) => d.badges?.includes("EWC 2026"));

  return (
    <>
      <section className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6">
        <PageHeader
          code="04"
          kicker="Competitive"
          title="Esports."
          mark="Esports."
          art="esports"
          subtitle={`${DIVISIONS.length} divisions across mobile, PC, console and chess, led by iQOO SouL in BGMI.`}
        />

        {/* EWC banner */}
        <div className="card-solid relative overflow-hidden !rounded-[2rem] p-6 md:p-10">
          <SketchFrame radius={32} seed="ewc" className="text-gold/40" />
          <div className="pointer-events-none absolute -left-20 -top-24 size-96 rounded-full bg-[radial-gradient(circle,rgb(255_200_69/0.12),transparent_65%)] blur-2xl" aria-hidden />
          <div className="relative grid gap-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center">
            <div>
              <p className="kicker">
                <span className="kicker-num !text-gold">EWC</span>
                <span className="kicker-rule" aria-hidden />
                Club Partner Program
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.4rem,5vw,4.2rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-chalk">
                On the world stage <Mark lineClassName="text-gold">in 2026.</Mark>
              </h2>
              <p className="mt-5 max-w-lg leading-relaxed text-text/65">
                Selected for the Esports World Cup Foundation&apos;s Club Partner Program on 30 April 2026, with rosters across {ewc.length} titles.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {ewc.map((d) => (
                  <li key={d.id} className="rounded-full bg-gold/10 px-3 py-1.5 text-sm font-medium text-text/90 shadow-[inset_0_0_0_1px_rgb(255_200_69/0.3)]">
                    {d.game}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <EwcRing games={ewc.map(({ id, game, accent }) => ({ id, game, accent }))} />
              <Note className="absolute -top-4 right-0 hidden text-2xl !text-gold sm:inline-flex" rotate={6}>
                {ewc.length} titles!
              </Note>
            </div>
          </div>
        </div>
      </section>

      {/* Recent titles as scoreboard cards */}
      <section className="mx-auto mt-20 max-w-[1400px] px-4 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <p className="kicker">
            <span className="kicker-num">{recent.length}</span>
            <span className="kicker-rule" aria-hidden />
            Recent titles
          </p>
          <Link href="/hall-of-fame" className="text-sm text-mute hover:text-neon">
            Full Hall of Fame →
          </Link>
        </div>
        <RevealGroup className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 pt-2 sm:mx-0 sm:px-0">
          {recent.map((f, i) => (
            <RevealItem key={f.id} className="w-[280px] shrink-0 snap-start">
              <a
                href={f.source}
                target="_blank"
                rel="noreferrer"
                className={`card group block h-full p-5 transition-transform duration-300 hover:-translate-y-1 hover:rotate-0 ${i % 2 ? "rotate-[0.8deg]" : "-rotate-[0.8deg]"}`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/12 px-2 py-0.5 font-mono text-[0.62rem] font-bold uppercase tracking-[0.12em] text-gold">
                    <svg viewBox="0 0 24 24" className="size-3" fill="currentColor" aria-hidden>
                      <path d="M6 3h12v3h3v2a5 5 0 0 1-5 5h-.3A5 5 0 0 1 13 15.9V19h4v2H7v-2h4v-3.1A5 5 0 0 1 8.3 13H8a5 5 0 0 1-5-5V6h3V3Zm0 5H5a3 3 0 0 0 1 2.2V8Zm12 0v2.2A3 3 0 0 0 19 8h-1Z" />
                    </svg>
                    1st place
                  </span>
                  <span className="font-mono text-xs text-mute">{f.year}</span>
                </div>
                <p className="mt-4 font-display text-xl font-bold leading-tight tracking-tight text-chalk group-hover:text-neon">{f.event}</p>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-dashed border-chalk/10 pt-3 text-xs">
                  <span className="font-semibold text-neon">{f.team ?? "S8UL"}</span>
                  <span className="flex min-w-0 items-center gap-1.5 text-mute">
                    <span className="truncate">{f.game}</span>
                    <GameEmblem game={f.game} accent="#ffc845" className="size-5 shrink-0 text-chalk/80" animated={false} />
                  </span>
                </div>
              </a>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="mx-auto mt-20 max-w-[1400px] px-4 sm:px-6">
        <p className="kicker mb-6">
          <span className="kicker-num">{DIVISIONS.length}</span>
          <span className="kicker-rule" aria-hidden />
          Squad select
        </p>
        <EsportsBrowser />
        <p className="mt-8 text-xs text-mute">
          Rosters from{" "}
          <a href={ESPORTS_SOURCE} target="_blank" rel="noreferrer" className="underline decoration-dotted hover:text-neon">
            Wikipedia
          </a>
          . Rosters change often, so each squad shows its date.
        </p>
      </section>
    </>
  );
}
