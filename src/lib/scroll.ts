import type Lenis from "lenis";

let lenis: Lenis | null = null;

/** Registered by <SmoothScroll /> so other components can drive the same scroller. */
export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/** Smoothly scrolls the page to a y position (uses Lenis when it's running). */
export function scrollToY(y: number, duration = 1.2) {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis && !reduced) {
    lenis.scrollTo(y, { duration, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  } else {
    window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  }
}
