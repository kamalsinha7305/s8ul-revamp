"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { GameEmblem } from "@/components/brand/GameEmblem";
import { Rocket } from "@/components/brand/Rocket";
import { Circle, Note } from "@/components/sketch/Doodles";
import { HERO_IMAGE_URL, LOGO_URL } from "@/data/site";

export interface OrbitItem {
  id: string;
  game: string;
  accent: string;
}

interface Ring {
  rx: number; // radii and centre in % of the (square) stage
  ry: number;
  tilt: number; // degrees
  speed: number; // radians per second; negative runs the other way
}

const RINGS: Ring[] = [
  { rx: 46, ry: 16, tilt: -11, speed: 0.13 },
  { rx: 33, ry: 11.5, tilt: 15, speed: -0.18 },
];
const ROCKET_RING: Ring = { rx: 40, ry: 25, tilt: 36, speed: 0.42 };

function onRing(r: Ring, theta: number) {
  const t = (r.tilt * Math.PI) / 180;
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const ex = r.rx * c;
  const ey = r.ry * s;
  return {
    x: 50 + ex * Math.cos(t) - ey * Math.sin(t),
    y: 50 + ex * Math.sin(t) + ey * Math.cos(t),
    // +1 is the near side of the ring (in front of the crest), −1 the far side
    depth: s,
    dx: -r.rx * s * Math.cos(t) - r.ry * c * Math.sin(t),
    dy: -r.rx * s * Math.sin(t) + r.ry * c * Math.cos(t),
  };
}

function itemStyle(x: number, y: number, depth: number, rotate = 0) {
  const k = (depth + 1) / 2;
  return {
    transform: `translate(${x.toFixed(2)}cqw, ${y.toFixed(2)}cqh) translate(-50%, -50%) scale(${(0.58 + 0.42 * k).toFixed(3)}) rotate(${rotate.toFixed(1)}deg)`,
    opacity: (0.35 + 0.65 * k).toFixed(3),
    zIndex: String(20 + Math.round(depth * 9)),
  };
}

function rocketAngle(r: Ring, p: { dx: number; dy: number }) {
  const dir = Math.sign(r.speed) || 1;
  return (Math.atan2(p.dy * dir, p.dx * dir) * 180) / Math.PI + 90;
}

/** The lower half of a tilted ring: drawn over the crest so the ring wraps around it. */
function frontArc(r: Ring) {
  return `M ${50 + r.rx} 50 A ${r.rx} ${r.ry} 0 0 1 ${50 - r.rx} 50`;
}

/**
 * Hero visual: the S8UL crest with every division's emblem orbiting it on two tilted rings,
 * and the rocket on a faster orbit of its own. Leans toward the mouse. Static for reduced motion.
 */
export function OrbitHero({ items }: { items: OrbitItem[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rocketRef = useRef<HTMLDivElement>(null);

  // Split the emblems between the two rings and space them evenly.
  const placed = items.map((item, i) => {
    const ring = i % 2;
    const onThis = items.filter((_, j) => j % 2 === ring).length;
    const slot = Math.floor(i / 2);
    return { item, ring, phase: (slot / onThis) * Math.PI * 2 + ring * 0.4 };
  });
  const rocketStart = onRing(ROCKET_RING, 2.2);

  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let last = 0;
    let time = 0;
    let visible = true;
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };

    const frame = (now: number) => {
      const dt = last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      time += dt;

      placed.forEach((p, i) => {
        const node = itemRefs.current[i];
        if (!node) return;
        const ring = RINGS[p.ring];
        const pt = onRing(ring, p.phase + time * ring.speed);
        Object.assign(node.style, itemStyle(pt.x, pt.y, pt.depth));
      });
      const r = rocketRef.current;
      if (r) {
        const pt = onRing(ROCKET_RING, 2.2 + time * ROCKET_RING.speed);
        Object.assign(r.style, itemStyle(pt.x, pt.y, pt.depth, rocketAngle(ROCKET_RING, pt)));
      }

      tilt.x += (tilt.tx - tilt.x) * 0.06;
      tilt.y += (tilt.ty - tilt.y) * 0.06;
      el.style.transform = `rotateX(${(-tilt.y * 9).toFixed(2)}deg) rotateY(${(tilt.x * 11).toFixed(2)}deg)`;

      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    };
    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(el);
    const onVis = () => !document.hidden && visible && start();
    document.addEventListener("visibilitychange", onVis);
    const onMove = (e: PointerEvent) => {
      tilt.tx = e.clientX / window.innerWidth - 0.5;
      tilt.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    start();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
    };
    // `placed` is derived from `items`, which is static for the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  return (
    <div className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
      <div className="[perspective:1100px]">
        <div ref={stage} className="relative aspect-square w-full [container-type:size]" aria-hidden>
          {/* Glow and rings */}
          <div className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgb(197_245_54/0.2),transparent_68%)] blur-2xl" />
          <div className="absolute inset-[30%] animate-spin-slow rounded-full border border-dashed border-chalk/20" />
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" style={{ zIndex: 5 }}>
            {RINGS.map((r, i) => (
              <ellipse
                key={i}
                cx="50"
                cy="50"
                rx={r.rx}
                ry={r.ry}
                transform={`rotate(${r.tilt} 50 50)`}
                fill="none"
                stroke="var(--color-chalk)"
                strokeOpacity={0.16}
                strokeWidth={1.2}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <ellipse
              cx="50"
              cy="50"
              rx={ROCKET_RING.rx}
              ry={ROCKET_RING.ry}
              transform={`rotate(${ROCKET_RING.tilt} 50 50)`}
              fill="none"
              stroke="var(--color-neon)"
              strokeOpacity={0.3}
              strokeWidth={1.4}
              strokeDasharray="1 10"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="dash-flow"
            />
          </svg>

          {/* The crest */}
          <div className="absolute left-1/2 top-1/2 w-[29%] -translate-x-1/2 -translate-y-1/2" style={{ zIndex: 20 }}>
            <Circle className="absolute -inset-x-[38%] -top-[22%] h-[66%] text-neon/50" delay={1.2} strokeWidth={1.6} />
            <div className="animate-float">
              <Image
                src={LOGO_URL}
                alt=""
                width={300}
                height={402}
                loading="eager"
                className="w-full drop-shadow-[0_0_46px_rgb(197_245_54/0.35)]"
              />
            </div>
          </div>

          {/* Near halves of the rings pass in front of the crest */}
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full overflow-visible" style={{ zIndex: 20 }}>
            {RINGS.map((r, i) => (
              <path
                key={i}
                d={frontArc(r)}
                transform={`rotate(${r.tilt} 50 50)`}
                fill="none"
                stroke="var(--color-chalk)"
                strokeOpacity={0.3}
                strokeWidth={1.3}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          {placed.map((p, i) => {
            const ring = RINGS[p.ring];
            const pt = onRing(ring, p.phase);
            return (
              <div
                key={p.item.id}
                ref={(node) => {
                  itemRefs.current[i] = node;
                }}
                className="absolute left-0 top-0 will-change-transform"
                style={itemStyle(pt.x, pt.y, pt.depth)}
              >
                <span
                  className={`grid place-items-center rounded-full bg-panel-2 text-chalk shadow-[inset_0_0_0_1px_rgb(var(--fg)/0.12),0_10px_24px_-10px_var(--shade)] ${
                    p.ring === 0 ? "size-[11.5cqw]" : "size-[9.5cqw]"
                  }`}
                >
                  <GameEmblem game={p.item.id} accent={p.item.accent} className="size-[64%]" />
                </span>
              </div>
            );
          })}

          <div
            ref={rocketRef}
            className="absolute left-0 top-0 w-[4.6cqw] will-change-transform"
            style={itemStyle(rocketStart.x, rocketStart.y, rocketStart.depth, rocketAngle(ROCKET_RING, rocketStart))}
          >
            <Rocket flame="idle" />
          </div>
        </div>
      </div>

      <Note className="absolute right-0 top-[2%] z-40 text-2xl sm:text-[1.65rem]" rotate={5} arrow="down" arrowClassName="h-12 w-8 -mb-10" delay={1.4}>
        {items.length} divisions in orbit
      </Note>

      {/* Polaroid of the BMSD 2026 champions */}
      <figure className="group absolute -bottom-12 left-0 z-40 w-[30%] max-w-[210px] -rotate-[7deg] bg-day p-1.5 pb-0.5 shadow-[0_24px_50px_-18px_var(--shade)] light:bg-white transition-transform duration-500 hover:-rotate-2 hover:scale-[1.04] sm:-bottom-4 sm:left-[2%] sm:w-[38%] sm:p-2 sm:pb-1">
        <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-[4deg]" aria-hidden />
        <div className="relative aspect-[4/3] overflow-hidden bg-night">
          <Image
            src={HERO_IMAGE_URL}
            alt="iQOO SouL lifting the Battlegrounds Mobile India Showdown 2026 trophy"
            fill
            sizes="210px"
            loading="eager"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        </div>
        <figcaption className="hand py-1 text-center text-sm leading-tight text-night sm:py-1.5 sm:text-lg">BMSD 2026 champs!</figcaption>
      </figure>
    </div>
  );
}
