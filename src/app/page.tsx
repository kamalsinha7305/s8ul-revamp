import Image from "next/image";
import Link from "next/link";
import { CREATOR_BY_CHANNEL, toLite } from "@/data/creators";
import { DIVISIONS } from "@/data/esports";
import { ESPORTS_AWARDS_WINS, JERSEY_STARS, TITLE_COUNT } from "@/data/hall-of-fame";
import { getCreatorsWithStats, getFeedsSafe, latestAcross } from "@/lib/youtube";
import { getShop } from "@/lib/shop";
import { formatINR } from "@/lib/format";
import { Hero } from "@/components/home/Hero";
import { LiveNowStrip } from "@/components/home/LiveNowStrip";
import { StatsBand } from "@/components/home/StatsBand";
import { Playbook } from "@/components/home/Playbook";
import { GameMarquee } from "@/components/home/GameMarquee";
import { HallTeaser } from "@/components/home/HallTeaser";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VideoGrid } from "@/components/media/VideoGrid";
import { Reveal } from "@/components/fx/Reveal";
import { TiltCard } from "@/components/fx/TiltCard";
import { Circle, Note, Sparkle } from "@/components/sketch/Doodles";
import { SketchFrame } from "@/components/sketch/SketchFrame";
import { Rocket } from "@/components/brand/Rocket";

export default async function Home() {
  const [creators, feeds, shop] = await Promise.all([getCreatorsWithStats(), getFeedsSafe(), getShop()]);
  const totalSubs = creators.reduce((sum, c) => sum + (c.subscribers ?? 0), 0);
  const latest = latestAcross(feeds, { limit: 8, perChannel: 1 }).map((v) => {
    const c = CREATOR_BY_CHANNEL.get(v.channelId);
    return { ...v, creator: c ? toLite(c) : undefined };
  });
  const jersey = shop.products.find((p) => /jersey/i.test(p.title)) ?? shop.products[0];
  const lite = creators.map(toLite);
  const founders = lite.filter((c) => c.tags.includes("founder"));
  const games = DIVISIONS.map(({ id, game, accent }) => ({ id, game, accent }));
  const jerseyPrice = jersey ? (jersey.minPrice === jersey.maxPrice ? formatINR(jersey.minPrice) : `From ${formatINR(jersey.minPrice)}`) : "";

  return (
    <>
      <Hero creatorCount={creators.length} divisionCount={DIVISIONS.length} founders={founders} orbit={games} />

      <section className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6">
        <SectionHeading
          code="01"
          kicker="On air"
          title="Live now."
          mark="Live now."
          action={
            <Link href="/live" className="btn btn-ghost">
              Open live hub <span aria-hidden>→</span>
            </Link>
          }
        />
        <LiveNowStrip creators={lite} />
      </section>

      <section className="mx-auto mt-24 max-w-[1400px] px-4 sm:px-6">
        <StatsBand
          stats={[
            { value: totalSubs, format: "compact", suffix: "+", label: "Combined subscribers", note: "Across all S8UL creator channels" },
            { value: creators.length, label: "Creators" },
            { value: DIVISIONS.length, label: "Esports divisions" },
            { value: TITLE_COUNT, label: "Titles in the cabinet" },
            { value: ESPORTS_AWARDS_WINS, suffix: "×", label: "Content Group of the Year" },
          ]}
        />
      </section>

      <section className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
        <SectionHeading
          code="02"
          kicker="The playbook"
          title="Six ways in."
          mark="ways in."
          subtitle="Everything S8UL, in one place. Here's the tour."
        />
        <Playbook
          data={{
            creatorCount: creators.length,
            creators: [...lite].filter((c) => !c.tags.includes("official")).sort((a, b) => (b.subscribers ?? 0) - (a.subscribers ?? 0)).slice(0, 4),
            videos: latestAcross(feeds, { limit: 3, perChannel: 1 }).map((v) => ({ videoId: v.videoId, title: v.title, thumbnail: v.thumbnail })),
            divisions: games,
            stars: JERSEY_STARS.map((s) => ({ id: s.id, year: s.year, event: s.event })),
            jersey: jersey?.images[0] ? { src: jersey.images[0].src, alt: jersey.images[0].alt || jersey.title, price: jerseyPrice } : null,
          }}
        />
      </section>

      <section className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
        <SectionHeading
          code="03"
          kicker="Fresh drops"
          title="Latest uploads."
          mark="uploads."
          subtitle="The newest videos from across the network."
          action={
            <Link href="/videos" className="btn btn-ghost">
              Open the vault <span aria-hidden>→</span>
            </Link>
          }
        />
        {latest.length ? (
          <VideoGrid videos={latest} />
        ) : (
          <p className="card p-8 text-mute">Couldn&apos;t reach YouTube just now. The vault will refill on the next refresh.</p>
        )}
      </section>

      {/* The band is rotated and wider than the screen; clip it sideways so the page never scrolls horizontally. */}
      <section className="mt-36 overflow-x-clip py-6">
        <GameMarquee games={games} />
      </section>

      {jersey ? (
        <section className="mx-auto mt-36 max-w-[1400px] px-4 sm:px-6">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <Reveal className="relative">
              <span className="tape -top-3 left-10 -rotate-6" aria-hidden />
              <span className="tape -bottom-3 right-12 rotate-[8deg]" aria-hidden />
              <TiltCard className="card-solid !rounded-[2rem] bg-[radial-gradient(circle_at_50%_32%,#1b2433,#0b0e14_72%)] light:bg-[radial-gradient(circle_at_50%_32%,#ffffff,#e6e1d4_72%)]">
                <div className="relative aspect-square">
                  <Image
                    src={jersey.images[0]?.src ?? ""}
                    alt={jersey.images[0]?.alt ?? jersey.title}
                    fill
                    sizes="(min-width: 1024px) 45vw, 90vw"
                    className="object-contain p-10 drop-shadow-[0_30px_40px_var(--shade-soft)]"
                  />
                  <span className="label absolute left-6 top-6">Official kit · 2026</span>
                </div>
              </TiltCard>
              <Note className="absolute -bottom-12 left-6 text-2xl md:text-[1.7rem]" rotate={-5} arrow="up-right" arrowClassName="h-10 w-16 -mb-1" delay={0.6}>
                five stars above the crest
              </Note>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="kicker">
                <span className="kicker-num">06</span>
                <span className="kicker-rule" aria-hidden />
                The armory
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.6rem,5.6vw,4.8rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-chalk">
                {jersey.title}
              </h2>
              <p className="hand mt-3 text-3xl text-soul">{jersey.subtitle}</p>
              <p className="mt-5 max-w-lg leading-relaxed text-text/65">{jersey.description[0]}</p>
              <p className="relative mt-8 inline-block font-display text-5xl font-extrabold tracking-tight text-neon">
                {jerseyPrice}
                <Circle className="absolute -inset-x-6 -inset-y-3 text-neon/60" delay={0.8} strokeWidth={2} />
              </p>
              <p className="mt-5 text-sm text-mute">
                Sizes {jersey.variants[0]?.size}–{jersey.variants.at(-1)?.size} ·{" "}
                {shop.source === "live" ? "Live price from s8ul.club" : "Price from s8ul.club"}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/merch" className="btn btn-primary">
                  Choose your size
                </Link>
                <a href={jersey.url} target="_blank" rel="noreferrer" className="btn btn-ghost">
                  View on s8ul.club ↗
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      <section className="mx-auto mt-36 max-w-[1400px] px-4 sm:px-6">
        <Reveal>
          <HallTeaser stars={JERSEY_STARS} titleCount={TITLE_COUNT} awards={ESPORTS_AWARDS_WINS} />
        </Reveal>
      </section>

      <section className="mx-auto mt-32 max-w-[1400px] px-4 sm:px-6">
        <Reveal className="card relative overflow-hidden !rounded-[2rem] px-6 py-16 text-center md:px-16 md:py-24">
          <SketchFrame radius={32} seed="join" className="text-neon/40" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_100%,rgb(197_245_54/0.1),transparent_70%)]" aria-hidden />
          <Sparkle className="absolute left-[12%] top-[22%] size-5 text-neon" />
          <Sparkle className="absolute right-[16%] top-[30%] size-3 text-chalk" delay={0.8} />
          <Sparkle className="absolute bottom-[24%] left-[22%] size-3 text-soul" delay={1.4} />
          <div className="pointer-events-none absolute -right-2 bottom-6 hidden w-14 rotate-[28deg] md:block" aria-hidden>
            <div className="rk-hover">
              <Rocket flame="idle" />
            </div>
          </div>
          <p className="hand relative text-3xl text-neon">player two, ready?</p>
          <h2 className="relative mt-3 font-display text-[clamp(3rem,8vw,6.8rem)] font-extrabold leading-[0.9] tracking-[-0.05em] text-chalk">
            Join the squad.
          </h2>
          <p className="relative mx-auto mt-5 max-w-xl text-text/65">
            Follow the creators, back the teams and turn on the sound for the full experience. And try the Konami code.
          </p>
          <div className="relative mt-9 flex flex-wrap justify-center gap-3">
            <a href="https://www.youtube.com/@S8ULGG" target="_blank" rel="noreferrer" className="btn btn-primary">
              Subscribe on YouTube ↗
            </a>
            <Link href="/creators" className="btn btn-ghost">
              Meet the creators
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
