import { cn } from "@/lib/format";

export type FlameState = "none" | "idle" | "full";

const FLAME_SCALE: Record<FlameState, string> = {
  none: "scale(0.2, 0)",
  idle: "scale(0.62, 0.5)",
  full: "scale(1.08, 1.2)",
};

const HULL = "M60 5 C 77 23, 88 52, 88 86 V 207 H 32 V 86 C 32 52, 43 23, 60 5 Z";

/**
 * The S8UL rocket: chalk-white hull, lime nose and band, crest-blue porthole, flame-orange fins.
 * viewBox is 120 × 300 with the nose at the top; the exhaust hangs below the nozzle (y 222+).
 * Its colours don't follow the theme (it's the same rocket on paper), except the porthole.
 */
export function Rocket({
  flame = "idle",
  rumble = false,
  className,
  flameClassName,
}: {
  flame?: FlameState;
  rumble?: boolean;
  className?: string;
  flameClassName?: string;
}) {
  return (
    <svg viewBox="0 0 120 300" className={cn("rk overflow-visible", className)} aria-hidden>
      {/* Exhaust (behind the hull) */}
      <g className={flameClassName} style={{ transform: FLAME_SCALE[flame], transformOrigin: "60px 222px", transition: "transform 0.45s cubic-bezier(0.3, 1.4, 0.5, 1)" }}>
        <g className="rk-flame">
          <path d="M34 222 C 36 252, 50 278, 60 298 C 70 278, 84 252, 86 222 Z" fill="var(--color-flame)" opacity={0.92} />
          <path d="M43 222 C 45 246, 53 264, 60 280 C 67 264, 75 246, 77 222 Z" fill="#ffc845" />
        </g>
        <g className="rk-flame-core">
          <path d="M51 222 C 52 238, 56 251, 60 262 C 64 251, 68 238, 69 222 Z" fill="#fff8e1" />
        </g>
      </g>

      <g className={rumble ? "rk-rumble" : undefined}>
        {/* Side fins */}
        <path d="M33 166 C 20 176, 11 194, 9 224 L 33 207 Z" fill="var(--color-flame)" stroke="#07080b" strokeWidth={2} strokeLinejoin="round" />
        <path d="M87 166 C 100 176, 109 194, 111 224 L 87 207 Z" fill="#d9520f" stroke="#07080b" strokeWidth={2} strokeLinejoin="round" />

        {/* Nozzle */}
        <path d="M40 205 H80 L87 223 H33 Z" fill="#2b2f37" stroke="#07080b" strokeWidth={2} strokeLinejoin="round" />
        <path d="M38 212 H82" stroke="#4a505c" strokeWidth={2} />

        {/* Hull */}
        <path d={HULL} fill="var(--color-day)" />
        {/* Shading down the right side */}
        <path d="M60 5 C 77 23, 88 52, 88 86 V 207 H 72 V 86 C 72 50, 67 24, 60 5 Z" fill="#07080b" opacity={0.13} />
        {/* Lime nose cap */}
        <path d="M60 5 C 65.5 10.5, 70 17, 73.5 25 H 46.5 C 50 17, 54.5 10.5, 60 5 Z" fill="var(--color-volt)" />
        {/* Panel seam */}
        <path d="M32 86 H88" stroke="#07080b" strokeOpacity={0.25} strokeWidth={1.5} />

        {/* Porthole */}
        <circle cx="60" cy="105" r="13" fill="#0c0e12" stroke="#2b2f37" strokeWidth={4} />
        <circle cx="60" cy="105" r="8.8" fill="var(--color-soul)" />
        <path d="M54.2 100.6 C 55.5 98, 58.2 96.6, 61.3 96.9" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.8} fill="none" />

        {/* Vertical lettering */}
        <text
          x="60"
          y="134"
          textAnchor="middle"
          fontFamily="var(--font-display)"
          fontWeight={800}
          fontSize={12}
          fill="#07080b"
          style={{ letterSpacing: 0 }}
        >
          <tspan x="60" dy="0">S</tspan>
          <tspan x="60" dy="12.5" fill="#6f9a10">8</tspan>
          <tspan x="60" dy="12.5">U</tspan>
          <tspan x="60" dy="12.5">L</tspan>
        </text>

        {/* Lime band */}
        <rect x="32" y="184" width="56" height="11" fill="var(--color-volt)" />
        <path d="M32 184 H88 M32 195 H88" stroke="#07080b" strokeOpacity={0.3} strokeWidth={1.2} />

        {/* Outline: lost against the night sky, it keeps the white hull from melting into paper */}
        <path d={HULL} fill="none" stroke="#07080b" strokeWidth={2} strokeLinejoin="round" />

        {/* Centre fin, facing us */}
        <path d="M56.5 176 H63.5 V227 C 63.5 229, 56.5 229, 56.5 227 Z" fill="var(--color-flame)" stroke="#07080b" strokeWidth={2} strokeLinejoin="round" />
      </g>
    </svg>
  );
}
