import type { Metadata } from "next";
import { ESPORTS_AWARDS_WINS, FAME, FAME_YEARS, JERSEY_STARS, TITLE_COUNT } from "@/data/hall-of-fame";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCounter } from "@/components/fx/StatCounter";
import { RevealGroup, RevealItem } from "@/components/fx/Reveal";
import { FameTimeline } from "@/components/fame/FameTimeline";
import { SketchFrame } from "@/components/sketch/SketchFrame";

export const metadata: Metadata = {
  title: "Hall of Fame",
  description: "Every S8UL title, award and milestone since 2018, from PMIS 2019 to BGIS and BMSD 2026, with sources.",
};

export default function HallOfFamePage() {
  const span = FAME_YEARS.at(-1)! - FAME_YEARS[0];
  const cabinet = [
    { value: TITLE_COUNT, label: "Titles", tone: "text-gold", frame: "text-gold/40" },
    { value: ESPORTS_AWARDS_WINS, label: "Esports Awards wins", tone: "text-soul", frame: "text-soul/40" },
    { value: JERSEY_STARS.length, label: "Stars on the jersey", tone: "text-gold", frame: "text-gold/40" },
    { value: span, label: "Years of history", tone: "text-neon", frame: "text-neon/35" },
  ];

  return (
    <>
      <section className="relative mx-auto max-w-[1400px] overflow-x-clip px-4 pt-10 sm:px-6">
        <div
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgb(255_200_69/0.14),transparent_65%)] blur-2xl"
          aria-hidden
        />
        <PageHeader
          code="05"
          kicker="Trophy cabinet"
          title="Hall of Fame."
          mark="Fame."
          art="fame"
          subtitle="From Team SouL's first PUBG Mobile titles to the 2026 double. Every entry links to its source."
        />
        <RevealGroup className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4" stagger={0.08}>
          {cabinet.map((c, i) => (
            <RevealItem key={c.label}>
              <dl className={`card relative h-full p-6 ${i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]"}`}>
                <SketchFrame radius={20} seed={c.label} className={c.frame} />
                <dt className="label">{c.label}</dt>
                <dd className={`mt-3 font-display text-6xl font-extrabold tracking-[-0.04em] ${c.tone}`}>
                  <StatCounter value={c.value} />
                </dd>
              </dl>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="mx-auto mt-24 max-w-[1200px] overflow-x-clip px-4 sm:px-6">
        <FameTimeline entries={FAME} />
      </section>
    </>
  );
}
