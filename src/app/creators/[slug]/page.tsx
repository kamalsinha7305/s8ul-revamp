import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CREATORS, CREATOR_BY_SLUG, toLite, youtubeUrl } from "@/data/creators";
import { getCreatorsWithStats, getFeedsSafe } from "@/lib/youtube";
import { formatCompact } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { VideoGrid } from "@/components/media/VideoGrid";
import { CreatorStage } from "@/components/creators/CreatorStage";
import { Reveal } from "@/components/fx/Reveal";
import { Mark, Note } from "@/components/sketch/Doodles";
import { SketchFrame } from "@/components/sketch/SketchFrame";

export function generateStaticParams() {
  return CREATORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/creators/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = CREATOR_BY_SLUG.get(slug);
  if (!c) return { title: "Creator not found" };
  return { title: c.name, description: `${c.name} (@${c.handle}): live status, latest uploads and stats. Part of the S8UL creator roster.` };
}

export default function CreatorPage({ params }: PageProps<"/creators/[slug]">) {
  // The slug is read inside Suspense so the page shell (skeleton) is shared across creators
  // and navigations from the roster paint instantly.
  return (
    <Suspense fallback={<CreatorSkeleton />}>
      <CreatorProfile params={params} />
    </Suspense>
  );
}

function BackLink() {
  return (
    <Link href="/creators" className="group inline-flex items-center gap-1.5 text-sm text-mute hover:text-neon">
      <span className="transition-transform group-hover:-translate-x-0.5" aria-hidden>
        ←
      </span>
      Roster
    </Link>
  );
}

function CreatorSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading creator">
      <section className="relative isolate overflow-hidden">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 pb-10 pt-16 sm:px-6 md:flex-row md:items-end">
          <span className="skeleton size-[132px] shrink-0 rounded-full" />
          <div className="min-w-0 flex-1">
            <BackLink />
            <div className="skeleton mt-4 h-16 w-2/3 max-w-md rounded-2xl md:h-24" />
            <div className="skeleton mt-3 h-4 w-40 rounded-full" />
          </div>
          <div className="grid h-[96px] grid-cols-3 gap-3 md:min-w-[400px]">
            {[0, 1, 2].map((i) => (
              <span key={i} className="skeleton rounded-2xl" />
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto mt-10 grid max-w-[1400px] grid-cols-[minmax(0,1fr)] gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="card-solid grid aspect-video place-items-center !rounded-[1.6rem] p-2">
          <span className="hand text-2xl text-mute">
            loading the player card<span className="caret">_</span>
          </span>
        </div>
        <div className="space-y-4">
          <div className="skeleton h-12 rounded-2xl" />
          <div className="skeleton h-12 rounded-2xl" />
        </div>
      </section>
    </div>
  );
}

async function CreatorProfile({ params }: Pick<PageProps<"/creators/[slug]">, "params">) {
  const { slug } = await params;
  const base = CREATOR_BY_SLUG.get(slug);
  if (!base) notFound();

  const [creators, feeds] = await Promise.all([getCreatorsWithStats(), getFeedsSafe()]);
  const ranked = [...creators].sort((a, b) => (b.subscribers ?? 0) - (a.subscribers ?? 0));
  const creator = creators.find((c) => c.slug === slug) ?? base;
  const rank = ranked.findIndex((c) => c.slug === slug) + 1;
  const feed = feeds.byChannel[creator.channelId] ?? [];
  const longForm = feed.filter((v) => !v.isShort);
  const shorts = feed.filter((v) => v.isShort);
  const lite = toLite(creator);
  const others = ranked.filter((c) => c.slug !== slug).slice(0, 6);

  return (
    <>
      {/* Banner */}
      <section className="relative isolate overflow-hidden">
        {creator.banner ? (
          <Image src={creator.banner} alt="" fill unoptimized preload referrerPolicy="no-referrer" className="-z-20 object-cover opacity-35" />
        ) : null}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/30 via-ink/75 to-ink" aria-hidden />
        <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 pb-12 pt-16 sm:px-6 md:flex-row md:items-end">
          <div className="relative w-fit shrink-0">
            <Avatar src={creator.avatar} name={creator.name} size={132} priority />
            <span className="absolute -bottom-1 -right-1 grid size-12 rotate-[-8deg] place-items-center rounded-full bg-volt font-display text-base font-extrabold text-night shadow-lg">
              #{rank}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <BackLink />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {creator.tags.includes("official") ? (
                <span className="rounded-full bg-volt px-2.5 py-0.5 font-mono text-[0.6rem] font-bold uppercase tracking-[0.14em] text-night">Official channel</span>
              ) : null}
              {creator.tags.includes("founder") ? (
                <span className="rounded-full bg-gold px-2.5 py-0.5 font-mono text-[0.6rem] font-bold uppercase tracking-[0.14em] text-ink">Co-founder</span>
              ) : null}
            </div>
            <h1 className="mt-2 font-display text-6xl font-extrabold leading-[0.9] tracking-[-0.045em] text-chalk md:text-8xl">
              <Mark delay={0.4} className="!whitespace-normal">{creator.name}</Mark>
            </h1>
            <p className="mt-4 font-mono text-sm text-mute">
              @{creator.handle}
              {creator.realName ? ` · ${creator.realName}` : ""}
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-3 text-center md:min-w-[400px]">
            {[
              { k: "Subscribers", v: formatCompact(creator.subscribers) },
              { k: "Videos", v: formatCompact(creator.videos) },
              { k: "Network rank", v: `#${rank}` },
            ].map((s) => (
              <div key={s.k} className="card relative px-3 py-4 backdrop-blur">
                <SketchFrame radius={16} seed={s.k} className="text-chalk/15" />
                <dt className="label !text-[0.56rem]">{s.k}</dt>
                <dd className="mt-1 font-display text-3xl font-bold tracking-tight text-neon">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto mt-6 grid max-w-[1400px] grid-cols-[minmax(0,1fr)] gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <CreatorStage channelId={creator.channelId} latest={longForm[0] ?? feed[0] ?? null} name={creator.name} />
        <aside className="space-y-3">
          <a href={youtubeUrl(creator)} target="_blank" rel="noreferrer" className="btn btn-primary w-full justify-center">
            Subscribe on YouTube ↗
          </a>
          <a href={`${youtubeUrl(creator)}/streams`} target="_blank" rel="noreferrer" className="btn btn-ghost w-full justify-center">
            Past streams ↗
          </a>
          <div className="card relative mt-2 p-5 text-sm leading-relaxed text-text/65">
            <SketchFrame radius={20} seed="stage-note" className="text-neon/30" />
            Part of the S8UL creator network. The live player switches to {creator.name}&apos;s stream automatically when they go live.
          </div>
          <Note className="ml-2 mt-2 text-2xl" rotate={-3} arrow="left" arrowClassName="h-7 w-12 order-first" delay={0.8}>
            hit play!
          </Note>
        </aside>
      </section>

      <section className="mx-auto mt-20 max-w-[1400px] px-4 sm:px-6">
        <p className="kicker mb-6">
          <span className="kicker-num">{longForm.length}</span>
          <span className="kicker-rule" aria-hidden />
          Recent uploads
        </p>
        {longForm.length ? (
          <VideoGrid videos={longForm.slice(0, 12).map((v) => ({ ...v, creator: lite }))} showCreator={false} />
        ) : (
          <p className="text-mute">No recent uploads found.</p>
        )}
        {shorts.length ? (
          <>
            <p className="kicker mb-6 mt-16">
              <span className="kicker-num">{shorts.length}</span>
              <span className="kicker-rule" aria-hidden />
              Shorts
            </p>
            <VideoGrid videos={shorts.slice(0, 8).map((v) => ({ ...v, creator: lite }))} showCreator={false} />
          </>
        ) : null}
      </section>

      <section className="mx-auto mt-24 max-w-[1400px] px-4 sm:px-6">
        <p className="kicker mb-6">
          <span className="kicker-rule" aria-hidden />
          More from the roster
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {others.map((o, i) => (
            <Reveal key={o.slug} delay={i * 0.05}>
              <Link
                href={`/creators/${o.slug}`}
                className="card group flex flex-col items-center gap-2 p-4 text-center transition-transform duration-300 hover:-translate-y-1 hover:-rotate-1"
              >
                <Avatar src={o.avatar} name={o.name} size={56} />
                <span className="text-sm font-semibold text-text/90 group-hover:text-neon">{o.name}</span>
                <span className="font-mono text-xs text-mute">{formatCompact(o.subscribers)}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
