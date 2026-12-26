"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

export const TACTILE_SPRING = {
  type: "spring" as const,
  stiffness: 280,
  damping: 24,
  mass: 0.9,
};

function useCanHoverFinePointer() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return canHover;
}

interface TextMaskRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function TextMaskReveal({
  children,
  className = "",
  delay = 0,
}: TextMaskRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: "105%", clipPath: "inset(0 0 100% 0)" }}
        whileInView={{ y: "0%", clipPath: "inset(0 0 0% 0)" }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ ...TACTILE_SPRING, stiffness: 240, damping: 26, delay }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface MagneticWrapperProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  cursorText?: string;
}

export function MagneticWrapper({
  children,
  className = "",
  strength = 0.28,
  cursorText,
}: MagneticWrapperProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const canHover = useCanHoverFinePointer();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, TACTILE_SPRING);
  const y = useSpring(rawY, TACTILE_SPRING);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !canHover || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = Math.max(-8, Math.min(8, (e.clientX - centerX) * strength));
    const deltaY = Math.max(-6, Math.min(6, (e.clientY - centerY) * strength));
    rawX.set(deltaX);
    rawY.set(deltaY);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={prefersReduced || !canHover ? undefined : { x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={{ scale: 0.97 }}
      transition={TACTILE_SPRING}
      data-cursor={cursorText}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface TiltSpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  accentColor?: "terracotta" | "sage" | "ochre";
  cursorText?: string;
  onClick?: () => void;
  layoutId?: string;
  maxTilt?: number;
  disabled?: boolean;
}

const ACCENT_SPOTLIGHT_RGB: Record<"terracotta" | "sage" | "ochre", string> = {
  terracotta: "224, 109, 83",
  sage: "82, 168, 144",
  ochre: "217, 160, 91",
};

export function TiltSpotlightCard({
  children,
  className = "",
  accentColor = "terracotta",
  cursorText = "Inspect Pipeline →",
  onClick,
  layoutId,
  maxTilt = 6,
  disabled = false,
}: TiltSpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const canHover = useCanHoverFinePointer();

  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, TACTILE_SPRING);
  const rotateY = useSpring(rawRotateY, TACTILE_SPRING);

  const rgb = ACCENT_SPOTLIGHT_RGB[accentColor];
  const borderGlow = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, rgba(${rgb}, 0.28), transparent 72%)`;
  const innerSpotlight = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, rgba(${rgb}, 0.09), transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    mouseX.set(localX);
    mouseY.set(localY);

    if (prefersReduced || !canHover) return;
    const normX = (localX / rect.width - 0.5) * 2;
    const normY = (localY / rect.height - 0.5) * 2;
    rawRotateY.set(normX * maxTilt);
    rawRotateX.set(-normY * maxTilt);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      layoutId={layoutId}
      onClick={disabled ? undefined : onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={
        !disabled && !prefersReduced && canHover ? { y: -3 } : undefined
      }
      whileTap={!disabled && onClick ? { scale: 0.99 } : undefined}
      transition={TACTILE_SPRING}
      data-cursor={disabled ? undefined : cursorText}
      style={
        disabled || prefersReduced || !canHover
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 1100,
              transformStyle: "preserve-3d",
            }
      }
      className={`group relative rounded-2xl p-[1px] transition-colors ${className}`}
    >
      {!disabled && !prefersReduced && canHover && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: borderGlow }}
        />
      )}

      <div className="tactile-card relative h-full w-full overflow-hidden rounded-2xl">
        {!disabled && !prefersReduced && canHover && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: innerSpotlight }}
          />
        )}
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </motion.div>
  );
}

type CursorMode =
  | { kind: "dot" }
  | { kind: "pill"; label: string }
  | { kind: "display" }
  | { kind: "lens"; label: string };

export function CustomCursor() {
  const prefersReduced = useReducedMotion();
  const canHover = useCanHoverFinePointer();
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>({ kind: "dot" });
  const [isPressed, setIsPressed] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, TACTILE_SPRING);
  const y = useSpring(rawY, TACTILE_SPRING);

  useEffect(() => {
    if (prefersReduced || !canHover) {
      document.body.classList.remove("custom-cursor-active");
      return;
    }

    document.body.classList.add("custom-cursor-active");

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      const lensTarget = target?.closest(
        "[data-cursor-lens]"
      ) as HTMLElement | null;
      const displayTarget = target?.closest(
        "[data-cursor-display]"
      ) as HTMLElement | null;
      const pillTarget = target?.closest("[data-cursor]") as HTMLElement | null;

      if (lensTarget) {
        setMode({
          kind: "lens",
          label:
            lensTarget.getAttribute("data-cursor-lens") || "DRAG / INSPECT",
        });
      } else if (displayTarget) {
        setMode({ kind: "display" });
      } else if (pillTarget) {
        const label = pillTarget.getAttribute("data-cursor");
        setMode(label ? { kind: "pill", label } : { kind: "dot" });
      } else {
        setMode({ kind: "dot" });
      }
    };

    const onLeave = () => {
      setVisible(false);
      setMode({ kind: "dot" });
    };
    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, [prefersReduced, canHover, rawX, rawY, visible]);

  if (prefersReduced || !canHover) return null;

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[110] ${
        mode.kind === "display" ? "mix-blend-difference" : ""
      }`}
      style={{ x, y }}
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={TACTILE_SPRING}
    >
      <motion.div
        animate={{
          scale: isPressed ? 0.9 : 1,
          x:
            mode.kind === "display"
              ? -30
              : mode.kind === "lens"
                ? -28
                : mode.kind === "pill"
                  ? 14
                  : -6,
          y:
            mode.kind === "display"
              ? -30
              : mode.kind === "lens"
                ? -28
                : mode.kind === "pill"
                  ? 14
                  : -6,
        }}
        transition={TACTILE_SPRING}
        className="flex items-center justify-center"
      >
        {mode.kind === "display" ? (
          <motion.div
            initial={{ scale: 0.6, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={TACTILE_SPRING}
            className="h-16 w-16 rounded-full border-2 border-[#F2EFE9] bg-[#F2EFE9]/15"
          />
        ) : mode.kind === "lens" ? (
          <motion.div
            initial={{ scale: 0.75, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={TACTILE_SPRING}
            className="flex h-14 items-center gap-2 rounded-full border border-[var(--accent-sage)]/70 bg-[var(--bg-surface-elevated)]/90 px-3.5 text-[10px] font-semibold tracking-wider text-[var(--text-primary)] shadow-xl backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full border border-[var(--accent-sage)] bg-[var(--accent-sage)]/40" />
            <span className="font-mono-tabular">{mode.label}</span>
          </motion.div>
        ) : mode.kind === "pill" ? (
          <motion.div
            key={mode.label}
            initial={{ opacity: 0.7, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={TACTILE_SPRING}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-[11px] font-medium tracking-wide text-[var(--text-primary)] shadow-lg backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-terracotta)]" />
            <span className="font-mono-tabular">{mode.label}</span>
          </motion.div>
        ) : (
          <div className="h-3 w-3 rounded-full border border-[var(--accent-terracotta)] bg-[var(--accent-terracotta)]/80 shadow-sm" />
        )}
      </motion.div>
    </motion.div>
  );
}
