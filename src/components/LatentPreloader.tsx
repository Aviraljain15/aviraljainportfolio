"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { TACTILE_SPRING } from "./MotionPrimitives";

export function LatentPreloader() {
  const prefersReduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const isDone = Boolean(prefersReduced) || done;

  useEffect(() => {
    if (prefersReduced) {
      return;
    }

    const duration = 760;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      // Ease-out curve for crisp convergence
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setDone(true), 120);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced]);

  const padded = String(progress).padStart(2, "0");

  return (
    <AnimatePresence>
      {!isDone && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ ...TACTILE_SPRING, stiffness: 220, damping: 28 }}
          aria-hidden="true"
          className="fixed inset-0 z-[120] flex flex-col justify-between bg-[var(--bg-canvas)] px-6 py-8 sm:px-12 sm:py-10"
        >
          <div className="flex items-center justify-between font-mono-tabular text-xs uppercase tracking-widest text-[var(--text-tertiary)]">
            <span>AVIRAL JAIN // RESEARCH LAB</span>
            <span>CONVERGING LATENT FIELD</span>
          </div>

          <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4">
            <div className="flex w-full items-end justify-between">
              <span className="font-mono-tabular text-xs text-[var(--accent-sage)]">
                INIT_TENSOR_MANIFOLD
              </span>
              <span className="font-mono-tabular text-5xl font-bold tracking-tight text-[var(--text-primary)] sm:text-7xl">
                {padded}
              </span>
            </div>

            <div className="h-[2px] w-full overflow-hidden rounded-full bg-[var(--border-hairline)]">
              <div
                className="h-full bg-[var(--accent-terracotta)] transition-none"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between font-mono-tabular text-[11px] text-[var(--text-tertiary)]">
            <span>MULTIMODAL CV • COGNITIVE NLP</span>
            <span>{progress}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
