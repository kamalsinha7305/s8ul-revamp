import Image from "next/image";
import Link from "next/link";
import { CREATORS } from "@/data/creators";
import { DIVISIONS } from "@/data/esports";
import { TITLE_COUNT } from "@/data/hall-of-fame";
import { HASHTAG, LOGO_URL, NAV, SOCIALS, STORE_URL } from "@/data/site";
import { formatCompact } from "@/lib/format";
import { LaunchPad } from "./LaunchPad";

const FUEL = formatCompact(CREATORS.reduce((sum, c) => sum + (c.subscribers ?? 0), 0));

/**
 * A figure-eight through the middle of the 8's two bowls, in the 8's own box (0.548em × 0.8em
 * of Bricolage at this letter-spacing, so it holds at every size). The rocket loops along it.
 */
const EIGHT_LOOP =
  "M55.7 72.3 C70.9 59.3 88.5 62.3 88.5 48.3 C88.5 33.6 74 21.7 56.2 21.7 C38.4 21.7 24 33.6 24 48.3 C24 62.3 40.5 59.3 55.7 72.3 C70.9 85.3 92.5 83.1 92.5 97.1 C92.5 112.9 76 125.8 55.7 125.8 C35.4 125.8 19 112.9 19 97.1 C19 83.1 40.5 85.3 55.7 72.3 Z";

/** The 8 of the giant wordmark: outlined in lime, shaded in with pencil hatching, and a rocket flying loops through it. */
function LoopingEight() {
  return (
    <span className="relative inline-block">
      <span className="wordmark-8">8</span>
      {/* Hatching on its own layer, so the 8's overlapping bowls don't show through */}
      <span className="wordmark-8-hatch absolute inset-y-0 -right-[0.08em] left-0 text-left">8</span>
      <svg viewBox="0 0 100 146.3" className="pointer-events-none absolute left-0 top-0 h-full w-[0.548em] overflow-visible">
        <path d={EIGHT_LOOP} fill="none" stroke="var(--color-chalk)" strokeOpacity={0.5} strokeWidth={1.1} strokeDasharray="1.6 3.6" strokeLinecap="round" />
        <g className="motion-reduce:hidden">
          <animateMotion dur="9s" repeatCount="indefinite" rotate="auto" path={EIGHT_LOOP} />
          <g transform="rotate(90) scale(0.55)">
            <path d="M-3.6 10 C -2.6 16, -1 20, 0 24 C 1 20, 2.6 16, 3.6 10 Z" fill="#ffc845" className="flicker" />
            <path d="M-6 3 L-11 11.5 L-6 10 Z M6 3 L11 11.5 L6 10 Z" fill="var(--color-flame)" />
            <path d="M0 -14 C 5 -9, 6 -2, 6 6 L 6 10 L -6 10 L -6 6 C -6 -2, -5 -9, 0 -14 Z" fill="var(--color-day)" stroke="#07080b" strokeWidth={1.2} strokeLinejoin="round" />
            <path d="M0 -14 C 2.6 -11.5, 4 -9, 4.8 -7 H -4.8 C -4 -9, -2.6 -11.5, 0 -14 Z" fill="var(--color-volt)" />
            <circle cx="0" cy="-1" r="2.4" fill="var(--color-soul)" />
          </g>
        </g>
      </svg>
    </span>
  );
}

const KONAMI = ["↑", "↑", "↓", "↓", "←", "→", "←", "→", "B", "A"];

export function Footer() {
  return (
    <footer className="relative mt-28 pb-6">
      <LaunchPad stats={{ crew: CREATORS.length, stages: DIVISIONS.length, trophies: TITLE_COUNT, fuel: FUEL }} />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link href="/" className="group inline-flex items-center gap-3" aria-label="S8UL home">
              <Image src={LOGO_URL} alt="" width={44} height={59} className="transition-transform duration-500 group-hover:-rotate-12" />
              <span className="font-display text-5xl font-extrabold tracking-[-0.05em] text-chalk">
                S<span className="text-neon">8</span>UL
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-text/65">
              India&apos;s home of gaming creators and champions. <span className="hand text-xl text-neon">{HASHTAG}</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {SOCIALS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                  {s.label} ↗
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer">
            <p className="label mb-5">Navigate</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="group inline-flex items-baseline gap-2 text-lg font-medium text-text/80 transition-colors hover:text-neon">
                    <span className="font-mono text-[0.65rem] text-mute">{n.code}</span>
                    <span className="relative">
                      {n.label}
                      <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-neon transition-[width] duration-300 group-hover:w-full" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="label mb-5">Armory</p>
            <a href={STORE_URL} target="_blank" rel="noreferrer" className="text-lg font-medium text-text/80 hover:text-neon">
              s8ul.club, the official store ↗
            </a>
            <p className="label mb-3 mt-10">Psst, a secret</p>
            <p className="flex flex-wrap gap-1" aria-label="Konami code: up up down down left right left right B A">
              {KONAMI.map((k, i) => (
                <kbd
                  key={i}
                  className="grid size-7 place-items-center rounded-md bg-chalk/[0.05] font-mono text-xs text-text/80 shadow-[inset_0_-2px_0_rgb(var(--fg)/0.08),inset_0_0_0_1px_rgb(var(--fg)/0.1)]"
                >
                  {k}
                </kbd>
              ))}
            </p>
            <p className="hand mt-3 -rotate-2 text-xl text-mute">try it anywhere on the site…</p>
          </div>
        </div>

        <div className="relative overflow-hidden border-t border-edge pt-6" aria-hidden>
          <p className="text-outline select-none text-center font-display text-[24vw] font-extrabold leading-[0.8] tracking-[-0.06em] xl:text-[20rem]">
            S<LoopingEight />UL
          </p>
        </div>

        <p className="mt-6 border-t border-edge pt-5 text-xs leading-relaxed text-mute">
          <b className="text-text/90">Unofficial fan-made concept redesign.</b> Not affiliated with or endorsed by S8UL. Names, logos and
          content belong to their owners. Live data from YouTube, merch from s8ul.club, achievements from Wikipedia and the news reports
          linked in the Hall of Fame. Game emblems are original drawings, not the games&apos; logos.
        </p>
      </div>
    </footer>
  );
}
