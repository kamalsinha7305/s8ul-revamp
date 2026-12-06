"use client";

import { forwardRef, useState } from "react";
import Image from "next/image";
import { useGame } from "@/components/providers/GameProvider";
import { cn } from "@/lib/format";

export function embedUrl(videoId: string, opts: { autoplay?: boolean; muted?: boolean; jsapi?: boolean } = {}) {
  const p = new URLSearchParams({
    autoplay: opts.autoplay ? "1" : "0",
    mute: opts.muted ? "1" : "0",
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  if (opts.jsapi) p.set("enablejsapi", "1");
  return `https://www.youtube-nocookie.com/embed/${videoId}?${p.toString()}`;
}

/**
 * YouTube player behind a lightweight "press start" facade: the heavy iframe only loads on click
 * (or straight away with `autoplay`).
 */
export const YouTubePlayer = forwardRef<
  HTMLIFrameElement,
  {
    videoId: string;
    title: string;
    thumbnail?: string;
    autoplay?: boolean;
    muted?: boolean;
    live?: boolean;
    jsapi?: boolean;
    className?: string;
    label?: string;
  }
>(function YouTubePlayer({ videoId, title, thumbnail, autoplay = false, muted = false, live = false, jsapi = false, className, label }, ref) {
  const [started, setStarted] = useState(autoplay);
  const [prevId, setPrevId] = useState(videoId);
  const { unlock } = useGame();

  // A new video resets the facade unless autoplaying.
  if (prevId !== videoId) {
    setPrevId(videoId);
    setStarted(autoplay);
  }

  return (
    <div className={cn("relative aspect-video w-full overflow-hidden bg-black", className)}>
      {started ? (
        <iframe
          ref={ref}
          key={videoId}
          src={embedUrl(videoId, { autoplay: true, muted, jsapi })}
          title={title}
          className="absolute inset-0 size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => unlock("tuned-in")}
        />
      ) : (
        <button
          type="button"
          onClick={() => setStarted(true)}
          className="group absolute inset-0 size-full text-left"
          aria-label={`Play: ${title}`}
        >
          <Image
            src={thumbnail ?? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="object-cover opacity-80 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />
          <span className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-4">
            <span className="relative grid size-20 place-items-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-volt/30 [animation-duration:2.2s]" aria-hidden />
              <span className="relative grid size-20 place-items-center rounded-full bg-volt text-night shadow-[0_0_44px_rgb(197_245_54/0.5)] transition-transform duration-300 group-hover:scale-110">
                <svg viewBox="0 0 24 24" className="ml-1 size-9" fill="currentColor" aria-hidden>
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
            <span className="hand text-2xl text-day drop-shadow-[0_2px_8px_rgb(0_0_0/0.8)]">
              {label ?? (live ? "press start · join live" : "press start")}
            </span>
          </span>
        </button>
      )}
    </div>
  );
});
