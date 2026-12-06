"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Rocket } from "@/components/brand/Rocket";

// Set after the first client render. The server and the initial hydration never play the wipe
// (the boot screen covers the first load); every client-side navigation after that does.
let hydrated = false;

const EASE = [0.7, 0, 0.2, 1] as const;

/** Launch wipe between pages: a lime curtain lifts off the screen with a rocket riding its edge. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [animateIn] = useState(() => typeof window !== "undefined" && hydrated);
  const [vh] = useState(() => (typeof window !== "undefined" ? window.innerHeight : 900));
  useEffect(() => {
    hydrated = true;
  }, []);

  return (
    <>
      {animateIn ? (
        <>
          <motion.div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-[61] origin-top bg-ink"
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-[60] origin-top bg-volt"
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 0 }}
            transition={{ duration: 0.55, delay: 0.07, ease: EASE }}
          />
          <motion.div
            aria-hidden
            className="pointer-events-none fixed left-1/2 top-0 z-[62] w-9 -translate-x-1/2"
            initial={{ y: vh - 40, opacity: 1 }}
            animate={{ y: -140, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.04, ease: EASE }}
          >
            <Rocket flame="full" />
          </motion.div>
        </>
      ) : null}
      <motion.div initial={animateIn ? { opacity: 0, y: 14 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}>
        {children}
      </motion.div>
    </>
  );
}
