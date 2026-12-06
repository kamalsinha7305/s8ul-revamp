"use client";

import Image from "next/image";
import { Avatar } from "@/components/ui/Avatar";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { formatCompact } from "@/lib/format";
import type { VideoWithCreator } from "./VideoModal";

export function VideoCard({ video, onPlay, showCreator = true }: { video: VideoWithCreator; onPlay: (v: VideoWithCreator) => void; showCreator?: boolean }) {
  return (
    <button type="button" onClick={() => onPlay(video)} className="group block w-full text-left" data-cursor>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-panel shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.08)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-[0.6deg]">
        <Image
          src={video.thumbnail}
          alt=""
          fill
          unoptimized
          loading="lazy"
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
          className="object-cover transition duration-700 group-hover:scale-[1.06]"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-14 scale-75 place-items-center rounded-full bg-volt text-night opacity-0 shadow-[0_0_34px_rgb(197_245_54/0.55)] transition duration-300 group-hover:scale-100 group-hover:opacity-100">
            <svg viewBox="0 0 24 24" className="ml-0.5 size-6" fill="currentColor" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </span>
        {video.isShort ? (
          <span className="absolute left-3 top-3 rounded-full bg-flame px-2 py-0.5 font-mono text-[0.6rem] font-bold uppercase tracking-[0.16em] text-night">
            Short
          </span>
        ) : null}
        {video.views != null ? (
          <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2 py-0.5 font-mono text-[0.66rem] text-white backdrop-blur">
            {formatCompact(video.views)} views
          </span>
        ) : null}
        <span className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_0_2px_var(--color-neon)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
      <div className="mt-3.5 flex gap-3">
        {showCreator && video.creator ? <Avatar src={video.creator.avatar} name={video.creator.name} size={34} /> : null}
        <div className="min-w-0">
          <p className="line-clamp-2 font-medium leading-snug text-text transition-colors group-hover:text-neon">{video.title}</p>
          <p className="mt-1 text-xs text-mute">
            {showCreator && video.creator ? `${video.creator.name} · ` : ""}
            <TimeAgo iso={video.publishedAt} />
          </p>
        </div>
      </div>
    </button>
  );
}
