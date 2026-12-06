"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { DIVISIONS, PLATFORMS, type Platform } from "@/data/esports";
import { DivisionCard } from "./DivisionCard";

export function EsportsBrowser() {
  const [platform, setPlatform] = useState<Platform | "All" | "EWC">("All");
  const shown = DIVISIONS.filter((d) =>
    platform === "All" ? true : platform === "EWC" ? d.badges?.includes("EWC 2026") : d.platform === platform,
  );
  const tabs: (Platform | "All" | "EWC")[] = ["All", "EWC", ...PLATFORMS];

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const count = t === "All" ? DIVISIONS.length : t === "EWC" ? DIVISIONS.filter((d) => d.badges?.includes("EWC 2026")).length : DIVISIONS.filter((d) => d.platform === t).length;
          return (
            <button key={t} type="button" onClick={() => setPlatform(t)} aria-pressed={platform === t} className="chip">
              {t === "EWC" ? "EWC 2026" : t}
              <span className="chip-count">{count}</span>
            </button>
          );
        })}
      </div>
      <motion.div layout className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((d, i) => (
            <motion.div
              key={d.id}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 9) * 0.04 } }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <DivisionCard d={d} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
