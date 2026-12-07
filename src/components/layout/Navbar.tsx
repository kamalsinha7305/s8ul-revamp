"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { NAV, LOGO_URL, SOCIALS, STORE_URL } from "@/data/site";
import { useGame } from "@/components/providers/GameProvider";
import { useLive } from "@/components/providers/LiveProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/format";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display font-extrabold tracking-[-0.04em] text-chalk", className)}>
      S<span className="text-neon">8</span>UL
    </span>
  );
}

function XpMeter() {
  const { level, rank, progress, xp } = useGame();
  return (
    <div className="hidden items-center gap-2.5 xl:flex" title={`${xp} XP total. Explore the site to level up.`}>
      <span className="relative grid size-9 place-items-center rounded-full bg-chalk/[0.05] font-display text-sm font-extrabold text-neon shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.1)]">
        {level}
        <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="18" cy="18" r="16.5" fill="none" stroke="rgb(var(--fg) / 0.08)" strokeWidth="2" />
          <motion.circle
            cx="18"
            cy="18"
            r="16.5"
            fill="none"
            stroke="var(--color-neon)"
            strokeWidth="2"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: Math.max(0.02, progress) }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </svg>
      </span>
      <span className="leading-none">
        <span className="hand block text-lg text-chalk">{rank}</span>
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-mute">{Math.round(progress * 100)}% to lvl {level + 1}</span>
      </span>
    </div>
  );
}

function SoundToggle() {
  const { sound, toggleSound } = useGame();
  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={sound}
      aria-label={sound ? "Turn UI sounds off" : "Turn UI sounds on"}
      className={cn(
        "grid size-9 place-items-center rounded-xl transition-colors",
        sound ? "bg-neon/12 text-neon" : "text-mute hover:bg-chalk/5 hover:text-chalk",
      )}
    >
      <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none" />
        {sound ? (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.5 5.5a9 9 0 0 1 0 13" />
          </>
        ) : (
          <path d="m16 9 5 6m0-6-5 6" />
        )}
      </svg>
    </button>
  );
}

/** Reads the pathname in a leaf, so the rest of the shell can prerender for routes with dynamic params. */
function ActiveDesktopLinks({ liveCount }: { liveCount: number }) {
  return <DesktopLinks pathname={usePathname()} liveCount={liveCount} />;
}

function DesktopLinks({ pathname, liveCount }: { pathname: string; liveCount: number }) {
  return (
    <ul className="ml-2 hidden items-center lg:flex">
      {NAV.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href} className="relative">
            <Link
              href={item.href}
              className={cn(
                "relative flex items-center gap-1 px-3 py-2 text-[0.94rem] font-medium tracking-[-0.01em] transition-colors",
                active ? "text-chalk" : "text-text/65 hover:text-chalk",
              )}
            >
              <sup className="font-mono text-[0.55rem] text-mute">{item.code}</sup>
              {item.label}
              {item.href === "/live" && liveCount > 0 ? (
                <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-live px-1.5 py-px font-mono text-[0.6rem] font-bold text-white">
                  <span className="size-1.5 animate-pulse rounded-full bg-white" />
                  {liveCount}
                </span>
              ) : null}
            </Link>
            {active ? (
              <motion.span layoutId="nav-mark" className="absolute inset-x-3 -bottom-1 h-2 text-neon" transition={{ type: "spring", stiffness: 380, damping: 32 }} aria-hidden>
                <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="size-full overflow-visible">
                  <path d="M2 6 C 24 2, 56 9, 98 4" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                </svg>
              </motion.span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { status } = useLive();
  const liveCount = status?.live.length ?? 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <nav className="px-2 pt-2 sm:px-4" aria-label="Main">
        <div
          className={cn(
            "mx-auto flex h-14 max-w-[1400px] items-center gap-3 rounded-2xl px-3 transition-[background-color,box-shadow] duration-300 sm:px-4",
            scrolled || open
              ? "bg-ink/80 shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.09),0_24px_48px_-28px_var(--shade)] backdrop-blur-xl"
              : "bg-transparent",
          )}
        >
          <Link href="/" className="group flex items-center gap-2" aria-label="S8UL home">
            <Image src={LOGO_URL} alt="" width={26} height={35} className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
            <Wordmark className="text-[1.45rem]" />
          </Link>

          <Suspense fallback={<DesktopLinks pathname="" liveCount={liveCount} />}>
            <ActiveDesktopLinks liveCount={liveCount} />
          </Suspense>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <XpMeter />
            <ThemeToggle />
            <SoundToggle />
            <a href={STORE_URL} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm hidden sm:inline-flex">
              Store ↗
            </a>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-xl hover:bg-chalk/5 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="relative block h-3.5 w-6">
                <span className={cn("absolute left-0 top-0 h-0.5 w-6 rounded bg-chalk transition-transform", open && "translate-y-[6px] rotate-45")} />
                <span className={cn("absolute bottom-0 left-0 h-0.5 w-4 rounded bg-neon transition-all", open && "w-6 -translate-y-[6px] -rotate-45 bg-chalk")} />
              </span>
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            className="fixed inset-x-0 bottom-0 top-25 z-40 overflow-y-auto bg-ink/95 backdrop-blur-xl lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: [0.7, 0, 0.2, 1] }}
            data-lenis-prevent
          >
            <ul className="relative space-y-1 p-6">
              {NAV.map((item, i) => (
                <motion.li key={item.href} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.05 }}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline gap-4 py-2 font-display text-[2.7rem] font-extrabold tracking-[-0.04em] text-chalk hover:text-neon"
                  >
                    <span className="font-mono text-sm font-normal tracking-normal text-neon">{item.code}</span>
                    {item.label}
                    <span className="hand text-2xl text-neon opacity-0 transition-opacity group-hover:opacity-100" aria-hidden>
                      ← go!
                    </span>
                  </Link>
                </motion.li>
              ))}
              <li className="flex flex-wrap gap-2 pt-8">
                <a href={STORE_URL} target="_blank" rel="noreferrer" className="btn btn-primary">
                  Official store ↗
                </a>
                {SOCIALS.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="btn btn-ghost">
                    {s.label} ↗
                  </a>
                ))}
              </li>
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
