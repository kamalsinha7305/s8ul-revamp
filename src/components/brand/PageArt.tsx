import { cn } from "@/lib/format";

/**
 * Animated header illustrations, one per section. Pure SVG + CSS keyframes (see the art-* rules in
 * globals.css), so they render on the server and stop for reduced motion.
 */
export type ArtKind = "live" | "creators" | "videos" | "esports" | "fame" | "merch";

const INK = "#07080b";

function Live() {
  return (
    <svg viewBox="0 0 220 180" className="art overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Broadcast waves */}
      {[0, 1, 2].map((i) => (
        <g key={i} className="art-wave" style={{ animationDelay: `${i * 0.6}s` }}>
          <path d="M84 40 C 74 50, 74 70, 84 80" stroke="var(--color-live)" strokeWidth={4} />
          <path d="M136 40 C 146 50, 146 70, 136 80" stroke="var(--color-live)" strokeWidth={4} />
        </g>
      ))}
      {/* Mast */}
      <path d="M110 64 L84 168 M110 64 L136 168 M92 136 H128 M97 114 H123 M102 92 H118 M92 136 L123 114 M128 136 L97 114 M97 114 L118 92 M123 114 L102 92" stroke="var(--color-chalk)" strokeWidth={3} />
      <path d="M70 168 H150" stroke="var(--color-chalk)" strokeWidth={3} />
      <circle cx="110" cy="58" r="9" fill="var(--color-live)" className="art-beacon" />
      <circle cx="110" cy="58" r="3.5" fill="#fff" />
      {/* REC badge */}
      <g className="art-bob">
        <rect x="150" y="18" width="56" height="24" rx="12" fill="var(--color-live)" />
        <circle cx="164" cy="30" r="4" fill="#fff" className="animate-pulse" />
        <text x="174" y="35" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700" fill="#fff">LIVE</text>
      </g>
    </svg>
  );
}

function Creators() {
  const card = (rot: number, cls: string, fill: string, avatar: string) => (
    <g className={cls} style={{ "--r": `${rot}deg` } as React.CSSProperties}>
      <rect x="78" y="36" width="64" height="92" rx="10" fill="var(--color-panel-2)" stroke="var(--color-chalk)" strokeWidth={2.5} />
      <rect x="86" y="44" width="48" height="44" rx="7" fill={fill} />
      <circle cx="110" cy="62" r="11" fill={avatar} />
      <path d="M94 84 C 98 74, 122 74, 126 84" fill={avatar} />
      <path d="M88 100 H124 M88 110 H112" stroke="var(--color-chalk)" strokeOpacity={0.5} strokeWidth={3} />
    </g>
  );
  return (
    <svg viewBox="0 0 220 180" className="art overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {card(-16, "art-fan", "var(--color-soul)", "#c9d8ff")}
      {card(16, "art-fan", "var(--color-flame)", "#ffd9c4")}
      {card(0, "art-fan-mid", "var(--color-volt)", INK)}
      <path d="M150 34 C 151 40, 154 43, 160 44 C 154 45, 151 48, 150 54 C 149 48, 146 45, 140 44 C 146 43, 149 40, 150 34 Z" fill="var(--color-gold)" className="art-twinkle" />
      <path d="M58 120 C 58.7 123.4, 60.6 125.3, 64 126 C 60.6 126.7, 58.7 128.6, 58 132 C 57.3 128.6, 55.4 126.7, 52 126 C 55.4 125.3, 57.3 123.4, 58 120 Z" fill="var(--color-chalk)" className="art-twinkle-2" />
    </svg>
  );
}

function Videos() {
  return (
    <svg viewBox="0 0 220 180" className="art overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Board */}
      <rect x="40" y="72" width="140" height="92" rx="10" fill="var(--color-panel-2)" stroke="var(--color-chalk)" strokeWidth={3} />
      <path d="M40 92 H180" stroke="var(--color-chalk)" strokeWidth={3} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${52 + i * 28} 72 L${66 + i * 28} 92`} stroke="var(--color-chalk)" strokeWidth={3} />
      ))}
      <path d="M100 108 L130 126 L100 144 Z" fill="var(--color-neon)" />
      <path d="M56 112 H82 M56 126 H76 M56 140 H84" stroke="var(--color-chalk)" strokeOpacity={0.45} strokeWidth={3} />
      {/* Clapper */}
      <g className="art-clap">
        <rect x="40" y="48" width="140" height="20" rx="4" fill="var(--color-day)" stroke="var(--color-chalk)" strokeWidth={2} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${50 + i * 28} 48 L${64 + i * 28} 48 L${50 + i * 28} 68 L${36 + i * 28} 68 Z`} fill={INK} />
        ))}
      </g>
      <circle cx="44" cy="70" r="5" fill="var(--color-flame)" />
      <g className="art-pop">
        <path d="M188 40 L196 30 M194 54 L206 52 M178 30 L180 18" stroke="var(--color-gold)" strokeWidth={3.5} />
      </g>
    </svg>
  );
}

function Esports() {
  return (
    <svg viewBox="0 0 220 180" className="art overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="110" cy="92" r="62" fill="var(--color-panel-2)" stroke="var(--color-chalk)" strokeWidth={3} />
      {/* Turning meridians */}
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx="110" cy="92" rx="62" ry="62" stroke="var(--color-chalk)" strokeOpacity={0.4} strokeWidth={2} className="art-meridian" style={{ animationDelay: `${-i * 1.5}s` }} />
      ))}
      <path d="M52 70 H168 M48 92 H172 M52 114 H168" stroke="var(--color-chalk)" strokeOpacity={0.3} strokeWidth={2} />
      {/* Pins on the map */}
      <g className="art-bob">
        <path d="M128 66 C 128 66, 120 57, 120 51 C 120 46.5, 123.6 43, 128 43 C 132.4 43, 136 46.5, 136 51 C 136 57, 128 66, 128 66 Z" fill="var(--color-neon)" />
        <circle cx="128" cy="51" r="3" fill="var(--color-ink)" />
      </g>
      {/* A satellite circling the globe */}
      <circle cx="110" cy="92" r="80" stroke="var(--color-neon)" strokeOpacity={0.5} strokeWidth={2} strokeDasharray="2 9" className="dash-flow" />
      <g className="art-orbit">
        <rect x="104" y="8" width="12" height="8" rx="2" fill="var(--color-chalk)" />
        <path d="M95 12 H104 M116 12 H125" stroke="var(--color-soul)" strokeWidth={4} />
      </g>
    </svg>
  );
}

function Fame() {
  return (
    <svg viewBox="0 0 220 180" className="art overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <clipPath id="art-cup">
          <path d="M70 34 H150 V64 C 150 92, 132 108, 110 108 C 88 108, 70 92, 70 64 Z" />
        </clipPath>
      </defs>
      <g className="art-bob">
        <path d="M70 44 H52 C 48 66, 58 80, 76 84 M150 44 H168 C 172 66, 162 80, 144 84" stroke="var(--color-gold)" strokeWidth={5} />
        <path d="M70 34 H150 V64 C 150 92, 132 108, 110 108 C 88 108, 70 92, 70 64 Z" fill="var(--gold-fill)" />
        <g clipPath="url(#art-cup)">
          <rect x="40" y="20" width="16" height="110" fill="#fff" opacity={0.55} className="art-shine" />
        </g>
        <path d="M110 50 L115.5 61 L127.5 62.5 L118.8 70.8 L121 82.7 L110 77 L99 82.7 L101.2 70.8 L92.5 62.5 L104.5 61 Z" fill="var(--color-ink)" opacity={0.75} />
        <path d="M102 108 H118 L122 130 H98 Z" style={{ fill: "color-mix(in oklab, var(--color-gold) 85%, #000)" }} />
        <rect x="84" y="130" width="52" height="14" rx="3" fill="var(--color-chalk)" />
        <rect x="78" y="144" width="64" height="16" rx="3" fill="var(--color-panel-2)" stroke="var(--color-chalk)" strokeWidth={2.5} />
      </g>
      {[
        [40, 30, "art-twinkle"],
        [182, 40, "art-twinkle-2"],
        [176, 120, "art-twinkle"],
        [36, 112, "art-twinkle-2"],
      ].map(([x, y, cls]) => (
        <path
          key={`${x}-${y}`}
          d={`M${x} ${Number(y) - 9} C ${Number(x) + 1} ${Number(y) - 2}, ${Number(x) + 3} ${y}, ${Number(x) + 9} ${y} C ${Number(x) + 3} ${y}, ${Number(x) + 1} ${Number(y) + 2}, ${x} ${Number(y) + 9} C ${Number(x) - 1} ${Number(y) + 2}, ${Number(x) - 3} ${y}, ${Number(x) - 9} ${y} C ${Number(x) - 3} ${y}, ${Number(x) - 1} ${Number(y) - 2}, ${x} ${Number(y) - 9} Z`}
          fill="var(--color-gold)"
          className={String(cls)}
        />
      ))}
    </svg>
  );
}

function Merch() {
  return (
    <svg viewBox="0 0 220 180" className="art overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M40 14 H180" stroke="var(--color-chalk)" strokeOpacity={0.4} strokeWidth={3} />
      <g className="art-swing">
        <path d="M110 14 C 110 22, 102 22, 102 28 C 102 34, 110 34, 110 38" stroke="var(--color-chalk)" strokeWidth={3} />
        <path d="M110 38 L66 58 H154 Z" stroke="var(--color-chalk)" strokeWidth={3} />
        {/* Jersey */}
        <path d="M84 54 L66 62 L52 90 L70 98 L78 84 V160 H142 V84 L150 98 L168 90 L154 62 L136 54 C 132 64, 122 68, 110 68 C 98 68, 88 64, 84 54 Z" fill="var(--color-soul)" stroke={INK} strokeWidth={2.5} />
        <path d="M78 104 H142 V114 H78 Z" fill="var(--color-volt)" />
        <path d="M100 74 L104 80 L110 72 L116 80 L120 74" stroke="var(--color-gold)" strokeWidth={2.5} />
        <text x="110" y="144" textAnchor="middle" fontFamily="var(--font-display)" fontWeight={800} fontSize="22" fill="var(--color-day)">
          8
        </text>
        {/* Price tag */}
        <g className="art-tag">
          <path d="M142 86 L160 104" stroke="var(--color-chalk)" strokeWidth={1.5} />
          <path d="M156 100 L176 100 L184 112 L176 124 L156 124 Z" fill="var(--color-day)" stroke="var(--color-chalk)" strokeWidth={1.5} />
          <circle cx="160" cy="112" r="2.5" fill={INK} />
        </g>
      </g>
    </svg>
  );
}

const ART: Record<ArtKind, () => React.ReactNode> = {
  live: Live,
  creators: Creators,
  videos: Videos,
  esports: Esports,
  fame: Fame,
  merch: Merch,
};

export function PageArt({ kind, className }: { kind: ArtKind; className?: string }) {
  const A = ART[kind];
  return (
    <div className={cn("pointer-events-none select-none", className)} aria-hidden>
      <A />
    </div>
  );
}
