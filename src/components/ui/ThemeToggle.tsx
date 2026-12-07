"use client";

import { useId, useLayoutEffect, useSyncExternalStore } from "react";
import { useGame } from "@/components/providers/GameProvider";
import { cn } from "@/lib/format";

export type Theme = "dark" | "light";

/** Where the choice is kept. The inline script in layout.tsx reads the same key before the first paint. */
export const THEME_KEY = "s8ul:theme";

// Browser chrome colour (mobile address bar) for each theme: the page background.
const CHROME: Record<Theme, string> = { dark: "#07080b", light: "#f2efe6" };

const current = (): Theme => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");

function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

/** Dark is the absence of the attribute; light (the default) is data-theme="light". */
function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "light") root.setAttribute("data-theme", "light");
  else root.removeAttribute("data-theme");
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", CHROME[theme]));
}

function saved(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

/** The theme in use. The server renders light; the browser reads the attribute the inline script set. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, current, () => "light");
}

/**
 * Sun/moon switch for the light theme. The new theme spreads from the button in a circle (a view
 * transition); without view transitions, or with reduced motion, it switches at once. The choice is remembered.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const { sfx } = useGame();
  const mask = useId();

  // React's development remount clears attributes the inline script put on <html>; put the saved
  // theme back before paint. In production this changes nothing.
  useLayoutEffect(() => apply(saved()), []);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = current() === "light" ? "dark" : "light";
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private mode: the switch still works for this visit.
    }
    sfx("click");

    const root = document.documentElement;
    root.setAttribute("data-theme-switching", "");
    const settle = () => root.removeAttribute("data-theme-switching");

    if (typeof document.startViewTransition !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply(next);
      requestAnimationFrame(() => requestAnimationFrame(settle));
      return;
    }

    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const vt = document.startViewTransition(() => apply(next));
    vt.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 750, easing: "cubic-bezier(0.7, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    vt.finished.finally(settle);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={theme === "light"}
      aria-label="Light mode"
      title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
      className={cn(
        "tt-btn grid size-9 place-items-center rounded-xl text-text/80 transition-colors hover:bg-chalk/5 hover:text-chalk light:text-gold light:hover:text-gold",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="tt size-[19px] overflow-visible" fill="none" aria-hidden>
        <mask id={mask}>
          <rect x="-4" y="-4" width="32" height="32" fill="#fff" />
          <circle className="tt-bite" cx="16.5" cy="7.5" r="6.8" fill="#000" />
        </mask>
        <g className="tt-spin">
          <g className="tt-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <path key={a} d="M12 1.6v2.4" transform={`rotate(${a} 12 12)`} />
            ))}
          </g>
        </g>
        <circle className="tt-disc" cx="12" cy="12" r="8.5" fill="currentColor" mask={`url(#${mask})`} />
        <path className="tt-star" d="M18 4.1Q18.4 6.1 20.4 6.5Q18.4 6.9 18 8.9Q17.6 6.9 15.6 6.5Q17.6 6.1 18 4.1Z" fill="currentColor" />
      </svg>
    </button>
  );
}
