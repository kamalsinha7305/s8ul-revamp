"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLive } from "@/components/providers/LiveProvider";
import { CreatorCard, type RosterCreator } from "./CreatorCard";
import { SketchFrame } from "@/components/sketch/SketchFrame";
import { SearchField } from "@/components/ui/Controls";

type Filter = "all" | "live" | "founders" | "million";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "live", label: "Live now" },
  { id: "founders", label: "Founders" },
  { id: "million", label: "1M+ club" },
];

export function CreatorsBrowser({ creators }: { creators: RosterCreator[] }) {
  const { liveByChannel } = useLive();
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<"subs" | "name">("subs");
  const [q, setQ] = useState("");

  const maxSubs = Math.max(...creators.map((c) => c.subscribers ?? 0), 1);
  const ranks = useMemo(
    () => new Map([...creators].sort((a, b) => (b.subscribers ?? 0) - (a.subscribers ?? 0)).map((c, i) => [c.slug, i + 1])),
    [creators],
  );

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    return creators
      .filter((c) => !query || c.name.toLowerCase().includes(query) || c.handle.toLowerCase().includes(query))
      .filter((c) => {
        if (filter === "live") return liveByChannel.has(c.channelId);
        if (filter === "founders") return c.tags.includes("founder");
        if (filter === "million") return (c.subscribers ?? 0) >= 1_000_000;
        return true;
      })
      .sort((a, b) => {
        // Live creators float to the top.
        const live = Number(liveByChannel.has(b.channelId)) - Number(liveByChannel.has(a.channelId));
        if (live) return live;
        return sort === "name" ? a.name.localeCompare(b.name) : (b.subscribers ?? 0) - (a.subscribers ?? 0);
      });
  }, [creators, filter, sort, q, liveByChannel]);

  const counts: Record<Filter, number> = {
    all: creators.length,
    live: creators.filter((c) => liveByChannel.has(c.channelId)).length,
    founders: creators.filter((c) => c.tags.includes("founder")).length,
    million: creators.filter((c) => (c.subscribers ?? 0) >= 1_000_000).length,
  };

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" onClick={() => setFilter(f.id)} aria-pressed={filter === f.id} className="chip">
              {f.id === "live" && counts.live > 0 ? <span className="live-dot" /> : null}
              {f.label}
              <span className="chip-count">{counts[f.id]}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <SearchField className="flex-1 lg:w-72" label="Search creators" placeholder="Search the roster…" value={q} onChange={setQ} />
          <button
            type="button"
            onClick={() => setSort((s) => (s === "subs" ? "name" : "subs"))}
            className="chip shrink-0"
            aria-label={`Sort by ${sort === "subs" ? "name" : "subscribers"}`}
          >
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5" />
            </svg>
            {sort === "subs" ? "Subs" : "A–Z"}
          </button>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="card relative p-12 text-center">
          <SketchFrame radius={20} seed="no-creators" className="text-chalk/15" />
          <p className="hand text-3xl text-neon">{filter === "live" ? "all quiet…" : "hmm, nobody by that name"}</p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight text-chalk">{filter === "live" ? "Nobody's live right now" : "No creators match"}</p>
          <p className="mt-2 text-mute">{filter === "live" ? "We'll show a pop-up the moment someone goes live." : "Try another name."}</p>
        </div>
      ) : (
        <motion.ul layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {shown.map((c, i) => (
              <motion.li
                key={c.slug}
                layout
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: Math.min(i, 12) * 0.03 } }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <CreatorCard creator={c} rank={ranks.get(c.slug) ?? i + 1} maxSubs={maxSubs} live={liveByChannel.get(c.channelId)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
