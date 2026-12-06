"use client";

import { useCallback, useMemo, useState } from "react";
import { motion } from "motion/react";
import { VideoCard } from "./VideoCard";
import { VideoModal, type VideoWithCreator } from "./VideoModal";
import { Avatar } from "@/components/ui/Avatar";
import { SearchField, Segmented } from "@/components/ui/Controls";
import type { CreatorLite } from "@/lib/types";

const PAGE = 24;

export function VideosBrowser({ videos, creators }: { videos: VideoWithCreator[]; creators: CreatorLite[] }) {
  const [channel, setChannel] = useState<string | null>(null);
  const [kind, setKind] = useState<"all" | "videos" | "shorts">("videos");
  const [sort, setSort] = useState<"latest" | "views">("latest");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [active, setActive] = useState<VideoWithCreator | null>(null);
  const close = useCallback(() => setActive(null), []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return videos
      .filter((v) => !channel || v.channelId === channel)
      .filter((v) => (kind === "all" ? true : kind === "shorts" ? v.isShort : !v.isShort))
      .filter((v) => !query || v.title.toLowerCase().includes(query))
      .sort((a, b) => (sort === "views" ? (b.views ?? 0) - (a.views ?? 0) : b.publishedAt.localeCompare(a.publishedAt)));
  }, [videos, channel, kind, sort, q]);

  const shown = filtered.slice(0, limit);
  const reset = () => setLimit(PAGE);

  return (
    <div>
      {/* Creator filter */}
      <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" data-lenis-prevent>
        <button
          type="button"
          onClick={() => {
            setChannel(null);
            reset();
          }}
          aria-pressed={channel === null}
          className="chip shrink-0"
        >
          All creators
        </button>
        {creators.map((c) => (
          <button
            key={c.channelId}
            type="button"
            onClick={() => {
              setChannel((cur) => (cur === c.channelId ? null : c.channelId));
              reset();
            }}
            aria-pressed={channel === c.channelId}
            className="chip shrink-0 !py-1 !pl-1"
          >
            <Avatar src={c.avatar} name={c.name} size={26} />
            {c.name}
          </button>
        ))}
      </div>

      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            id="video-kind"
            label="Show"
            value={kind}
            onChange={(k) => {
              setKind(k);
              reset();
            }}
            options={[
              { value: "videos", label: "Videos" },
              { value: "shorts", label: "Shorts" },
              { value: "all", label: "Everything" },
            ]}
          />
          <button type="button" onClick={() => setSort((s) => (s === "latest" ? "views" : "latest"))} className="chip">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5" />
            </svg>
            Sort: {sort === "latest" ? "Latest" : "Most viewed"}
          </button>
        </div>
        <SearchField
          className="md:w-80"
          label="Search videos"
          placeholder="Search titles…"
          value={q}
          onChange={(v) => {
            setQ(v);
            reset();
          }}
        />
      </div>

      <p className="label mb-5">
        {filtered.length} result{filtered.length === 1 ? "" : "s"}
      </p>

      {shown.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="hand text-3xl text-neon">nothing here… yet!</p>
          <p className="mt-2 text-mute">Try another filter or search.</p>
        </div>
      ) : (
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((v, i) => (
            <motion.div
              key={v.videoId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: (i % PAGE) * 0.025 }}
            >
              <VideoCard video={v} onPlay={setActive} />
            </motion.div>
          ))}
        </div>
      )}

      {filtered.length > limit ? (
        <div className="mt-12 flex justify-center">
          <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="btn btn-ghost">
            Load {Math.min(PAGE, filtered.length - limit)} more <span aria-hidden>↓</span>
          </button>
        </div>
      ) : null}

      <VideoModal video={active} onClose={close} />
    </div>
  );
}
