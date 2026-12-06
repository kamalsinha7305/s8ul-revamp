"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { embedUrl } from "@/components/media/YouTubePlayer";
import { Avatar } from "@/components/ui/Avatar";
import { SketchFrame } from "@/components/sketch/SketchFrame";
import { cn } from "@/lib/format";
import type { CreatorLite } from "@/lib/types";

export interface SquadSlot {
  videoId: string;
  channelId: string;
  title: string;
  live: boolean;
}

function command(iframe: HTMLIFrameElement | null | undefined, func: "mute" | "unMute" | "playVideo") {
  iframe?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
}

/**
 * Up to four streams side by side. Every tile starts muted; one click moves the audio to that tile
 * (via the YouTube iframe API's postMessage commands).
 */
export function SquadView({
  slots,
  audio,
  onAudio,
  onRemove,
  creators,
}: {
  slots: SquadSlot[];
  audio: string | null;
  onAudio: (videoId: string) => void;
  onRemove: (videoId: string) => void;
  creators: Map<string, CreatorLite>;
}) {
  const frames = useRef(new Map<string, HTMLIFrameElement>());

  // Route audio to the focused tile whenever focus or the line-up changes.
  useEffect(() => {
    for (const [id, frame] of frames.current) command(frame, id === audio ? "unMute" : "mute");
  }, [audio, slots]);

  const cols = slots.length <= 1 ? "grid-cols-1" : "md:grid-cols-2";

  if (slots.length === 0) {
    return (
      <div className="card relative grid aspect-video place-items-center self-start overflow-hidden p-8 text-center">
        <SketchFrame radius={20} seed="squad" className="text-chalk/20" />
        {/* Four empty slots, waiting */}
        <div className="pointer-events-none absolute inset-6 grid grid-cols-2 gap-3 opacity-60" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="grid place-items-center rounded-xl border-2 border-dashed border-chalk/10">
              <span className="font-mono text-xs text-chalk/20">slot {i + 1}</span>
            </span>
          ))}
        </div>
        <div className="relative rounded-2xl bg-ink/80 px-6 py-5 backdrop-blur">
          <p className="font-display text-3xl font-extrabold tracking-tight text-chalk md:text-4xl">Squad slots empty</p>
          <p className="mt-2 text-mute">Add up to four streams from the list to watch them side by side.</p>
          <p className="hand mt-3 hidden text-2xl text-neon xl:block">pick from the list →</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div layout className={cn("grid content-start gap-3 self-start", cols)}>
      <AnimatePresence mode="popLayout">
        {slots.map((s) => {
          const c = creators.get(s.channelId);
          const focused = audio === s.videoId;
          return (
            <motion.div
              key={s.videoId}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className={cn(
                "relative overflow-hidden rounded-2xl bg-black ring-1 transition-shadow",
                focused ? "ring-2 ring-neon shadow-[0_0_34px_rgb(197_245_54/0.3)]" : "ring-chalk/10",
              )}
            >
              <div className="relative aspect-video">
                <iframe
                  ref={(el) => {
                    if (el) frames.current.set(s.videoId, el);
                    else frames.current.delete(s.videoId);
                  }}
                  src={embedUrl(s.videoId, { autoplay: true, muted: true, jsapi: true })}
                  title={s.title}
                  className="absolute inset-0 size-full"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  onLoad={(e) => {
                    const el = e.currentTarget;
                    // The player needs a moment after load before it accepts commands.
                    window.setTimeout(() => command(el, focused ? "unMute" : "mute"), 800);
                  }}
                />
              </div>
              <div className="flex items-center gap-2 bg-panel px-3 py-2">
                <Avatar src={c?.avatar ?? null} name={c?.name ?? "S8UL"} size={26} live={s.live} />
                <span className="min-w-0 flex-1 truncate font-display text-sm font-bold text-chalk">{c?.name ?? "S8UL"}</span>
                <button
                  type="button"
                  onClick={() => onAudio(s.videoId)}
                  aria-pressed={focused}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors",
                    focused ? "bg-volt text-night" : "bg-chalk/[0.06] text-mute hover:text-chalk",
                  )}
                >
                  {focused ? (
                    <span className="eq" aria-hidden>
                      <span />
                      <span />
                      <span />
                      <span />
                    </span>
                  ) : (
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden>
                      <path d="M11 5 6 9H3v6h3l5 4z" />
                    </svg>
                  )}
                  {focused ? "Audio on" : "Audio"}
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(s.videoId)}
                  aria-label={`Remove ${c?.name ?? "stream"} from squad`}
                  className="grid size-7 place-items-center rounded-full text-xs text-mute transition-colors hover:bg-live/15 hover:text-live"
                >
                  ✕
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
}
