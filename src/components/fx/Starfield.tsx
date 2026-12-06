"use client";

import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number; // depth 0.2 (far) to 1 (near): size, brightness, drift and parallax
  r: number;
  tw: number; // twinkle phase
  c: number; // palette index
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
}

/** "#f4f1e6" → "244,241,230", for building rgba() strings. */
function channels(hex: string, fallback: string) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

/**
 * Night sky for the hero and the launch pad: twinkling stars with mouse parallax and the
 * occasional shooting star. Pauses off-screen and in hidden tabs; draws one still frame for reduced motion.
 * Colours come from the theme where the canvas sits: on paper the stars turn to pencil specks.
 */
export function Starfield({ density = 1, meteors = true, className = "" }: { density?: number; meteors?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let shooting: Meteor[] = [];
    let raf = 0;
    let visible = true;
    let nextMeteor = performance.now() + 1800;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    // Read from the canvas, not <html>, so a section pinned to the dark theme keeps white stars.
    const palette = () => {
      const cs = getComputedStyle(canvas);
      const chalk = cs.getPropertyValue("--color-chalk").trim() || "#f4f1e6";
      return {
        stars: [chalk, cs.getPropertyValue("--color-neon").trim() || "#c5f536", cs.getPropertyValue("--color-soul").trim() || "#4a86ff"],
        trail: channels(chalk, "244,241,230"),
        // Dark specks on paper read much heavier than light ones on the night sky
        dim: canvas.closest("[data-theme]")?.getAttribute("data-theme") === "light" ? 0.55 : 1,
      };
    };
    let colors = palette();

    const makeStar = (): Star => {
      const z = 0.2 + Math.random() * 0.8;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        z,
        r: 0.4 + z * 1.4,
        tw: Math.random() * Math.PI * 2,
        c: Math.random() < 0.8 ? 0 : Math.random() < 0.6 ? 1 : 2,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      const count = Math.min(260, Math.floor(((w * h) / 6500) * density));
      stars = Array.from({ length: count }, makeStar);
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const px = s.x - mouse.x * 18 * s.z;
        const py = s.y - mouse.y * 12 * s.z;
        const a = (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(s.tw))) * (0.35 + s.z * 0.65) * colors.dim;
        ctx.globalAlpha = a;
        ctx.fillStyle = colors.stars[s.c];
        if (s.r > 1.35) {
          // Bright stars get a little cross glint.
          ctx.fillRect(px - s.r * 2.2, py - 0.35, s.r * 4.4, 0.7);
          ctx.fillRect(px - 0.35, py - s.r * 2.2, 0.7, s.r * 4.4);
        }
        ctx.beginPath();
        ctx.arc(px, py, s.r * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const m of shooting) {
        const t = m.life / m.max;
        const tail = 90;
        const len = Math.hypot(m.vx, m.vy) || 1;
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - (m.vx / len) * tail, m.y - (m.vy / len) * tail);
        grad.addColorStop(0, `rgba(${colors.trail},${0.9 * t * colors.dim})`);
        grad.addColorStop(1, `rgba(${colors.trail},0)`);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - (m.vx / len) * tail, m.y - (m.vy / len) * tail);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const step = (now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      for (const s of stars) {
        s.tw += 0.02 + s.z * 0.025;
        s.y -= 0.04 * s.z;
        if (s.y < -4) {
          s.y = h + 4;
          s.x = Math.random() * w;
        }
      }
      if (meteors && now > nextMeteor) {
        nextMeteor = now + 3500 + Math.random() * 5000;
        const speed = 7 + Math.random() * 5;
        // Heading down and to the left, 10–30° below the horizon.
        const angle = (150 + Math.random() * 20) * (Math.PI / 180);
        shooting.push({ x: w * (0.35 + Math.random() * 0.65), y: Math.random() * h * 0.35, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 60, max: 60 });
      }
      shooting = shooting.filter((m) => {
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 1;
        return m.life > 0;
      });
    };

    const loop = (now: number) => {
      step(now);
      draw();
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };

    const start = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(loop);
    };

    resize();
    draw();
    start();

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);
    const onVis = () => !document.hidden && start();
    document.addEventListener("visibilitychange", onVis);
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth - 0.5;
      mouse.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const mo = new MutationObserver(() => {
      colors = palette();
      if (reduced) draw(); // no animation loop to pick the new colours up
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-godmode", "data-theme"] });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
    };
  }, [density, meteors]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
