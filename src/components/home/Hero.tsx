import Link from "next/link";
import { Starfield } from "@/components/fx/Starfield";
import { Mark } from "@/components/sketch/Doodles";
import { Avatar } from "@/components/ui/Avatar";
import type { CreatorLite } from "@/lib/types";
import { HeroLiveButton } from "./HeroLiveButton";
import { OrbitHero, type OrbitItem } from "./OrbitHero";

const TRAJECTORY = "M8 94 C 46 92, 104 70, 154 8";

/** A tiny rocket that keeps launching off the end of the headline. */
function HeadlineRocket() {
  return (
    <svg viewBox="0 0 160 100" className="pointer-events-none absolute bottom-[0.42em] left-[calc(100%-0.1em)] hidden h-[1.05em] w-[1.7em] overflow-visible sm:block" aria-hidden>
      <path d={TRAJECTORY} fill="none" stroke="var(--color-chalk)" strokeOpacity={0.35} strokeWidth={2} strokeDasharray="2 9" strokeLinecap="round" className="dash-flow" />
      <g className="motion-reduce:hidden">
        <animateMotion dur="3.8s" repeatCount="indefinite" rotate="auto" path={TRAJECTORY} keyPoints="0;1;1" keyTimes="0;0.72;1" calcMode="spline" keySplines="0.55 0 0.6 1;0 0 1 1" />
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.08;0.64;0.74;1" dur="3.8s" repeatCount="indefinite" />
        <g transform="rotate(90) scale(1.15)">
          <path d="M-3.6 10 C -2.6 16, -1 20, 0 24 C 1 20, 2.6 16, 3.6 10 Z" fill="#ffc845" className="flicker" />
          <path d="M-6 3 L-11 11.5 L-6 10 Z M6 3 L11 11.5 L6 10 Z" fill="var(--color-flame)" />
          <path d="M0 -14 C 5 -9, 6 -2, 6 6 L 6 10 L -6 10 L -6 6 C -6 -2, -5 -9, 0 -14 Z" fill="var(--color-day)" stroke="#07080b" strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M0 -14 C 2.6 -11.5, 4 -9, 4.8 -7 H -4.8 C -4 -9, -2.6 -11.5, 0 -14 Z" fill="var(--color-volt)" />
          <circle cx="0" cy="-1" r="2.4" fill="var(--color-soul)" />
        </g>
      </g>
    </svg>
  );
}

export function Hero({
  creatorCount,
  divisionCount,
  founders,
  orbit,
}: {
  creatorCount: number;
  divisionCount: number;
  founders: CreatorLite[];
  orbit: OrbitItem[];
}) {
  const names = founders.map((f) => f.name);
  const foundedBy = names.length > 1 ? `${names.slice(0, -1).join(", ")} & ${names.at(-1)}` : names[0];

  return (
    <section className="relative isolate overflow-x-clip">
      <Starfield density={0.55} className="-z-10 opacity-70 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />

      <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-4 pb-24 pt-10 sm:px-6 md:pt-14 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.06fr_0.94fr] lg:gap-6 lg:pb-16">
        <div className="relative z-10">
          {/* A plain notebook kicker, like the section headings: year, rule, news */}
          <Link href="/hall-of-fame" className="kicker group !items-baseline hover:!text-chalk">
            <span className="kicker-num shrink-0">2026</span>
            <span className="kicker-rule shrink-0 self-center" aria-hidden />
            <span className="min-w-0 leading-relaxed">
              <span className="bg-[linear-gradient(var(--color-neon),var(--color-neon))] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]">
                BGIS &amp; BMSD champions · PMGC Grand Finals
              </span>
              <span className="ml-2 inline-block transition-transform group-hover:translate-x-1" aria-hidden>
                →
              </span>
            </span>
          </Link>

          <h1 className="mt-8 font-display text-[clamp(3.2rem,8.6vw,7.3rem)] font-extrabold leading-[0.92] tracking-[-0.055em] text-chalk">
            Same roots.
            <br />
            <span className="relative inline-block">
              <Mark delay={0.7}>New heights.</Mark>
              <HeadlineRocket />
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-lg leading-relaxed text-text/70 md:text-xl">
            {creatorCount} creators, {divisionCount} esports divisions and a trophy cabinet that keeps growing. Watch who&apos;s live, back
            iQOO SouL, and wear the colours.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <HeroLiveButton />
            <Link href="/merch" className="btn btn-ghost">
              Shop the 2026 jersey
            </Link>
          </div>

          {founders.length ? (
            <div className="mt-11 flex items-center gap-4">
              <span className="flex -space-x-3">
                {founders.map((f) => (
                  <Avatar key={f.slug} src={f.avatar} name={f.name} size={42} />
                ))}
              </span>
              <p className="text-sm leading-snug text-mute">
                Founded by <span className="text-text/90">{foundedBy}</span>
                <br />
                Team SouL × 8Bit Creatives · Mumbai
              </p>
            </div>
          ) : null}
        </div>

        <OrbitHero items={orbit} />
      </div>

      <div className="label pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex" aria-hidden>
        <span className="relative block h-8 w-5 rounded-full border border-chalk/25">
          <span className="absolute left-1/2 top-1.5 h-1.5 w-0.5 -translate-x-1/2 animate-[nudge-y_1.6s_ease-in-out_infinite] rounded-full bg-neon" />
        </span>
        scroll
      </div>
    </section>
  );
}
