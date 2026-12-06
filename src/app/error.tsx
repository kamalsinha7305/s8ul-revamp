"use client";

import Link from "next/link";
import { Rocket } from "@/components/brand/Rocket";

const PUFFS = [
  { x: "-26px", delay: "0s", size: "size-10" },
  { x: "18px", delay: "0.8s", size: "size-12" },
  { x: "-8px", delay: "1.6s", size: "size-9" },
];

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="mx-auto grid min-h-[65vh] max-w-[1400px] place-items-center px-4 text-center sm:px-6">
      <div>
        {/* A rocket with a sputtering engine */}
        <div className="relative mx-auto mb-6 h-40 w-16 -rotate-12" aria-hidden>
          {PUFFS.map((p) => (
            <span
              key={p.delay}
              className={`puff absolute bottom-0 left-1/2 -ml-5 rounded-full bg-[radial-gradient(circle,rgb(200_200_210/0.55),transparent_70%)] ${p.size}`}
              style={{ "--puff-x": p.x, animationDelay: p.delay } as React.CSSProperties}
            />
          ))}
          <div className="rk-rumble relative">
            <Rocket flame="idle" flameClassName="sputter" />
          </div>
        </div>
        <p className="hand text-3xl text-live">engine trouble…</p>
        <h1 className="mt-3 font-display text-6xl font-extrabold tracking-[-0.05em] text-chalk md:text-8xl">Lag spike.</h1>
        <p className="mx-auto mt-4 max-w-md text-text/65">Something went wrong loading this page. Try again; your progress is saved.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            Reconnect
          </button>
          <Link href="/" className="btn btn-ghost">
            Back home
          </Link>
        </div>
      </div>
    </section>
  );
}
