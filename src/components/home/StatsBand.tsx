import { StatCounter } from "@/components/fx/StatCounter";
import { RevealGroup, RevealItem } from "@/components/fx/Reveal";
import { Circle, Note } from "@/components/sketch/Doodles";
import { SketchFrame } from "@/components/sketch/SketchFrame";
import { cn } from "@/lib/format";

export interface Stat {
  value: number;
  label: string;
  format?: "plain" | "compact";
  suffix?: string;
  prefix?: string;
  note?: string;
}

/** A pencil line between two cells, a little wobbly. Stretches to the cell's height. */
function SketchRule({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 6 100" preserveAspectRatio="none" className={cn("pointer-events-none w-1.5 overflow-visible", className)} aria-hidden>
      <path d="M3 0 C 4.6 18, 1.5 36, 3.2 54 S 2 84, 3 100" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * The numbers, in one hand-framed strip: one row on wide screens, split by pencil rules.
 * The first one is the headline and gets circled.
 */
export function StatsBand({ stats }: { stats: Stat[] }) {
  return (
    <div className="card relative -rotate-[0.35deg]">
      <SketchFrame radius={22} seed="stats-strip" className="text-chalk/25" />
      <RevealGroup className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" stagger={0.08}>
        {stats.map((s, i) => {
          const lead = i === 0;
          return (
            <RevealItem key={s.label} className={cn("group relative p-5 md:p-7", lead && "col-span-2 sm:col-span-1")}>
              {i > 0 ? <SketchRule className="absolute inset-y-6 left-0 hidden -translate-x-1/2 text-chalk/20 lg:block" /> : null}
              <span className="block font-mono text-[0.62rem] text-mute">0{i + 1}</span>
              <p className="relative mt-7 inline-block font-display text-[clamp(2.4rem,3.4vw,3.3rem)] font-extrabold leading-none tracking-[-0.04em] text-chalk transition-colors group-hover:text-neon">
                <StatCounter value={s.value} format={s.format} suffix={s.suffix} prefix={s.prefix} />
                {lead ? <Circle className="absolute -inset-x-[16%] -inset-y-[30%] text-neon/80" delay={1.1} strokeWidth={2.2} /> : null}
              </p>
              <p className="mt-4 font-medium leading-snug text-text/85">{s.label}</p>
              {s.note ? <p className="mt-1 text-sm leading-snug text-mute">{s.note}</p> : null}
              {lead ? (
                <Note className="absolute right-4 top-3 text-xl md:right-5 md:top-4 md:text-[1.45rem]" rotate={6} delay={1.6}>
                  and counting!
                </Note>
              ) : null}
            </RevealItem>
          );
        })}
      </RevealGroup>
    </div>
  );
}
