"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useLive } from "@/components/providers/LiveProvider";
import { Avatar } from "@/components/ui/Avatar";
import { LiveBadge } from "@/components/ui/LiveBadge";
import { Countdown } from "@/components/ui/TimeAgo";
import { Circle } from "@/components/sketch/Doodles";
import { SketchFrame } from "@/components/sketch/SketchFrame";
import type { CreatorLite } from "@/lib/types";

/** A radar sweeping for streams, with the channels as blips. */
function Radar() {
  return (
    <span className="relative grid size-28 shrink-0 place-items-center rounded-full bg-neon/[0.03] sm:size-32" aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        {[48, 34, 20].map((r) => (
          <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="var(--color-chalk)" strokeOpacity={0.14} strokeWidth={0.8} />
        ))}
        <path d="M50 2 V98 M2 50 H98" stroke="var(--color-chalk)" strokeOpacity={0.08} strokeWidth={0.8} />
      </svg>
      <span className="sweep absolute inset-[2%] rounded-full bg-[conic-gradient(from_0deg,rgb(197_245_54/0.45),rgb(197_245_54/0.06)_22%,transparent_30%)]" />
      {[
        [26, 34, 0],
        [70, 28, 0.9],
        [62, 72, 1.8],
        [32, 66, 2.5],
      ].map(([x, y, d]) => (
        <span key={`${x}-${y}`} className="absolute size-1.5" style={{ left: `${x}%`, top: `${y}%` }}>
          <span className="absolute inset-0 animate-ping rounded-full bg-neon/70" style={{ animationDelay: `${d}s`, animationDuration: "3.2s" }} />
          <span className="absolute inset-0 rounded-full bg-neon/80" />
        </span>
      ))}
      <span className="relative font-mono text-[0.62rem] font-bold uppercase tracking-widest text-neon">scan</span>
    </span>
  );
}

/** Home-page strip: who is live right now, or what's coming up next. */
export function LiveNowStrip({ creators }: { creators: CreatorLite[] }) {
  const { status, loading } = useLive();
  const byId = new Map(creators.map((c) => [c.channelId, c]));
  const live = status?.live ?? [];
  const upcoming = status?.upcoming ?? [];

  if (loading && !status) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton aspect-video rounded-2xl" />
        ))}
      </div>
    );
  }

  if (live.length === 0) {
    const next = upcoming[0];
    const nextCreator = next ? byId.get(next.channelId) : undefined;
    return (
      <div className="card relative flex flex-col gap-8 overflow-hidden p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <SketchFrame radius={20} seed="offline" className="text-chalk/20" />
        <div className="flex items-center gap-6">
          <Radar />
          <div>
            <p className="font-display text-2xl font-bold tracking-tight text-chalk md:text-3xl">Nobody&apos;s live right now</p>
            <p className="mt-1.5 max-w-lg text-text/60">
              We check all {creators.length} channels every couple of minutes. You&apos;ll get a pop-up the moment someone goes live.
            </p>
          </div>
        </div>
        {next?.scheduledFor ? (
          <Link href="/live" className="group relative flex items-center gap-4 rounded-2xl bg-chalk/[0.04] p-3 pr-6 transition hover:bg-chalk/[0.07]">
            <Avatar src={nextCreator?.avatar ?? null} name={nextCreator?.name ?? "S8UL"} size={48} />
            <span>
              <span className="hand block text-xl text-neon">next up · {nextCreator?.name}</span>
              <span className="relative inline-block font-display text-3xl font-bold tabular-nums text-chalk">
                T-<Countdown iso={next.scheduledFor} />
                <Circle className="absolute -inset-x-4 -inset-y-2.5 text-neon/70" delay={0.4} strokeWidth={2} />
              </span>
            </span>
          </Link>
        ) : (
          <Link href="/videos" className="btn btn-ghost">
            Catch up on latest uploads
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
      {live.slice(0, 8).map((s, i) => {
        const c = byId.get(s.channelId);
        return (
          <motion.div
            key={s.videoId}
            className="w-[78vw] shrink-0 snap-start sm:w-auto"
            initial={{ opacity: 0, y: 20, rotate: i % 2 ? 1.5 : -1.5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, type: "spring", stiffness: 220, damping: 22 }}
          >
            <Link href={`/live?v=${s.videoId}`} className="group block">
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-panel shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.08)]">
                <Image src={s.thumbnail} alt="" fill unoptimized className="object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <LiveBadge viewers={s.viewers} className="absolute left-3 top-3" />
                <span className="absolute bottom-3 left-3 right-3 flex items-center gap-2">
                  <Avatar src={c?.avatar ?? null} name={c?.name ?? "S8UL"} size={30} live />
                  <span className="truncate font-display text-base font-bold tracking-tight text-day">{c?.name}</span>
                </span>
                <span className="absolute inset-0 rounded-2xl shadow-[inset_0_0_0_2px_var(--color-live)] opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <p className="mt-2.5 line-clamp-1 text-sm text-text/60 transition-colors group-hover:text-neon">{s.title}</p>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
