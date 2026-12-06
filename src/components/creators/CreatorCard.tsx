"use client";

import Image from "next/image";
import Link from "next/link";
import { TiltCard } from "@/components/fx/TiltCard";
import { Avatar } from "@/components/ui/Avatar";
import { LiveBadge } from "@/components/ui/LiveBadge";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { HatchBar } from "@/components/sketch/HatchBar";
import { cn, formatCompact } from "@/lib/format";
import type { CreatorLite, LiveStream } from "@/lib/types";

export type RosterCreator = CreatorLite & { banner: string | null; realName?: string; lastUpload: string | null };

/** A trading card: circled rank, avatar, a hatched "power" bar (subscribers relative to the biggest channel), live ring. */
export function CreatorCard({ creator, rank, maxSubs, live }: { creator: RosterCreator; rank: number; maxSubs: number; live?: LiveStream }) {
  const power = creator.subscribers ? Math.max(0.04, creator.subscribers / maxSubs) : 0;
  const official = creator.tags.includes("official");
  const founder = creator.tags.includes("founder");

  return (
    <Link href={`/creators/${creator.slug}`} className="group block" aria-label={`${creator.name}${live ? ", live now" : ""}`}>
      <TiltCard
        className={cn(
          "card-solid overflow-hidden !rounded-[1.4rem] transition-shadow duration-300",
          live ? "shadow-[inset_0_0_0_1.5px_var(--color-live),0_24px_50px_-30px_var(--color-live)]" : "group-hover:shadow-[inset_0_0_0_1px_rgb(197_245_54/0.45),0_30px_60px_-40px_black]",
        )}
      >
        <div className="relative h-28 overflow-hidden">
          {creator.banner ? (
            <Image
              src={creator.banner}
              alt=""
              fill
              unoptimized
              sizes="400px"
              referrerPolicy="no-referrer"
              className="object-cover opacity-55 transition duration-700 group-hover:scale-110 group-hover:opacity-85"
            />
          ) : (
            <div className="hatch absolute inset-0 bg-[linear-gradient(135deg,#1b2433,#0d1016)] text-white/[0.04] light:bg-[linear-gradient(135deg,#e4dfd1,#f4f1e8)] light:text-black/[0.06]" />
          )}
          <span className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-panel" />
          {/* Circled rank */}
          <span className="absolute left-3 top-2.5 grid h-10 min-w-12 place-items-center px-1">
            <svg viewBox="0 0 60 40" className="absolute inset-0 size-full overflow-visible text-neon/80" aria-hidden>
              <path d="M44 5 C 30 1, 8 5, 5 18 C 2 32, 24 38, 40 35 C 56 32, 59 18, 50 10 C 44 5, 34 3, 24 5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
            </svg>
            <span className="relative font-display text-xl font-extrabold tracking-tight text-chalk">#{rank}</span>
          </span>
          {live ? <LiveBadge viewers={live.viewers} className="absolute right-3 top-3" /> : null}
        </div>

        <div className="relative -mt-10 px-4 pb-5">
          <Avatar src={creator.avatar} name={creator.name} size={68} live={Boolean(live)} />
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <p className="font-display text-[1.6rem] font-extrabold leading-none tracking-[-0.035em] text-chalk transition-colors group-hover:text-neon">{creator.name}</p>
            {official ? <span className="rounded-full bg-volt px-2 py-0.5 font-mono text-[0.55rem] font-bold uppercase tracking-[0.14em] text-night">Official</span> : null}
            {founder ? <span className="rounded-full bg-gold px-2 py-0.5 font-mono text-[0.55rem] font-bold uppercase tracking-[0.14em] text-ink">Founder</span> : null}
          </div>
          <p className="mt-1 truncate font-mono text-xs text-mute">@{creator.handle}</p>

          <div className="mt-5 flex items-end justify-between">
            <div>
              <p className="label !text-[0.58rem]">Subscribers</p>
              <p className="mt-1 font-display text-3xl font-bold leading-none tracking-tight text-chalk">{formatCompact(creator.subscribers)}</p>
            </div>
            <div className="text-right">
              <p className="label !text-[0.58rem]">Last upload</p>
              <p className="mt-1 text-xs text-text/80">{creator.lastUpload ? <TimeAgo iso={creator.lastUpload} /> : "—"}</p>
            </div>
          </div>
          <div className="mt-4" aria-hidden>
            <div className="mb-1.5 flex items-baseline justify-between">
              <span className="hand text-lg text-mute">power</span>
              <span className="font-mono text-[0.65rem] text-neon">{Math.round(power * 100)}</span>
            </div>
            <HatchBar value={power} className="text-neon" height={11} />
          </div>
        </div>
      </TiltCard>
    </Link>
  );
}
