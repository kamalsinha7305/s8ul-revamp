"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLive } from "@/components/providers/LiveProvider";
import { Countdown } from "@/components/ui/TimeAgo";
import { cn, formatCompact } from "@/lib/format";

/** How fast the strip moves, in pixels a second, however much it holds. */
const SPEED = 40;
/** The small angled label in front of a story: a headline's subject, a creator's name. */
const TAG = "shrink-0 font-hud text-[0.74rem] font-bold uppercase tracking-[0.06em]";

/** Scrolling "now playing" strip at the very top of every page. */
export function LiveTicker({ names, headlines }: { names: Record<string, string>; headlines: string[] }) {
  const { status, loading } = useLive();
  const live = status?.live ?? [];
  const next = status?.upcoming[0];

  // The strip starts moving once its width is known, so its speed doesn't depend on what it holds.
  const track = useRef<HTMLDivElement>(null);
  const [duration, setDuration] = useState(0);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setDuration(el.scrollWidth / 2 / SPEED));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const items: React.ReactNode[] = [];
  if (loading && !status) {
    items.push(
      <span key="scan" className="text-mute">
        Scanning {Object.keys(names).length} channels for live streams…
      </span>,
    );
  } else if (live.length) {
    for (const s of live) {
      items.push(
        <Link key={s.videoId} href={`/live?v=${s.videoId}`} className="inline-flex items-center gap-2.5 hover:text-neon">
          <span className="live-dot" aria-hidden />
          <b className={cn(TAG, "text-chalk")}>{names[s.channelId] ?? "Live"}</b>
          <span className="max-w-[40ch] truncate">{s.title}</span>
          {s.viewers ? <span className="font-semibold text-neon">{formatCompact(s.viewers)} watching</span> : null}
        </Link>,
      );
    }
  } else {
    items.push(
      <span key="none" className="text-mute">
        Nobody&apos;s live right now
      </span>,
    );
    if (next?.scheduledFor) {
      items.push(
        <Link key="next" href="/live" className="inline-flex items-center gap-2.5 hover:text-neon">
          <b className={cn(TAG, "text-neon")}>Next up</b>
          <b className="font-semibold text-chalk">{names[next.channelId] ?? "S8UL"}</b>
          <span className="max-w-[36ch] truncate">{next.title}</span>
          <span className="font-semibold tabular-nums text-neon">
            T-<Countdown iso={next.scheduledFor} />
          </span>
        </Link>,
      );
    }
  }
  // Headlines read "Subject · news": the subject becomes the tag.
  for (const h of headlines) {
    const [subject, ...news] = h.split(" · ");
    items.push(
      <span key={h} className="inline-flex items-baseline gap-2.5">
        {news.length ? <b className={cn(TAG, "text-neon")}>{subject}</b> : null}
        <span>{news.length ? news.join(" · ") : h}</span>
      </span>,
    );
  }

  // Content is duplicated so the marquee loops seamlessly.
  const row = (dup: boolean) => (
    <div className="flex shrink-0 items-center gap-6 pr-6" aria-hidden={dup || undefined}>
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-6">
          {it}
          <svg viewBox="0 0 24 24" className="size-2.5 shrink-0 text-neon/60" aria-hidden>
            <path d="M12 1 C 13 8, 16 11, 23 12 C 16 13, 13 16, 12 23 C 11 16, 8 13, 1 12 C 8 11, 11 8, 12 1 Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  );

  return (
    <div className="group relative flex h-9 items-center gap-2 overflow-hidden border-b border-edge bg-ink/85 pl-2 text-[0.8125rem] font-medium backdrop-blur-md">
      <div
        className={cn(
          "chamfer z-10 flex h-6 shrink-0 items-center gap-1.5 px-3 font-hud text-[0.72rem] font-bold uppercase tracking-[0.08em] [--cut:6px]",
          live.length ? "bg-live text-white" : "bg-volt text-night",
        )}
      >
        {live.length ? <span className="size-1.5 animate-pulse rounded-full bg-white" aria-hidden /> : null}
        {live.length ? `${live.length} live` : "S8UL feed"}
      </div>
      <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_24px,black_calc(100%_-_56px),transparent)]">
        <div
          ref={track}
          className={cn(
            "flex w-max",
            duration > 0 && "animate-marquee group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]",
          )}
          style={duration > 0 ? { animationDuration: `${duration}s` } : undefined}
        >
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  );
}
