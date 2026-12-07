"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/format";

/** Search input with a magnifier, styled like the rest of the site's fields. */
export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  className?: string;
}) {
  return (
    <label className={cn("relative block", className)}>
      <span className="sr-only">{label}</span>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mute"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        aria-hidden
      >
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m15.5 15.5 5 5" />
      </svg>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="field" />
    </label>
  );
}

/** A segmented control with the site's angled cut; the lime thumb slides to the selected option. */
export function Segmented<T extends string>({
  id,
  options,
  value,
  onChange,
  label,
  className,
}: {
  id: string;
  options: { value: T; label: React.ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("chamfer inline-flex bg-chalk/[0.07] p-1", className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "chamfer relative whitespace-nowrap px-3.5 py-1.5 font-hud text-[0.78rem] font-semibold uppercase tracking-[0.05em] transition-colors [--cut:6px]",
              on ? "text-night" : "text-text/70 hover:text-chalk",
            )}
          >
            {on ? (
              <motion.span layoutId={`seg-${id}`} className="chamfer absolute inset-0 bg-volt [--cut:6px]" transition={{ type: "spring", stiffness: 420, damping: 34 }} aria-hidden />
            ) : null}
            <span className="relative inline-flex items-center gap-1.5">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
