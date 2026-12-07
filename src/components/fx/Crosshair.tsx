"use client";

import { useEffect, useRef } from "react";

/**
 * Reticle cursor for mouse users. The dot tracks exactly; the ring trails slightly and wraps
 * itself around links and buttons. It is drawn in ink on paper and in chalk on dark surfaces
 * (the dark theme, or a dark scene such as the launch pad inside the light theme).
 * Disabled on touch devices and for reduced motion.
 */
export function Crosshair() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    const html = document.documentElement;
    html.setAttribute("data-crosshair", "");

    let x = -100;
    let y = -100;
    let rx = -100;
    let ry = -100;
    let target: Element | null = null;
    let raf = 0;
    let shown = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!shown) {
        shown = true;
        rx = x;
        ry = y;
        dot.current?.style.setProperty("opacity", "1");
        ring.current?.style.setProperty("opacity", "1");
      }
      const under = e.target as Element | null;
      target = under?.closest("a, button, [role='button'], input, select, textarea, label, [data-cursor]") ?? null;
      // Light unless the nearest theme scope says dark (no attribute on <html> means the dark theme).
      const dark = (under?.closest("[data-theme]")?.getAttribute("data-theme") ?? "dark") === "dark" ? "1" : "0";
      if (ring.current && ring.current.dataset.dark !== dark) {
        ring.current.dataset.dark = dark;
        if (dot.current) dot.current.dataset.dark = dark;
      }
    };
    const onLeave = () => {
      shown = false;
      dot.current?.style.setProperty("opacity", "0");
      ring.current?.style.setProperty("opacity", "0");
    };
    const onDown = () => ring.current?.style.setProperty("--press", "0.82");
    const onUp = () => ring.current?.style.setProperty("--press", "1");

    const loop = () => {
      rx += (x - rx) * 0.24;
      ry += (y - ry) * 0.24;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const el = ring.current;
      if (el) {
        let w = 30;
        let h = 30;
        let cx = rx;
        let cy = ry;
        let radius = "50%";
        if (target) {
          const r = target.getBoundingClientRect();
          // Wrap small targets; just grow over big ones.
          if (r.width < 260 && r.height < 90) {
            w = r.width + 12;
            h = r.height + 12;
            cx = r.left + r.width / 2;
            cy = r.top + r.height / 2;
            radius = `${Math.min(18, h / 2)}px`;
          } else {
            w = 46;
            h = 46;
          }
        }
        el.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(var(--press, 1))`;
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
        el.style.borderRadius = radius;
        el.dataset.locked = target ? "1" : "0";
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      html.removeAttribute("data-crosshair");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden
        className="group/ring pointer-events-none fixed left-0 top-0 z-[100] border-[1.5px] border-[rgb(22_20_14/0.45)] opacity-0 transition-[width,height,opacity,border-color,border-radius] duration-200 ease-out data-[dark='1']:border-[rgb(244_241_230/0.55)]"
        style={{ width: 30, height: 30, borderRadius: "50%" }}
      >
        {/* Reticle ticks, hidden while wrapped around a target */}
        <span className="absolute left-1/2 top-[-7px] h-[6px] w-[1.5px] -translate-x-1/2 rounded bg-neon transition-opacity group-data-[dark='1']/ring:bg-volt group-data-[locked='1']/ring:opacity-0" />
        <span className="absolute bottom-[-7px] left-1/2 h-[6px] w-[1.5px] -translate-x-1/2 rounded bg-neon transition-opacity group-data-[dark='1']/ring:bg-volt group-data-[locked='1']/ring:opacity-0" />
        <span className="absolute left-[-7px] top-1/2 h-[1.5px] w-[6px] -translate-y-1/2 rounded bg-neon transition-opacity group-data-[dark='1']/ring:bg-volt group-data-[locked='1']/ring:opacity-0" />
        <span className="absolute right-[-7px] top-1/2 h-[1.5px] w-[6px] -translate-y-1/2 rounded bg-neon transition-opacity group-data-[dark='1']/ring:bg-volt group-data-[locked='1']/ring:opacity-0" />
      </div>
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[100] -ml-[3px] -mt-[3px] size-[6px] rounded-full bg-neon opacity-0 shadow-[0_0_10px_var(--color-neon)] data-[dark='1']:bg-volt data-[dark='1']:shadow-[0_0_10px_var(--color-volt)]"
      />
    </>
  );
}
