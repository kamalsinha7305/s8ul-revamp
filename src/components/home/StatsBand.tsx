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

const TILT = ["-rotate-[0.6deg]", "rotate-[0.8deg]", "-rotate-[0.4deg]", "rotate-[0.5deg]", "-rotate-[0.7deg]"];

/** The numbers, on hand-framed cards. The first one is the headline and gets circled. */
export function StatsBand({ stats }: { stats: Stat[] }) {
  return (
    <RevealGroup className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4" stagger={0.08}>
      {stats.map((s, i) => {
        const lead = i === 0;
        return (
          <RevealItem key={s.label} className={cn(lead && "col-span-2 md:row-span-2")}>
            <div
              className={cn(
                "card group relative flex h-full flex-col justify-between overflow-hidden p-5 transition-transform duration-300 hover:-translate-y-1 hover:rotate-0 md:p-7",
                TILT[i % TILT.length],
                lead && "min-h-56 bg-[radial-gradient(circle_at_20%_10%,rgb(197_245_54/0.1),transparent_60%)]",
              )}
            >
              <SketchFrame radius={20} seed={s.label} className={lead ? "text-neon/45" : "text-chalk/18"} />
              <span className="font-mono text-[0.62rem] text-mute">0{i + 1}</span>
              <div className={cn(lead ? "mt-10" : "mt-6")}>
                <p
                  className={cn(
                    "relative inline-block font-display font-extrabold leading-none tracking-[-0.04em] text-chalk transition-colors group-hover:text-neon",
                    lead ? "text-[clamp(3.6rem,8vw,6.6rem)]" : "text-[clamp(2.4rem,4vw,3.4rem)]",
                  )}
                >
                  <StatCounter value={s.value} format={s.format} suffix={s.suffix} prefix={s.prefix} />
                  {lead ? <Circle className="absolute -inset-x-[14%] -inset-y-[22%] text-neon/80" delay={1.1} strokeWidth={2.2} /> : null}
                </p>
                <p className="mt-3 font-medium text-text/85">{s.label}</p>
                {s.note ? <p className="mt-1 text-sm text-mute">{s.note}</p> : null}
              </div>
              {lead ? (
                <Note className="absolute right-5 top-5 text-2xl md:right-8 md:top-7 md:text-[1.7rem]" rotate={6} delay={1.6}>
                  and counting!
                </Note>
              ) : null}
            </div>
          </RevealItem>
        );
      })}
    </RevealGroup>
  );
}
