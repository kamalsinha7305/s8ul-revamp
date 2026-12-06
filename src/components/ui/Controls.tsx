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

/** A pill-shaped segmented control; the lime thumb slides to the selected option. */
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
    <div role="group" aria-label={label} className={cn("inline-flex rounded-full bg-chalk/[0.04] p-1 shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.1)]", className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
              on ? "text-night" : "text-text/70 hover:text-chalk",
            )}
          >
            {on ? (
              <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-full bg-volt" transition={{ type: "spring", stiffness: 420, damping: 34 }} aria-hidden />
            ) : null}
            <span className="relative inline-flex items-center gap-1.5">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
