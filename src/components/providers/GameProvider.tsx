"use client";

import { Suspense, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ACHIEVEMENTS, SECTION_ACHIEVEMENT, SECTIONS, levelFor, type AchievementId } from "@/lib/game/achievements";
import { playSfx, type Sfx } from "@/lib/game/sounds";
import { fireConfetti } from "@/components/fx/Confetti";
import { SketchFrame } from "@/components/sketch/SketchFrame";

const STORAGE_KEY = "s8ul:game:v1";
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

interface Saved {
  xp: number;
  unlocked: Partial<Record<AchievementId, number>>;
  visited: string[];
  sound: boolean;
}

export interface Toast {
  id: number;
  kind: "achievement" | "live" | "info";
  title: string;
  body: string;
  icon: string;
  xp?: number;
  href?: string;
}

interface GameContextValue {
  xp: number;
  level: number;
  rank: string;
  progress: number;
  unlocked: Partial<Record<AchievementId, number>>;
  unlock: (id: AchievementId) => void;
  sound: boolean;
  toggleSound: () => void;
  sfx: (kind: Sfx) => void;
  godMode: boolean;
  notify: (t: Omit<Toast, "id">) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside <GameProvider>");
  return ctx;
}

function load(): Saved {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { xp: 0, unlocked: {}, visited: [], sound: false, ...JSON.parse(raw) };
  } catch {}
  return { xp: 0, unlocked: {}, visited: [], sound: false };
}

/** Reports the current path to the provider. Lives in its own Suspense leaf because it reads the URL. */
function SectionTracker({ onPath }: { onPath: (path: string) => void }) {
  const pathname = usePathname();
  useEffect(() => onPath(pathname), [pathname, onPath]);
  return null;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Saved>({ xp: 0, unlocked: {}, visited: [], sound: false });
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [godMode, setGodMode] = useState(false);
  const soundRef = useRef(false);
  const stateRef = useRef(state);
  const godModeRef = useRef(false);
  const [pathname, setPathname] = useState("");

  useEffect(() => {
    stateRef.current = state;
    soundRef.current = state.sound;
  }, [state]);

  // Load saved progress after mount (localStorage is not available during prerender).
  useEffect(() => {
    const saved = load();
    stateRef.current = saved;
    soundRef.current = saved.sound;
    godModeRef.current = sessionStorage.getItem("s8ul:godmode") === "1";
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from browser storage */
    setState(saved);
    setHydrated(true);
    setGodMode(godModeRef.current);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-godmode", godMode);
  }, [godMode]);

  const sfx = useCallback((kind: Sfx) => {
    if (soundRef.current) playSfx(kind);
  }, []);

  const notify = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4800);
  }, []);

  const unlock = useCallback(
    (id: AchievementId) => {
      if (stateRef.current.unlocked[id]) return;
      const a = ACHIEVEMENTS[id];
      const next = { ...stateRef.current, xp: stateRef.current.xp + a.xp, unlocked: { ...stateRef.current.unlocked, [id]: Date.now() } };
      stateRef.current = next;
      setState(next);
      notify({ kind: "achievement", title: a.title, body: a.description, icon: a.icon, xp: a.xp });
      sfx("unlock");
    },
    [notify, sfx],
  );

  // Section visits, first boot, night owl, completionist.
  useEffect(() => {
    if (!hydrated) return;
    unlock("first-boot");
    const h = new Date().getHours();
    if (h < 5) unlock("night-owl");
    const section = SECTIONS.find((s) => pathname === s || pathname.startsWith(`${s}/`));
    if (!section) return;
    const ach = SECTION_ACHIEVEMENT[section];
    if (ach) unlock(ach);
    if (!stateRef.current.visited.includes(section)) {
      const visited = [...stateRef.current.visited, section];
      const next = { ...stateRef.current, visited };
      stateRef.current = next;
      setState(next);
      if (SECTIONS.every((s) => visited.includes(s))) unlock("completionist");
    }
  }, [pathname, hydrated, unlock]);

  // Konami code → God Mode.
  useEffect(() => {
    let pos = 0;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = key === KONAMI[pos] ? pos + 1 : key === KONAMI[0] ? 1 : 0;
      if (pos === KONAMI.length) {
        pos = 0;
        const next = !godModeRef.current;
        godModeRef.current = next;
        sessionStorage.setItem("s8ul:godmode", next ? "1" : "0");
        setGodMode(next);
        if (next) {
          fireConfetti({ count: 160 });
          if (soundRef.current) playSfx("godmode");
          notify({ kind: "info", title: "GOD MODE ACTIVATED", body: "Gold everything. Enter the code again to turn it off.", icon: "⚡" });
        }
        unlock("god-mode");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [notify, unlock]);

  // Hover blips on interactive elements (only when sound is on).
  useEffect(() => {
    let last: Element | null = null;
    const onOver = (e: PointerEvent) => {
      if (!soundRef.current || e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest("a, button, [data-sfx]");
      if (el && el !== last) {
        last = el;
        playSfx("hover");
      } else if (!el) last = null;
    };
    const onClick = (e: MouseEvent) => {
      if (soundRef.current && (e.target as Element | null)?.closest("a, button, [data-sfx]")) playSfx("click");
    };
    document.addEventListener("pointerover", onOver);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const toggleSound = useCallback(() => {
    const next = { ...stateRef.current, sound: !stateRef.current.sound };
    stateRef.current = next;
    soundRef.current = next.sound;
    setState(next);
    if (next.sound) playSfx("click");
  }, []);

  const value = useMemo<GameContextValue>(() => {
    const lv = levelFor(state.xp);
    return { xp: state.xp, ...lv, unlocked: state.unlocked, unlock, sound: state.sound, toggleSound, sfx, godMode, notify };
  }, [state, unlock, toggleSound, sfx, godMode, notify]);

  return (
    <GameContext.Provider value={value}>
      <Suspense fallback={null}>
        <SectionTracker onPath={setPathname} />
      </Suspense>
      {children}
      <ToastStack toasts={toasts} onClose={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
    </GameContext.Provider>
  );
}

function ToastStack({ toasts, onClose }: { toasts: Toast[]; onClose: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[min(92vw,360px)] flex-col gap-3" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const live = t.kind === "live";
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 40, rotate: 4, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, rotate: 6, transition: { duration: 0.22 } }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className="pointer-events-auto"
            >
              <button
                type="button"
                onClick={() => onClose(t.id)}
                className="card-solid relative block w-full overflow-hidden p-4 text-left !bg-panel-2/95 backdrop-blur-xl"
              >
                <SketchFrame radius={20} className={live ? "text-live/70" : "text-neon/60"} />
                <span
                  className={`absolute inset-x-0 top-0 h-[3px] ${live ? "bg-live" : "bg-neon"}`}
                  aria-hidden
                />
                <span className="flex items-start gap-3">
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-full text-lg font-bold ${live ? "bg-live text-white" : "bg-volt text-night"}`}
                    aria-hidden
                  >
                    {t.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`hand block text-xl ${live ? "text-live" : "text-neon"}`}>
                      {t.kind === "achievement" ? "achievement unlocked!" : live ? "they're live!" : "system"}
                    </span>
                    <span className="mt-0.5 block font-display text-lg font-bold leading-tight tracking-tight text-chalk">{t.title}</span>
                    <span className="mt-0.5 block text-sm text-mute">{t.body}</span>
                  </span>
                  {t.xp ? <span className="rounded-full bg-neon/12 px-2 py-0.5 font-mono text-xs font-bold text-neon">+{t.xp}xp</span> : null}
                </span>
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
