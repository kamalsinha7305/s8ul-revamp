"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/format";
import { hashString, mulberry32, roughRect } from "@/lib/sketch";

/**
 * A hand-drawn border that "sketches itself" the first time it scrolls into view.
 * Drop it inside any `relative` element; it sizes itself to the parent and never affects layout.
 * Colour comes from `currentColor`, so set it with a text-* class.
 */
export function SketchFrame({
  radius = 20,
  seed,
  strokeWidth = 1.4,
  double = true,
  wobble = 1.3,
  draw = true,
  className,
}: {
  radius?: number;
  seed?: string | number;
  strokeWidth?: number;
  double?: boolean;
  wobble?: number;
  draw?: boolean;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const id = useId();
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const s = typeof seed === "number" ? seed : hashString(String(seed ?? id));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      setSize((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const paths = useMemo(() => {
    if (!size || size.w < 8 || size.h < 8) return [];
    const out = [roughRect(size.w, size.h, radius, mulberry32(s), wobble)];
    if (double) out.push(roughRect(size.w, size.h, radius, mulberry32(s * 31 + 7), wobble * 1.2));
    return out;
  }, [size, radius, s, double, wobble]);

  return (
    <svg
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 size-full overflow-visible", className)}
      data-drawn={!draw || inView ? "" : undefined}
    >
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          className="sketch-path"
          fill="none"
          stroke="currentColor"
          strokeWidth={i ? strokeWidth * 0.75 : strokeWidth}
          strokeOpacity={i ? 0.5 : 1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
