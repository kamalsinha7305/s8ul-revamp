import Link from "next/link";
import { Rocket } from "@/components/brand/Rocket";
import { Starfield } from "@/components/fx/Starfield";
import { Note } from "@/components/sketch/Doodles";

/** The "0" of the 404: a ringed planet with a lost rocket circling it. */
function LostPlanet() {
  return (
    <span className="relative mx-[0.04em] inline-block size-[0.82em] align-[-0.06em]" aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible">
        <g transform="rotate(-20 50 50)">
          <path d="M8 50 A42 11 0 0 1 92 50" fill="none" stroke="var(--color-chalk)" strokeOpacity={0.5} strokeWidth={2.5} />
        </g>
        <circle cx="50" cy="50" r="30" fill="var(--color-volt)" />
        <path d="M28 40 C 38 32, 58 30, 74 37" stroke="#07080b" strokeOpacity={0.2} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M27 58 C 40 64, 60 66, 76 58" stroke="#07080b" strokeOpacity={0.14} strokeWidth={4} fill="none" strokeLinecap="round" />
        <circle cx="60" cy="50" r="4" fill="#07080b" fillOpacity={0.18} />
        <g transform="rotate(-20 50 50)">
          <path d="M92 50 A42 11 0 0 1 8 50" fill="none" stroke="var(--color-chalk)" strokeWidth={2.5} />
        </g>
      </svg>
      <span className="absolute -inset-[22%] animate-[spin_7s_linear_infinite]">
        <span className="absolute left-1/2 top-0 w-[11%] -translate-x-1/2 rotate-90">
          <Rocket flame="idle" />
        </span>
      </span>
    </span>
  );
}

export default function NotFound() {
  return (
    <section className="relative isolate mx-auto grid min-h-[75vh] max-w-[1400px] place-items-center overflow-hidden px-4 text-center sm:px-6">
      <Starfield density={0.7} className="-z-10 opacity-80 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]" />
      <div className="relative">
        <p className="hand text-3xl text-live">houston, we have a problem</p>
        <h1 className="mt-4 font-display text-[clamp(7rem,24vw,17rem)] font-extrabold leading-none tracking-[-0.06em] text-chalk">
          <span aria-hidden>
            4<LostPlanet />4
          </span>
          <span className="sr-only">404</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-text/65">This page drifted out of orbit, or it has been taken out of the rotation.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Fly home
          </Link>
          <Link href="/live" className="btn btn-ghost">
            See who&apos;s live
          </Link>
        </div>
        <Note className="absolute -right-4 top-8 hidden text-2xl md:inline-flex" rotate={8} arrow="down" arrowClassName="h-12 w-8 -mb-12" delay={0.6}>
          lost in space
        </Note>
      </div>
    </section>
  );
}
