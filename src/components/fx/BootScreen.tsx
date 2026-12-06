"use client";

import { useEffect } from "react";
import { Rocket } from "@/components/brand/Rocket";
import { HASHTAG } from "@/data/site";

const skip = () => document.documentElement.setAttribute("data-booted", "");

const COUNT = ["3", "2", "1"];

/**
 * First-visit launch sequence: 3, 2, 1, #GAMEशुरु, and a rocket clears the screen before the whole
 * curtain lifts. Pure CSS animation hides it after ~2.5s, so it never blocks the page even before
 * JavaScript loads. An inline script in <head> skips it on later visits in the session.
 * Click or press any key to skip.
 */
export function BootScreen() {
  useEffect(() => {
    window.addEventListener("keydown", skip, { once: true });
    const t = window.setTimeout(skip, 2700);
    return () => {
      window.removeEventListener("keydown", skip);
      window.clearTimeout(t);
    };
  }, []);

  return (
    <div className="boot fixed inset-0 z-[95] overflow-hidden bg-ink" onClick={skip} aria-hidden>
      <div className="absolute inset-0 [background-image:linear-gradient(rgb(var(--fg)/0.04)_1px,transparent_1px),linear-gradient(90deg,rgb(var(--fg)/0.04)_1px,transparent_1px)] [background-size:34px_34px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
      <div className="absolute left-1/2 top-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(197_245_54/0.14),transparent_65%)]" />

      {/* The rocket and its trail, off to the right of the countdown */}
      <div className="absolute inset-y-0 left-[68%] w-16 sm:left-[64%]">
        <span className="boot-trail absolute bottom-0 left-1/2 h-full w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-t from-transparent via-neon/40 to-neon/80" />
        <div className="boot-rocket absolute bottom-0 left-0 w-16">
          <Rocket flame="full" />
        </div>
      </div>

      <div className="relative grid h-full place-items-center">
        <div className="text-center">
          <p className="label !text-neon">S8UL // launch sequence</p>
          <div className="relative mx-auto mt-4 h-40 w-72">
            {COUNT.map((n, i) => (
              <span
                key={n}
                className="boot-num absolute inset-0 grid place-items-center font-display text-[9rem] font-extrabold leading-none tracking-tighter text-chalk"
                style={{ animationDelay: `${0.08 + i * 0.4}s` }}
              >
                {n}
              </span>
            ))}
            <span className="boot-go hand absolute inset-0 grid place-items-center text-6xl text-neon">{HASHTAG}</span>
          </div>
          <div className="mx-auto mt-6 h-1 w-56 overflow-hidden rounded-full bg-chalk/10">
            <div className="boot-bar h-full w-full rounded-full bg-neon" />
          </div>
          <p className="label mt-4">
            Press any key to skip<span className="caret">_</span>
          </p>
        </div>
      </div>
    </div>
  );
}
