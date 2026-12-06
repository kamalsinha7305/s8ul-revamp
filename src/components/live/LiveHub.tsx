"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useLive } from "@/components/providers/LiveProvider";
import { useGame } from "@/components/providers/GameProvider";
import { YouTubePlayer } from "@/components/media/YouTubePlayer";
import { Avatar } from "@/components/ui/Avatar";
import { LiveBadge } from "@/components/ui/LiveBadge";
import { Countdown, TimeAgo } from "@/components/ui/TimeAgo";
import { SketchFrame } from "@/components/sketch/SketchFrame";
import { Segmented } from "@/components/ui/Controls";
import { SquadView, type SquadSlot } from "./SquadView";
import { cn, formatCompact } from "@/lib/format";
import type { CreatorLite, FeedVideo, LiveStream, UpcomingStream } from "@/lib/types";

const MAX_SQUAD = 4;

function calendarUrl(u: UpcomingStream, name: string) {
  if (!u.scheduledFor) return null;
  const start = new Date(u.scheduledFor);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${name} live: ${u.title}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: `https://www.youtube.com/watch?v=${u.videoId}`,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

export function LiveHub({
  creators,
  latest,
  vods,
  officialChannelId,
}: {
  creators: CreatorLite[];
  latest: Record<string, FeedVideo | null>;
  vods: FeedVideo[];
  officialChannelId: string;
}) {
  const { status, loading, error, refresh } = useLive();
  const { unlock } = useGame();
  const params = useSearchParams();
  const byId = useMemo(() => new Map(creators.map((c) => [c.channelId, c])), [creators]);

  const live: LiveStream[] = status?.live ?? [];
  const upcoming: UpcomingStream[] = status?.upcoming ?? [];
  const [mode, setMode] = useState<"theater" | "squad">("theater");
  const [picked, setPicked] = useState<string | null>(params.get("v"));
  const [squad, setSquad] = useState<SquadSlot[]>([]);
  const [audio, setAudio] = useState<string | null>(null);

  const selected = live.find((s) => s.videoId === picked) ?? live[0] ?? null;
  const fallbackVod = latest[officialChannelId] ?? vods[0] ?? null;
  const liveIds = new Set(live.map((s) => s.channelId));
  const offline = creators.filter((c) => !liveIds.has(c.channelId));

  const addToSquad = (slot: SquadSlot) => {
    setMode("squad");
    if (squad.some((p) => p.videoId === slot.videoId) || squad.length >= MAX_SQUAD) return;
    const next = [...squad, slot];
    setSquad(next);
    if (next.length >= 2) unlock("squad-up");
    setAudio((a) => a ?? slot.videoId);
  };

  const removeFromSquad = (id: string) => {
    setSquad((prev) => prev.filter((p) => p.videoId !== id));
    setAudio((a) => (a === id ? null : a));
  };

  // Squad candidates: live streams first, then recent uploads so Squad View works even when nobody's live.
  const candidates: SquadSlot[] = [
    ...live.map((s) => ({ videoId: s.videoId, channelId: s.channelId, title: s.title, live: true })),
    // A live stream can also show up among the uploads; list it once.
    ...vods.filter((v) => !live.some((s) => s.videoId === v.videoId)).map((v) => ({ videoId: v.videoId, channelId: v.channelId, title: v.title, live: false })),
  ];

  return (
    <div>
      {/* Control bar */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Segmented
          id="live-mode"
          label="Viewing mode"
          value={mode}
          onChange={setMode}
          options={[
            {
              value: "theater",
              label: (
                <>
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <rect x="3" y="5" width="18" height="14" rx="3" />
                  </svg>
                  Theater
                </>
              ),
            },
            {
              value: "squad",
              label: (
                <>
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <rect x="3" y="4" width="8" height="7" rx="2" />
                    <rect x="13" y="4" width="8" height="7" rx="2" />
                    <rect x="3" y="13" width="8" height="7" rx="2" />
                    <rect x="13" y="13" width="8" height="7" rx="2" />
                  </svg>
                  Squad view{squad.length ? ` · ${squad.length}/${MAX_SQUAD}` : ""}
                </>
              ),
            },
          ]}
        />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-mute">
          {loading && !status ? (
            <span className="flex items-center gap-2">
              <span className="size-2 animate-ping rounded-full bg-neon" /> Scanning {creators.length} channels…
            </span>
          ) : (
            <>
              <span className={cn("size-2 rounded-full", live.length ? "animate-pulse bg-live" : "bg-chalk/30")} />
              {live.length} live · {upcoming.length} scheduled
              {status?.checkedAt ? (
                <span className="hidden sm:inline">
                  · checked <TimeAgo iso={status.checkedAt} />
                </span>
              ) : null}
              {status?.mode === "page" ? <span className="hidden text-chalk/30 lg:inline">· page check</span> : null}
              {status?.mode === "api" ? <span className="hidden text-chalk/30 lg:inline">· YouTube API</span> : null}
            </>
          )}
          <button
            type="button"
            onClick={refresh}
            className="group grid size-8 place-items-center rounded-full bg-chalk/[0.04] text-text/80 shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.12)] transition hover:text-neon"
            aria-label="Refresh live status"
          >
            <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-500 group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M20 11a8 8 0 1 0-2.3 5.6M20 4v7h-7" />
            </svg>
          </button>
        </div>
      </div>

      {error && !status ? (
        <p className="mb-6 rounded-2xl bg-live/10 p-4 text-sm shadow-[inset_0_0_0_1px_rgb(255_51_82/0.35)]">
          Live check is offline right now. Showing the latest upload instead. We&apos;ll keep trying.
        </p>
      ) : null}

      <AnimatePresence mode="wait">
        {mode === "theater" ? (
          <motion.div key="theater" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            {/* Main stage */}
            <div>
              <div className="card-solid relative !rounded-[1.6rem] p-2">
                <div className="overflow-hidden rounded-[1.1rem]">
                  {selected ? (
                    <YouTubePlayer videoId={selected.videoId} title={selected.title} thumbnail={selected.thumbnail} live />
                  ) : fallbackVod ? (
                    <YouTubePlayer videoId={fallbackVod.videoId} title={fallbackVod.title} thumbnail={fallbackVod.thumbnail} label="nobody's live · play the latest upload" />
                  ) : (
                    <div className="grid aspect-video place-items-center text-mute">No stream to show yet.</div>
                  )}
                </div>
              </div>
              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                {selected ? (
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar src={byId.get(selected.channelId)?.avatar ?? null} name={byId.get(selected.channelId)?.name ?? ""} size={48} live />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <LiveBadge viewers={selected.viewers} size="sm" />
                        {selected.startedAt ? (
                          <span className="text-xs text-mute">
                            started <TimeAgo iso={selected.startedAt} />
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 truncate font-display text-2xl font-bold tracking-tight text-chalk">{selected.title}</p>
                      <p className="text-sm text-mute">{byId.get(selected.channelId)?.name}</p>
                    </div>
                  </div>
                ) : fallbackVod ? (
                  <div className="min-w-0">
                    <p className="hand text-xl text-neon">off air · latest upload</p>
                    <p className="mt-1 truncate font-display text-2xl font-bold tracking-tight text-chalk">{fallbackVod.title}</p>
                    <p className="text-sm text-mute">
                      {byId.get(fallbackVod.channelId)?.name} · <TimeAgo iso={fallbackVod.publishedAt} />
                    </p>
                  </div>
                ) : null}
                {selected ? (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      className="btn btn-ghost !py-2.5"
                      onClick={() => addToSquad({ videoId: selected.videoId, channelId: selected.channelId, title: selected.title, live: true })}
                    >
                      + Squad
                    </button>
                    <a href={`https://www.youtube.com/watch?v=${selected.videoId}`} target="_blank" rel="noreferrer" className="btn btn-primary !py-2.5">
                      Chat on YouTube ↗
                    </a>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Side rail */}
            <aside className="space-y-8">
              <div>
                <p className="label mb-3 flex items-center gap-2">
                  <span className="live-dot" /> On air · {live.length}
                </p>
                {live.length === 0 ? (
                  <div className="card relative p-5 text-sm text-text/65">
                    <SketchFrame radius={20} seed="on-air" className="text-chalk/15" />
                    {loading && !status ? "Scanning channels…" : "Nobody's streaming right now. Check the schedule below, or flip through the offline roster."}
                  </div>
                ) : (
                  <ul className="space-y-2" data-lenis-prevent>
                    {live.map((s) => {
                      const c = byId.get(s.channelId);
                      const active = selected?.videoId === s.videoId;
                      return (
                        <li key={s.videoId}>
                          <button
                            type="button"
                            onClick={() => setPicked(s.videoId)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-2xl p-2 text-left transition",
                              active ? "bg-neon/10 shadow-[inset_0_0_0_1.5px_var(--color-neon)]" : "bg-chalk/[0.03] shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.08)] hover:bg-chalk/[0.06]",
                            )}
                          >
                            <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl bg-black">
                              <Image src={s.thumbnail} alt="" fill unoptimized className="object-cover" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-display text-sm font-bold text-chalk">{c?.name}</span>
                              <span className="line-clamp-2 text-xs text-mute">{s.title}</span>
                              {s.viewers ? <span className="font-mono text-[0.68rem] text-live">{formatCompact(s.viewers)} watching</span> : null}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div>
                <p className="label mb-3">Up next</p>
                {upcoming.length === 0 ? (
                  <p className="text-sm text-mute">No scheduled streams found.</p>
                ) : (
                  <ul className="space-y-2">
                    {upcoming.slice(0, 5).map((u) => {
                      const c = byId.get(u.channelId);
                      const cal = calendarUrl(u, c?.name ?? "S8UL");
                      return (
                        <li key={u.videoId} className="card p-3">
                          <div className="flex items-center gap-3">
                            <Avatar src={c?.avatar ?? null} name={c?.name ?? "S8UL"} size={36} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-sm font-bold text-chalk">{c?.name}</p>
                              <p className="truncate text-xs text-mute">{u.title}</p>
                            </div>
                            {u.scheduledFor ? (
                              <span className="font-display text-lg font-bold tabular-nums text-neon">
                                <Countdown iso={u.scheduledFor} />
                              </span>
                            ) : null}
                          </div>
                          {cal ? (
                            <a href={cal} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-mute hover:text-neon">
                              + Add a reminder to your calendar
                            </a>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </aside>
          </motion.div>
        ) : (
          <motion.div key="squad" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <SquadView slots={squad} audio={audio} onAudio={setAudio} onRemove={removeFromSquad} creators={byId} />
            <aside>
              <p className="label mb-3">
                Add to squad · {squad.length}/{MAX_SQUAD}
              </p>
              <ul className="max-h-[70vh] space-y-2 overflow-y-auto pr-1" data-lenis-prevent>
                {candidates.map((s) => {
                  const c = byId.get(s.channelId);
                  const added = squad.some((x) => x.videoId === s.videoId);
                  const full = squad.length >= MAX_SQUAD;
                  return (
                    <li key={s.videoId}>
                      <button
                        type="button"
                        disabled={added || full}
                        onClick={() => addToSquad(s)}
                        className="group flex w-full items-center gap-3 rounded-2xl bg-chalk/[0.03] p-2 text-left shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.08)] transition hover:bg-chalk/[0.06] hover:shadow-[inset_0_0_0_1px_var(--color-neon)] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Avatar src={c?.avatar ?? null} name={c?.name ?? ""} size={34} live={s.live} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2 font-display text-sm font-bold text-chalk">
                            {c?.name}
                            {s.live ? <LiveBadge size="sm" /> : <span className="font-mono text-[0.6rem] font-normal text-mute">VOD</span>}
                          </span>
                          <span className="block truncate text-xs text-mute">{s.title}</span>
                        </span>
                        <span className={cn("grid size-7 place-items-center rounded-full text-sm font-bold", added ? "bg-volt text-night" : "bg-chalk/[0.06] text-neon group-hover:bg-volt group-hover:text-night")}>
                          {added ? "✓" : "+"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline roster */}
      <section className="mt-20">
        <div className="mb-6 flex items-end justify-between">
          <p className="kicker">
            <span className="kicker-num">{offline.length}</span>
            <span className="kicker-rule" aria-hidden />
            Offline roster
          </p>
          <Link href="/creators" className="text-sm text-mute hover:text-neon">
            All creators →
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
          {offline.map((c) => {
            const last = latest[c.channelId];
            return (
              <li key={c.channelId}>
                <Link
                  href={`/creators/${c.slug}`}
                  className="group flex items-center gap-3 rounded-2xl bg-chalk/[0.025] p-2.5 shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.07)] transition hover:-translate-y-0.5 hover:bg-chalk/[0.05]"
                >
                  <Avatar src={c.avatar} name={c.name} size={40} className="grayscale transition group-hover:grayscale-0" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-text/90 group-hover:text-neon">{c.name}</span>
                    <span className="block truncate text-[0.7rem] text-mute">{last ? <TimeAgo iso={last.publishedAt} /> : "offline"}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
