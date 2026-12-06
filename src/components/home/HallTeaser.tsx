import Link from "next/link";
import { GameEmblem } from "@/components/brand/GameEmblem";
import { Reveal } from "@/components/fx/Reveal";
import { Mark, Note, SketchStar } from "@/components/sketch/Doodles";
import { SketchFrame } from "@/components/sketch/SketchFrame";
import type { FameEntry } from "@/data/hall-of-fame";

/** "Five stars. Five titles.": the jersey stars, sketched in one by one. */
export function HallTeaser({ stars, titleCount, awards }: { stars: FameEntry[]; titleCount: number; awards: number }) {
  return (
    <div className="card-solid relative overflow-hidden !rounded-[2rem] p-6 md:p-12">
      <SketchFrame radius={32} seed="hall" className="text-gold/35" />
      <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-[radial-gradient(circle,rgb(255_200_69/0.16),transparent_65%)] blur-2xl" aria-hidden />
      <div className="relative grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center">
        <div>
          <p className="kicker">
            <span className="kicker-num !text-gold">05</span>
            <span className="kicker-rule" aria-hidden />
            Hall of Fame
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.6rem,5.4vw,4.6rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-chalk">
            Five stars.
            <br />
            <Mark lineClassName="text-gold">Five titles.</Mark>
          </h2>
          <p className="mt-5 max-w-md text-text/65">
            The 2026 jersey wears its history above the crest. The full cabinet holds {titleCount} titles across every division, plus{" "}
            {awards} straight years as the Esports Awards Content Group of the Year.
          </p>
          <Link href="/hall-of-fame" className="btn btn-primary mt-7">
            Enter the Hall of Fame
          </Link>
        </div>

        <div className="relative">
          <Note className="absolute -top-10 right-0 text-2xl !text-gold" rotate={4} arrow="down" arrowClassName="h-10 w-7 -mb-9" delay={0.9}>
            stitched on the jersey
          </Note>
          <ol className="grid grid-cols-5 gap-2 md:gap-4">
            {stars.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.12} y={30} as="li">
                <div className="group flex flex-col items-center text-center">
                  <span className="relative grid aspect-square w-full place-items-center">
                    <span className="absolute inset-[12%] rounded-full bg-gold/10 blur-xl transition group-hover:bg-gold/30" aria-hidden />
                    <span className="relative w-[78%] text-gold [--star-fill:var(--gold-fill)] transition-transform duration-500 group-hover:rotate-[72deg] group-hover:scale-110">
                      <SketchStar delay={0.25 + i * 0.18} className="w-full drop-shadow-[0_0_14px_rgb(255_200_69/0.45)]" />
                    </span>
                  </span>
                  <span className="mt-2 font-display text-lg font-bold leading-none text-chalk md:text-2xl">{s.year}</span>
                  <span className="mt-1.5 text-[0.62rem] leading-tight text-mute md:text-xs">
                    {s.event.replace(/ 2019| 2022| 2026|Season 1/g, "").trim()}
                  </span>
                  {s.game ? (
                    <span className="mt-2 grid size-7 place-items-center rounded-full bg-chalk/[0.05] text-chalk/80 md:size-8" title={s.game}>
                      <GameEmblem game={s.game} accent="#ffc845" className="size-[70%]" animated={false} />
                    </span>
                  ) : null}
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
