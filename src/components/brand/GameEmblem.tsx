import { cn } from "@/lib/format";

/**
 * Original, animated emblems for each title S8UL competes in. They are drawn for this site
 * (a parachute drop for BGMI, a frying pan for PUBG, a knight for chess…), not copies of the
 * games' trademarked logos. Pure SVG + CSS keyframes, so they work in server components.
 */
export type EmblemId =
  | "bgmi"
  | "pokemon-unite"
  | "honor-of-kings"
  | "valorant"
  | "league-of-legends"
  | "apex"
  | "pubg"
  | "warzone"
  | "fortnite"
  | "free-fire"
  | "mlbb"
  | "ea-fc"
  | "fgc"
  | "chess"
  | "trackmania"
  | "pokemon-go"
  | "default";

const DARK = "#0c0e12";

type Anim = (cls: string) => string | undefined;

const EMBLEMS: Record<EmblemId, (a: Anim) => React.ReactNode> = {
  // Airdrop: a parachute and crate swinging in the wind.
  bgmi: (a) => (
    <g className={a("em-swing")}>
      <path d="M7 19 C 9 8, 39 8, 41 19 C 37 16.5, 34 16.5, 31 19 C 28 16.5, 25.5 16.5, 24 19 C 22.5 16.5, 20 16.5, 17 19 C 14 16.5, 11 16.5, 7 19 Z" fill="var(--em)" />
      <path d="M17 19 C 18 12.5, 21 9.5, 24 9 M31 19 C 30 12.5, 27 9.5, 24 9" strokeWidth={1.3} opacity={0.55} />
      <path d="M8 19.5 L21 33 M24 19.5 V33 M40 19.5 L27 33" strokeWidth={1.4} />
      <rect x="18.5" y="32.5" width="11" height="10" rx="1.6" fill="currentColor" fillOpacity={0.14} />
      <path d="M18.5 37.5 H29.5 M24 32.5 V42.5" strokeWidth={1.3} />
    </g>
  ),
  // An energy orb with a crackling bolt and a satellite spark.
  "pokemon-unite": (a) => (
    <>
      <circle cx="24" cy="24" r="15" fill="currentColor" fillOpacity={0.08} />
      <circle cx="24" cy="24" r="15" stroke="var(--em)" strokeWidth={2} className={a("em-ping")} />
      <path d="M27 9.5 L16.5 26 H23.5 L20.5 38.5 L31.5 21.5 H24.5 Z" fill="var(--em)" className={a("em-zap")} />
      <g className={a("em-orbit")}>
        <circle cx="24" cy="6.2" r="1.9" fill="currentColor" stroke="none" />
      </g>
    </>
  ),
  // A crown with glinting jewels.
  "honor-of-kings": (a) => (
    <g className={a("em-bob")}>
      <path d="M8 35 L9.5 15.5 L18 23.5 L24 11.5 L30 23.5 L38.5 15.5 L40 35 Z" fill="var(--em)" />
      <path d="M8.5 40 H39.5" strokeWidth={2.6} />
      <path d="M13 30 H35" strokeWidth={1.3} opacity={0.55} />
      <circle cx="9.5" cy="13.5" r="2.4" fill="currentColor" stroke="none" className={a("em-twinkle")} />
      <circle cx="24" cy="9" r="2.6" fill="currentColor" stroke="none" className={a("em-twinkle-2")} />
      <circle cx="38.5" cy="13.5" r="2.4" fill="currentColor" stroke="none" className={a("em-twinkle-3")} />
      <path d="M24 25.5 l2.6 2.6 l-2.6 2.6 l-2.6 -2.6 Z" fill="currentColor" stroke="none" />
    </g>
  ),
  // A kunai and the slash it leaves behind.
  valorant: (a) => (
    <>
      <path d="M17 44 C 29 43, 39 36, 44 24" stroke="var(--em)" strokeWidth={2.2} pathLength={100} className={a("em-draw")} />
      <g className={a("em-bob")}>
        <path d="M39 9 L36.5 19.5 L21.5 34.5 L13.5 26.5 L28.5 11.5 Z" fill="var(--em)" />
        <path d="M38 10 L17.5 30.5" strokeWidth={1.2} opacity={0.55} />
        <path d="M11.5 23 L25 36.5" strokeWidth={2.6} />
        <path d="M17.5 30.5 L10.5 37.5" strokeWidth={3.4} />
        <circle cx="8.3" cy="39.7" r="2.8" />
      </g>
    </>
  ),
  // A hextech-style crystal with a sparkle.
  "league-of-legends": (a) => (
    <>
      <g className={a("em-bob")}>
        <path d="M24 5 L36 18 L24 43 L12 18 Z" fill="var(--em)" />
        <path d="M12 18 H36 M19 18 L24 5 L29 18 L24 43 L19 18" strokeWidth={1.3} opacity={0.55} />
        <path d="M20.5 13 L22.5 9.5" stroke="#fff" strokeWidth={1.6} opacity={0.8} />
      </g>
      <path d="M39 6 C 39.4 8.6, 40.4 9.6, 43 10 C 40.4 10.4, 39.4 11.4, 39 14 C 38.6 11.4, 37.6 10.4, 35 10 C 37.6 9.6, 38.6 8.6, 39 6 Z" fill="currentColor" stroke="none" className={a("em-twinkle")} />
    </>
  ),
  // A summit with a planted flag, and chevrons climbing past it.
  apex: (a) => (
    <>
      <path d="M4 41 L17.5 20 L23.5 27.5 L31 14.5 L44 41 Z" fill="var(--em)" />
      <path d="M27.4 20.6 L31 14.5 L34.6 20.6 L32.2 19.4 L30.4 21.4 Z" fill="currentColor" stroke="none" />
      <path d="M31 14.5 V5.5" strokeWidth={1.6} />
      <path d="M31 5.5 L38 8 L31 10.5 Z" fill="currentColor" stroke="none" className={a("em-twinkle")} />
      <g className={a("em-rise")}>
        <path d="M9 16 L13 12 L17 16" stroke="var(--em)" strokeWidth={2.4} />
      </g>
      <g className={a("em-rise-2")}>
        <path d="M9 16 L13 12 L17 16" stroke="var(--em)" strokeWidth={2.4} />
      </g>
    </>
  ),
  // The legendary frying pan, mid "ding".
  pubg: (a) => (
    <>
      <g className={a("em-wobble")}>
        <path d="M29.5 29.5 L41 41" strokeWidth={4.6} />
        <circle cx="20" cy="20" r="14" fill="var(--em)" />
        <circle cx="20" cy="20" r="9.5" fill="currentColor" fillOpacity={0.16} strokeWidth={1.3} />
        <path d="M12.5 15.5 C 14.5 12.5, 17.5 11.2, 21 11" stroke="#fff" strokeWidth={1.6} opacity={0.75} />
      </g>
      <g className={a("em-flash")} strokeWidth={1.8}>
        <path d="M37 7 L39.5 3.5 M41.5 11 L45 9.8 M41.5 16.5 L45 17.6" />
      </g>
    </>
  ),
  // The closing circle, centred on a crosshair.
  warzone: (a) => (
    <>
      <circle cx="24" cy="24" r="19" stroke="currentColor" strokeOpacity={0.2} strokeWidth={1.2} />
      <circle cx="24" cy="24" r="19" stroke="var(--em)" strokeWidth={2.2} strokeDasharray="3 3.2" className={a("em-shrink")} />
      <path d="M24 11 V18 M24 30 V37 M11 24 H18 M30 24 H37" strokeWidth={2.4} />
      <circle cx="24" cy="24" r="2.4" fill="var(--em)" stroke="none" />
    </>
  ),
  // A pickaxe, mid-swing.
  fortnite: (a) => (
    <g className={a("em-pick")}>
      <path d="M15 42 L27 12.5" strokeWidth={3.6} />
      <path d="M10 15 C 18 6, 34 5, 42 13 C 36 10.5, 30 10.5, 27 12.5 C 22 11, 16 12, 10 15 Z" fill="var(--em)" />
    </g>
  ),
  // A flickering flame with a white-hot core.
  "free-fire": (a) => (
    <>
      <g className={a("em-flicker")}>
        <path d="M24 4 C 31 13, 39 18, 37 30 C 35.5 38.5, 30 43.5, 24 43.5 C 17 43.5, 11 38.5, 11 30.5 C 11 23, 16.5 20.5, 19 12.5 C 21.5 16.5, 22 19, 23 21.5 C 26 16.5, 26.5 10.5, 24 4 Z" fill="var(--em)" />
      </g>
      <g className={a("em-flicker-2")}>
        <path d="M24 25 C 28.5 29, 31 32, 30 36.5 C 29.2 40.2, 26.8 41.5, 24 41.5 C 20.8 41.5, 18.5 39.5, 18.5 36.2 C 18.5 32.5, 21.8 30.5, 24 25 Z" fill="currentColor" stroke="none" />
      </g>
    </>
  ),
  // Two blades clashing, with a spark.
  mlbb: (a) => (
    <>
      <g className={a("em-clash-l")}>
        <path d="M8 6 L11 6 L32 27 L29 30 L8 9 Z" fill="var(--em)" />
        <path d="M26 33 L35 24" strokeWidth={2.6} />
        <path d="M31.5 31.5 L38.5 38.5" strokeWidth={3.4} />
        <circle cx="40" cy="40" r="2" fill="currentColor" stroke="none" />
      </g>
      <g className={a("em-clash-r")}>
        <path d="M40 6 L37 6 L16 27 L19 30 L40 9 Z" fill="var(--em)" />
        <path d="M22 33 L13 24" strokeWidth={2.6} />
        <path d="M16.5 31.5 L9.5 38.5" strokeWidth={3.4} />
        <circle cx="8" cy="40" r="2" fill="currentColor" stroke="none" />
      </g>
      <g className={a("em-clash-spark")} strokeWidth={1.8}>
        <path d="M24 12.5 V8.5 M19.5 14 L16.8 11.3 M28.5 14 L31.2 11.3" />
      </g>
    </>
  ),
  // A spinning, bouncing football.
  "ea-fc": (a) => (
    <>
      <ellipse cx="24" cy="44" rx="9" ry="1.8" fill="currentColor" stroke="none" opacity={0.4} className={a("em-shadow")} />
      <g className={a("em-bounce")}>
        <g className={a("em-spin")}>
          <circle cx="24" cy="22" r="15" fill="currentColor" fillOpacity={0.1} />
          <path d="M24 15.5 L30.2 20 L27.8 27.3 H20.2 L17.8 20 Z" fill="var(--em)" />
          <path d="M24 15.5 V7 M30.2 20 L38.2 17.4 M27.8 27.3 L32.8 34.2 M20.2 27.3 L15.2 34.2 M17.8 20 L9.8 17.4" strokeWidth={1.6} />
        </g>
      </g>
    </>
  ),
  // An arcade stick: the lever wiggles, the buttons get mashed.
  fgc: (a) => (
    <>
      <rect x="4.5" y="26" width="39" height="15" rx="4.5" fill="currentColor" fillOpacity={0.1} />
      <g className={a("em-stick")}>
        <path d="M13 27 V15.5" strokeWidth={2.8} />
        <circle cx="13" cy="11.5" r="5.5" fill="var(--em)" />
      </g>
      <circle cx="26.5" cy="31.5" r="2.5" fill="var(--em)" stroke="none" className={a("em-press")} />
      <circle cx="32.5" cy="31.5" r="2.5" fill="currentColor" stroke="none" className={a("em-press-2")} />
      <circle cx="38.5" cy="31.5" r="2.5" fill="currentColor" stroke="none" opacity={0.7} className={a("em-press-3")} />
      <circle cx="29.5" cy="36.8" r="2.2" fill="currentColor" stroke="none" opacity={0.5} />
      <circle cx="35.5" cy="36.8" r="2.2" fill="var(--em)" stroke="none" opacity={0.7} />
    </>
  ),
  // A knight making its L-shaped hop.
  chess: (a) => (
    <>
      <g className={a("em-hop")}>
        <path d="M16 36 C 16 30, 19 27, 22 24.5 C 18.5 25, 14.5 23.5, 13 20.5 L 19.5 12.5 C 21 9.5, 24.5 7.5, 28.5 8.5 C 34.5 10, 37 16.5, 36 24 C 35.2 29.5, 33 33, 32 36 Z" fill="var(--em)" />
        <circle cx="25.5" cy="14.5" r="1.6" fill="currentColor" stroke="none" />
        <path d="M27.5 8.6 L26.6 4.4 L30.8 7.6" strokeWidth={1.8} />
      </g>
      <path d="M12 41.5 H36 M14 37.8 H34" strokeWidth={2.8} />
    </>
  ),
  // A race car with spinning wheels and speed lines.
  trackmania: (a) => (
    <>
      <path d="M3 39.5 H45" strokeWidth={1.4} opacity={0.35} strokeDasharray="4 4" />
      <g className={a("em-rumble")}>
        <path d="M5 31 C 6 26, 9 24.5, 14 24 L 21 19 C 23 17.8, 25 17.5, 28 17.5 H 32 C 35 17.5, 37.5 19.5, 39.5 23 C 42.5 24, 44 26.5, 44 31 V 33 H 5 Z" fill="var(--em)" />
        <path d="M22.5 23.5 L 25.5 20 H 31.5 L 34 23.5 Z" fill={DARK} stroke="none" opacity={0.85} />
      </g>
      <g className={a("em-wheel-a")}>
        <circle cx="14" cy="33" r="4.5" fill={DARK} />
        <path d="M14 29.5 V36.5 M10.5 33 H17.5" strokeWidth={1.2} />
      </g>
      <g className={a("em-wheel-b")}>
        <circle cx="34" cy="33" r="4.5" fill={DARK} />
        <path d="M34 29.5 V36.5 M30.5 33 H37.5" strokeWidth={1.2} />
      </g>
      <g strokeWidth={1.8}>
        <path className={a("em-speed")} d="M1.5 21 H8" />
        <path className={a("em-speed-2")} d="M1 27 H6" />
      </g>
    </>
  ),
  // A bouncing map pin with a ripple where it lands.
  "pokemon-go": (a) => (
    <>
      <ellipse cx="24" cy="43" rx="8" ry="2.4" stroke="var(--em)" strokeWidth={1.6} className={a("em-ripple")} />
      <g className={a("em-pin")}>
        <path d="M24 41 C 24 41, 11.5 27.5, 11.5 18.5 C 11.5 11.5, 17 6, 24 6 C 31 6, 36.5 11.5, 36.5 18.5 C 36.5 27.5, 24 41, 24 41 Z" fill="var(--em)" />
        <circle cx="24" cy="18.5" r="5.5" fill={DARK} />
        <circle cx="24" cy="18.5" r="2" fill="currentColor" stroke="none" />
      </g>
    </>
  ),
  // A gamepad, for anything without its own emblem.
  default: (a) => (
    <g className={a("em-bob")}>
      <path d="M10 18 C 6 18 4 23 4 30 C 4 36 6 39 9 39 C 12 39 14 34 17 32 H31 C34 34 36 39 39 39 C 42 39 44 36 44 30 C 44 23 42 18 38 18 Z" fill="var(--em)" />
      <path d="M13 25 V31 M10 28 H16" strokeWidth={2} />
      <circle cx="33" cy="26" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="37" cy="30" r="1.8" fill="currentColor" stroke="none" />
    </g>
  ),
};

const ALIASES: [RegExp, EmblemId][] = [
  [/^(bgmi|pubg mobile|battlegrounds mobile)/i, "bgmi"],
  [/pubg/i, "pubg"],
  [/pok[eé]mon unite/i, "pokemon-unite"],
  [/pok[eé]mon go/i, "pokemon-go"],
  [/honor of kings/i, "honor-of-kings"],
  [/valorant/i, "valorant"],
  [/league of legends/i, "league-of-legends"],
  [/apex/i, "apex"],
  [/warzone|call of duty/i, "warzone"],
  [/fortnite/i, "fortnite"],
  [/free ?fire/i, "free-fire"],
  [/mobile legends|mlbb/i, "mlbb"],
  [/ea sports fc|fifa/i, "ea-fc"],
  [/tekken|street fighter|sf6|fatal fury/i, "fgc"],
  [/chess/i, "chess"],
  [/trackmania/i, "trackmania"],
];

/** Picks the emblem for a division id or a game name ("PUBG Mobile", "VALORANT"). */
export function emblemFor(idOrName: string | undefined): EmblemId {
  if (!idOrName) return "default";
  if (idOrName in EMBLEMS) return idOrName as EmblemId;
  return ALIASES.find(([re]) => re.test(idOrName))?.[1] ?? "default";
}

export function GameEmblem({
  game,
  accent = "#c5f536",
  animated = true,
  className,
  title,
}: {
  game: string | undefined;
  accent?: string;
  animated?: boolean;
  className?: string;
  title?: string;
}) {
  const id = emblemFor(game);
  const a: Anim = (cls) => (animated ? cls : undefined);
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("emblem shrink-0 overflow-visible", className)}
      style={{ "--em-base": accent } as React.CSSProperties}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {EMBLEMS[id](a)}
    </svg>
  );
}
