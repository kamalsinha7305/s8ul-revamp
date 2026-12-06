"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useScroll, useSpring } from "motion/react";
import { GameEmblem } from "@/components/brand/GameEmblem";
import { Note, SketchStar } from "@/components/sketch/Doodles";
import { SketchFrame } from "@/components/sketch/SketchFrame";
import { Avatar } from "@/components/ui/Avatar";
import { cn, formatCompact } from "@/lib/format";
import { scrollToY } from "@/lib/scroll";
import type { CreatorLite } from "@/lib/types";

export interface PlaybookData {
  creatorCount: number;
  creators: CreatorLite[];
  videos: { videoId: string; title: string; thumbnail: string }[];
  divisions: { id: string; game: string; accent: string }[];
  stars: { id: string; year: number; event: string }[];
  jersey: { src: string; alt: string; price: string } | null;
}

type StepKey = "live" | "creators" | "videos" | "esports" | "fame" | "merch";

interface Step {
  key: StepKey;
  href: string;
  label: string;
  title: string;
  body: string;
  cta: string;
}

function steps(d: PlaybookData): Step[] {
  return [
    {
      key: "live",
      href: "/live",
      label: "Live",
      title: "Every stream, one hub.",
      body: `See who's on air across all ${d.creatorCount} channels and what's scheduled next. Squad View puts up to four streams side by side, and one click moves the audio.`,
      cta: "Open the live hub",
    },
    {
      key: "creators",
      href: "/creators",
      label: "Creators",
      title: `${d.creatorCount} creators, one roster.`,
      body: "Search the whole roster, filter to who's live, the founders or the 1M+ club, and open any profile for their latest uploads.",
      cta: "Meet the creators",
    },
    {
      key: "videos",
      href: "/videos",
      label: "Videos",
      title: "The vault.",
      body: "The newest uploads from across the network in one feed. Pick a channel, switch between videos and Shorts, sort by views, and play without leaving the page.",
      cta: "Open the vault",
    },
    {
      key: "esports",
      href: "/esports",
      label: "Esports",
      title: `${d.divisions.length} divisions, one crest.`,
      body: "iQOO SouL and every S8UL esports division: rosters, coaches and the latest results. Filter by platform or by the EWC 2026 line-up.",
      cta: "See the divisions",
    },
    {
      key: "fame",
      href: "/hall-of-fame",
      label: "Hall of Fame",
      title: "A cabinet that keeps growing.",
      body: "Every title, award and milestone since Team SouL was founded in 2018, on one timeline, each linked to where it was reported.",
      cta: "Walk the timeline",
    },
    {
      key: "merch",
      href: "/merch",
      label: "Merch",
      title: "Wear the colours.",
      body: "The 2026 iQOO SouL jersey with prices and sizes from s8ul.club. Pick your size here and check out on the official store.",
      cta: "Shop the jersey",
    },
  ];
}

/* ───────────── Previews (built from the site's real data) ───────────── */

function LivePreview({ d }: { d: PlaybookData }) {
  const four = d.creators.slice(0, 4);
  return (
    <div className="relative grid h-full grid-cols-2 gap-3 p-6">
      {four.map((c, i) => (
        <motion.div
          key={c.slug}
          className={cn(
            "relative grid place-items-center overflow-hidden rounded-xl bg-ink shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.08)]",
            i === 1 && "shadow-[inset_0_0_0_2px_var(--color-neon),0_0_30px_-8px_var(--color-neon)]",
          )}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.08 * i, type: "spring", stiffness: 260, damping: 22 }}
        >
          <span className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgb(74_134_255/0.18),transparent_70%)]" />
          <Avatar src={c.avatar} name={c.name} size={56} />
          <span className="absolute bottom-2 left-2 right-2 flex items-center justify-between font-mono text-[0.6rem] uppercase tracking-wider text-mute">
            <span className="truncate">slot {i + 1}</span>
            {i === 1 ? (
              <span className="eq text-neon" aria-hidden>
                <span />
                <span />
                <span />
                <span />
              </span>
            ) : (
              <span aria-hidden>muted</span>
            )}
          </span>
        </motion.div>
      ))}
      <Note className="absolute -right-2 -top-8 text-2xl" rotate={6}>
        up to 4 at once!
      </Note>
    </div>
  );
}

function CreatorsPreview({ d }: { d: PlaybookData }) {
  const three = d.creators.slice(0, 3);
  return (
    <div className="relative grid h-full place-items-center">
      {three.map((c, i) => {
        const r = (i - 1) * 11;
        return (
          <motion.div
            key={c.slug}
            className="absolute w-[34%] rounded-2xl bg-panel-2 p-3 pb-4 text-center shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.1),0_30px_50px_-30px_var(--shade)]"
            style={{ zIndex: i === 1 ? 2 : 1 }}
            initial={{ opacity: 0, rotate: 0, x: 0, y: 30 }}
            animate={{ opacity: 1, rotate: r, x: `${(i - 1) * 62}%`, y: i === 1 ? -14 : 6 }}
            transition={{ delay: 0.05 * i, type: "spring", stiffness: 180, damping: 18 }}
          >
            <div className="relative aspect-square overflow-hidden rounded-xl bg-[linear-gradient(160deg,#1d2430,#0d1016)] light:bg-[linear-gradient(160deg,#e4dfd1,#f4f1e8)]">
              <span className="absolute left-2 top-2 rounded-full bg-volt px-1.5 font-mono text-[0.6rem] font-bold text-night">#{i + 1}</span>
              <span className="absolute inset-0 grid place-items-center">
                <Avatar src={c.avatar} name={c.name} size={72} />
              </span>
            </div>
            <p className="mt-2 truncate font-display text-sm font-bold text-chalk">{c.name}</p>
            <p className="font-mono text-[0.6rem] uppercase tracking-wider text-mute">{formatCompact(c.subscribers)} subs</p>
          </motion.div>
        );
      })}
    </div>
  );
}

function VideosPreview({ d }: { d: PlaybookData }) {
  const vids = d.videos.slice(0, 3);
  return (
    <div className="relative grid h-full place-items-center">
      {vids
        .map((v, i) => (
          <motion.div
            key={v.videoId}
            className="absolute w-[72%] overflow-hidden rounded-xl bg-ink shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.1),0_30px_50px_-30px_var(--shade)]"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1 - i * 0.25, y: -i * 26, scale: 1 - i * 0.07, rotate: i === 0 ? -2 : i * 2 }}
            transition={{ delay: 0.06 * (2 - i), type: "spring", stiffness: 200, damping: 20 }}
            style={{ zIndex: 3 - i }}
          >
            <div className="relative aspect-video">
              <Image src={v.thumbnail} alt="" fill sizes="420px" unoptimized className="object-cover" />
              {i === 0 ? (
                <span className="absolute inset-0 grid place-items-center bg-black/25">
                  <span className="grid size-14 place-items-center rounded-full bg-volt text-night shadow-[0_0_30px_rgb(197_245_54/0.6)]">
                    <svg viewBox="0 0 24 24" className="ml-0.5 size-6" fill="currentColor" aria-hidden>
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                </span>
              ) : null}
            </div>
            {i === 0 ? <p className="line-clamp-1 px-3 py-2.5 text-sm text-text/80">{v.title}</p> : null}
          </motion.div>
        ))
        .reverse()}
    </div>
  );
}

function EsportsPreview({ d }: { d: PlaybookData }) {
  return (
    <div className="mx-auto grid aspect-square h-full grid-cols-4 grid-rows-4 gap-2.5 p-6">
      {d.divisions.slice(0, 16).map((g, i) => (
        <motion.span
          key={g.id}
          className="grid place-items-center rounded-xl bg-ink text-chalk shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.08)]"
          initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.025 * i, type: "spring", stiffness: 300, damping: 18 }}
          title={g.game}
        >
          <GameEmblem game={g.id} accent={g.accent} className="size-[62%]" />
        </motion.span>
      ))}
    </div>
  );
}

function FamePreview({ d }: { d: PlaybookData }) {
  return (
    <div className="relative flex h-full flex-col justify-center gap-4 px-10 py-6">
      <span className="absolute bottom-8 left-[3.35rem] top-8 w-px border-l border-dashed border-gold/40" aria-hidden />
      {d.stars.map((s, i) => (
        <motion.div
          key={s.id}
          className="relative flex items-center gap-4"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.07 * i }}
        >
          <span className="relative grid size-8 shrink-0 place-items-center text-gold [--star-fill:var(--gold-fill)]">
            <SketchStar className="size-8" delay={0.1 + i * 0.1} />
          </span>
          <span className="font-display text-2xl font-bold tabular-nums text-chalk">{s.year}</span>
          <span className="truncate text-sm text-text/70">{s.event}</span>
        </motion.div>
      ))}
    </div>
  );
}

function MerchPreview({ d }: { d: PlaybookData }) {
  if (!d.jersey) return null;
  return (
    <div className="relative h-full">
      <motion.div className="absolute inset-[8%]" initial={{ opacity: 0, scale: 0.9, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 160, damping: 16 }}>
        <Image src={d.jersey.src} alt={d.jersey.alt} fill sizes="480px" className="object-contain drop-shadow-[0_30px_40px_var(--shade-soft)]" />
      </motion.div>
      <motion.span
        className="absolute right-[8%] top-[14%] origin-top-left rounded-lg bg-volt px-3 py-2 font-display text-xl font-extrabold text-night shadow-xl"
        initial={{ rotate: 30, opacity: 0 }}
        animate={{ rotate: 8, opacity: 1 }}
        transition={{ delay: 0.25, type: "spring", stiffness: 120, damping: 7 }}
      >
        <span className="absolute -left-1 -top-1 size-2.5 rounded-full bg-night ring-2 ring-volt" aria-hidden />
        {d.jersey.price}
      </motion.span>
    </div>
  );
}

const PREVIEWS: Record<StepKey, (p: { d: PlaybookData }) => React.ReactNode> = {
  live: LivePreview,
  creators: CreatorsPreview,
  videos: VideosPreview,
  esports: EsportsPreview,
  fame: FamePreview,
  merch: MerchPreview,
};

function Preview({ k, d }: { k: StepKey; d: PlaybookData }) {
  const P = PREVIEWS[k];
  return <P d={d} />;
}

/** Mounts its preview the first time it scrolls into view, so the entrance plays where it can be seen. */
function WhenSeen({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.35 });
  return (
    <div ref={ref} className="absolute inset-0">
      {seen ? children : null}
    </div>
  );
}

/**
 * "Six ways in": a scroll-driven tour of the site. On large screens the preview pins beside the
 * steps and swaps as each one reaches the middle of the screen; on small screens each step carries its own.
 */
export function Playbook({ data }: { data: PlaybookData }) {
  const list = steps(data).filter((s) => s.key !== "merch" || data.jersey);
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const rail = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: rail, offset: ["start 55%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    stepRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const goTo = (i: number) => {
    const el = stepRefs.current[i];
    if (!el) return;
    const r = el.getBoundingClientRect();
    scrollToY(window.scrollY + r.top + r.height / 2 - window.innerHeight / 2, 1);
  };

  const current = list[active] ?? list[0];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
      <ol ref={rail} className="relative">
        {/* Progress rail */}
        <span className="absolute bottom-0 left-[1.05rem] top-0 hidden w-px bg-chalk/10 lg:block" aria-hidden />
        <motion.span className="absolute left-[1.05rem] top-0 hidden h-full w-px origin-top bg-neon lg:block" style={{ scaleY: progress }} aria-hidden />

        {list.map((s, i) => (
          <li
            key={s.key}
            ref={(el) => {
              stepRefs.current[i] = el;
            }}
            data-index={i}
            className="relative py-10 lg:flex lg:min-h-[62vh] lg:items-center lg:py-0 lg:pl-16"
          >
            <span
              className={cn(
                "absolute left-0 top-10 hidden size-[2.15rem] place-items-center rounded-full font-mono text-xs font-bold transition-colors duration-300 lg:top-1/2 lg:grid lg:-translate-y-1/2",
                active === i ? "bg-volt text-night" : "bg-panel-2 text-mute shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.12)]",
              )}
              aria-hidden
            >
              0{i + 1}
            </span>
            <div className={cn("transition-opacity duration-500", active === i ? "lg:opacity-100" : "lg:opacity-35")}>
              <p className="kicker">
                <span className="kicker-num">0{i + 1}</span>
                <span className="kicker-rule" aria-hidden />
                {s.label}
              </p>
              <h3 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.2rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-chalk">{s.title}</h3>
              <p className="mt-4 max-w-md text-base leading-relaxed text-text/65 md:text-lg">{s.body}</p>
              <Link href={s.href} className="btn btn-ghost mt-6">
                {s.cta} <span aria-hidden>→</span>
              </Link>

              {/* Small screens: the preview sits under its step */}
              <div className="card-solid relative mt-8 aspect-[5/4] overflow-hidden lg:hidden" aria-hidden>
                <WhenSeen>
                  <Preview k={s.key} d={data} />
                </WhenSeen>
              </div>
            </div>
          </li>
        ))}
      </ol>

      {/* Large screens: one pinned preview that follows along */}
      <div className="hidden lg:block">
        <div className="sticky top-[max(7rem,calc(50vh-17rem))]">
          <div className="mb-4 flex flex-wrap gap-1.5" aria-label="Jump to a step" role="group">
            {list.map((s, i) => (
              <button
                key={s.key}
                type="button"
                aria-current={active === i ? "step" : undefined}
                onClick={() => goTo(i)}
                className="chip !py-1.5 !text-[0.8rem]"
              >
                <span className="font-mono text-[0.62rem] opacity-60">0{i + 1}</span>
                {s.label}
              </button>
            ))}
          </div>
          <div className="card-solid relative aspect-[5/4] !rounded-[1.75rem]">
            <SketchFrame radius={28} seed="playbook" className="text-chalk/20" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.key}
                className="absolute inset-0"
                initial={{ opacity: 0, y: 24, rotate: 1.5 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, y: -24, rotate: -1.5 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                aria-hidden
              >
                <Preview k={current.key} d={data} />
              </motion.div>
            </AnimatePresence>
            <span className="label absolute bottom-4 right-5">
              {String(active + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
