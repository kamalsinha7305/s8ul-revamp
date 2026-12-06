"use client";

import { useLive } from "@/components/providers/LiveProvider";
import { YouTubePlayer } from "@/components/media/YouTubePlayer";
import { LiveBadge } from "@/components/ui/LiveBadge";
import { Countdown, TimeAgo } from "@/components/ui/TimeAgo";
import type { FeedVideo } from "@/lib/types";

/** Plays the creator's live stream when they're on air, otherwise their latest upload. */
export function CreatorStage({ channelId, latest, name }: { channelId: string; latest: FeedVideo | null; name: string }) {
  const { liveByChannel, status } = useLive();
  const live = liveByChannel.get(channelId);
  const next = status?.upcoming.find((u) => u.channelId === channelId);

  return (
    <div>
      <div className="card-solid !rounded-[1.6rem] p-2">
        <div className="overflow-hidden rounded-[1.1rem]">
        {live ? (
          <YouTubePlayer videoId={live.videoId} title={live.title} thumbnail={live.thumbnail} live />
        ) : latest ? (
          <YouTubePlayer videoId={latest.videoId} title={latest.title} thumbnail={latest.thumbnail} label="play the latest upload" />
        ) : (
          <div className="grid aspect-video place-items-center text-mute">No uploads to show right now.</div>
        )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {live ? <LiveBadge viewers={live.viewers} /> : <span className="hand text-xl text-neon">{latest ? "latest upload" : "offline"}</span>}
        <p className="min-w-0 flex-1 truncate font-display text-xl font-bold tracking-tight text-chalk">{live?.title ?? latest?.title}</p>
        {!live && latest ? (
          <span className="text-xs text-mute">
            <TimeAgo iso={latest.publishedAt} />
          </span>
        ) : null}
      </div>
      {!live && next?.scheduledFor ? (
        <p className="mt-2 text-sm text-neon">
          {name} goes live in <Countdown iso={next.scheduledFor} />: {next.title}
        </p>
      ) : null}
    </div>
  );
}
