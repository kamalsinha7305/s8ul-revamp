"use client";

import Link from "next/link";
import { useLive } from "@/components/providers/LiveProvider";
import { Countdown } from "@/components/ui/TimeAgo";
import { formatCompact } from "@/lib/format";

/** Scrolling "now playing" strip at the very top of every page. */
export function LiveTicker({ names, headlines }: { names: Record<string, string>; headlines: string[] }) {
  const { status, loading } = useLive();
  const live = status?.live ?? [];
  const next = status?.upcoming[0];

  const items: React.ReactNode[] = [];
  if (loading && !status) {
    items.push(<span key="scan">Scanning {Object.keys(names).length} channels for live streams…</span>);
  } else if (live.length) {
    for (const s of live) {
      items.push(
        <Link key={s.videoId} href={`/live?v=${s.videoId}`} className="inline-flex items-center gap-2 hover:text-neon">
          <span className="live-dot" aria-hidden />
          <b className="font-bold text-chalk">{names[s.channelId] ?? "Live"}</b>
          <span className="max-w-[40ch] truncate text-mute">{s.title}</span>
          {s.viewers ? <span className="text-neon">{formatCompact(s.viewers)} watching</span> : null}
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
        <Link key="next" href="/live" className="inline-flex items-center gap-2 hover:text-neon">
          <span className="text-neon">Next up</span>
          <b className="text-chalk">{names[next.channelId] ?? "S8UL"}</b>
          <span className="max-w-[36ch] truncate text-mute">{next.title}</span>
          <span className="text-neon">
            T-<Countdown iso={next.scheduledFor} />
          </span>
        </Link>,
      );
    }
  }
  for (const h of headlines) items.push(<span key={h}>{h}</span>);

  // Content is duplicated so the marquee loops seamlessly.
  const row = (dup: boolean) => (
    <div className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={dup || undefined}>
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-8">
          {it}
          <svg viewBox="0 0 24 24" className="size-2.5 text-neon/60" aria-hidden>
            <path d="M12 1 C 13 8, 16 11, 23 12 C 16 13, 13 16, 12 23 C 11 16, 8 13, 1 12 C 8 11, 11 8, 12 1 Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  );

  return (
    <div className="group relative flex h-8 items-center gap-2 overflow-hidden border-b border-edge bg-ink/85 pl-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] backdrop-blur-md">
      <div
        className={`z-10 flex h-5 shrink-0 items-center gap-1.5 rounded-full px-2.5 font-bold ${live.length ? "bg-live text-white" : "bg-volt text-night"}`}
      >
        {live.length ? <span className="size-1.5 animate-pulse rounded-full bg-white" aria-hidden /> : null}
        {live.length ? `${live.length} live` : "S8UL feed"}
      </div>
      <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_4%,black_96%,transparent)]">
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]" style={{ "--marquee-duration": `${Math.max(30, items.length * 9)}s` } as React.CSSProperties}>
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  );
}
