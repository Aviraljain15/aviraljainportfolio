"use client";

import React, { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import {
  ArrowDownRight,
  Award,
  Code2,
  GraduationCap,
  Layers,
} from "lucide-react";
import { MagneticWrapper, TACTILE_SPRING } from "./MotionPrimitives";
import { scrollToSection } from "./SmoothScrollProvider";

interface HeroLatentSpaceProps {
  theme: "obsidian" | "alabaster";
}

interface MeshFilamentNode {
  bx: number;
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  label: string;
  accent: "sage" | "terracotta" | "ochre";
}

const FILAMENT_NODES: Omit<MeshFilamentNode, "x" | "y" | "vx" | "vy">[] = [
  { bx: 0.16, by: 0.25, label: "CLIP ViT", accent: "sage" },
  { bx: 0.82, by: 0.22, label: "16-Feat NDI", accent: "terracotta" },
  { bx: 0.74, by: 0.56, label: "SHAP", accent: "terracotta" },
  { bx: 0.24, by: 0.72, label: "Fakeddit Audit", accent: "ochre" },
  { bx: 0.52, by: 0.34, label: "MobileNetV2", accent: "sage" },
  { bx: 0.88, by: 0.74, label: "ARIMA", accent: "ochre" },
  { bx: 0.12, by: 0.5, label: "FastAPI", accent: "sage" },
  { bx: 0.62, by: 0.78, label: "400+ DSA", accent: "ochre" },
];

const FILAMENT_EDGES: [number, number][] = [
  [0, 4],
  [4, 1],
  [1, 2],
  [2, 7],
  [7, 3],
  [3, 6],
  [6, 0],
  [4, 2],
  [2, 5],
  [4, 3],
];

const TICKER_ITEMS = [
  "RESQNET 96.3% VAL ACC",
  "NARRATIVE DEGRADATION INDEX",
  "292-PATIENT LEAKAGE-FREE SPLIT",
  "FAKEDDIT AUDIT",
  "HACKSAGON FINALIST",
];

function KineticHeroTicker() {
  const prefersReduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 360,
  });

  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 4], {
    clamp: false,
  });

  const directionRef = useRef(1);

  useAnimationFrame((_, delta) => {
    if (prefersReduced) return;
    const vf = velocityFactor.get();
    if (vf < -0.05) {
      directionRef.current = -1;
    } else if (vf > 0.05) {
      directionRef.current = 1;
    }

    const step =
      (directionRef.current * 42 + vf * 28) * (Math.min(delta, 40) / 1000);
    let next = baseX.get() - step;
    if (next <= -50) next += 50;
    if (next >= 0) next -= 50;
    baseX.set(next);
  });

  const xPercent = useTransform(baseX, (v) => `${v}%`);

  const row = (
    <div className="flex shrink-0 items-center gap-6 pr-6">
      {TICKER_ITEMS.map((item) => (
        <span
          key={item}
          className="inline-flex items-center gap-6 whitespace-nowrap font-mono-tabular text-[11px] font-medium tracking-[0.18em] text-[var(--text-secondary)]"
        >
          <span>{item}</span>
          <span className="text-[var(--accent-terracotta)]">✦</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative z-20 w-full overflow-hidden border-t border-[var(--border-hairline)] bg-[var(--glass-bg)] py-3 backdrop-blur-md">
      {prefersReduced ? (
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-4 px-4">
          {TICKER_ITEMS.map((item) => (
            <span
              key={item}
              className="font-mono-tabular text-[11px] tracking-widest text-[var(--text-secondary)]"
            >
              {item} ✦
            </span>
          ))}
        </div>
      ) : (
        <motion.div style={{ x: xPercent }} className="flex w-max">
          {row}
          {row}
          {row}
          {row}
        </motion.div>
      )}
    </div>
  );
}

function SplitKineticWord({
  word,
  baseDelay = 0,
}: {
  word: string;
  baseDelay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const letters = word.split("");

  if (prefersReduced) {
    return <span>{word}</span>;
  }

  return (
    <span className="inline-flex overflow-hidden">
      {letters.map((char, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ y: "105%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{
            ...TACTILE_SPRING,
            stiffness: 240,
            damping: 24,
            delay: baseDelay + idx * 0.035,
          }}
          className="inline-block"
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}

export function HeroLatentSpace({ theme }: HeroLatentSpaceProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const firstNameX = useTransform(scrollYProgress, [0, 1], ["0vw", "-7vw"]);
  const lastNameX = useTransform(scrollYProgress, [0, 1], ["0vw", "7vw"]);

  const mouseRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    speed: number;
    active: boolean;
  }>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    speed: 0,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = section.clientWidth;
    let height = section.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const nodes: MeshFilamentNode[] = FILAMENT_NODES.map((n) => ({
      ...n,
      x: n.bx * width,
      y: n.by * height,
      vx: 0,
      vy: 0,
    }));

    const resize = () => {
      if (!canvas || !section) return;
      width = section.clientWidth;
      height = section.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);

    const palette =
      theme === "obsidian"
        ? {
            terracotta: "#E06D53",
            sage: "#52A890",
            ochre: "#D9A05B",
            meshDot: "rgba(242, 239, 233, 0.16)",
            meshLine: "rgba(242, 239, 233, 0.055)",
            filament: "rgba(242, 239, 233, 0.12)",
            labelText: "rgba(242, 239, 233, 0.55)",
          }
        : {
            terracotta: "#C8543A",
            sage: "#35846E",
            ochre: "#B47C32",
            meshDot: "rgba(27, 27, 25, 0.18)",
            meshLine: "rgba(27, 27, 25, 0.06)",
            filament: "rgba(27, 27, 25, 0.12)",
            labelText: "rgba(27, 27, 25, 0.6)",
          };

    let rafId = 0;
    const startTime = performance.now();

    const draw = (now: number) => {
      const t = (now - startTime) * 0.001;
      mouseRef.current.speed *= 0.92;
      mouseRef.current.vx *= 0.88;
      mouseRef.current.vy *= 0.88;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Draw semantic filament nodes (tensor lattice is rendered globally by InteractiveGridBackground)
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const anchorX = node.bx * width;
        const anchorY = node.by * height;
        const driftX = prefersReduced ? 0 : Math.sin(t * 0.65 + i * 1.4) * 16;
        const driftY = prefersReduced ? 0 : Math.cos(t * 0.55 + i * 1.9) * 14;

        let targetX = anchorX + driftX;
        let targetY = anchorY + driftY;

        if (!prefersReduced && mouseRef.current.active) {
          const mx = mouseRef.current.x - node.x;
          const my = mouseRef.current.y - node.y;
          const d = Math.hypot(mx, my);
          if (d < 280) {
            const pull = (1 - d / 280) * 0.24;
            targetX += mx * pull;
            targetY += my * pull;
          }
        }

        node.x += (targetX - node.x) * 0.08;
        node.y += (targetY - node.y) * 0.08;
      }

      // Glowing semantic filaments
      for (const [i, j] of FILAMENT_EDGES) {
        const a = nodes[i];
        const b = nodes[j];
        const nearMouse =
          mouseRef.current.active &&
          (Math.hypot(mouseRef.current.x - a.x, mouseRef.current.y - a.y) <
            220 ||
            Math.hypot(mouseRef.current.x - b.x, mouseRef.current.y - b.y) <
              220);

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = nearMouse ? palette[a.accent] : palette.filament;
        ctx.globalAlpha = nearMouse ? 0.52 : 0.7;
        ctx.lineWidth = nearMouse ? 1.4 : 1;
        ctx.stroke();
      }

      // Nodes & crisp micro-tags
      ctx.font = "500 10px 'JetBrains Mono', monospace";
      for (const node of nodes) {
        const dMouse = mouseRef.current.active
          ? Math.hypot(mouseRef.current.x - node.x, mouseRef.current.y - node.y)
          : 999;
        const active = dMouse < 190;
        const color = palette[node.accent];

        if (active) {
          const g = ctx.createRadialGradient(
            node.x,
            node.y,
            2,
            node.x,
            node.y,
            28
          );
          g.addColorStop(0, color);
          g.addColorStop(1, "transparent");
          ctx.globalAlpha = 0.32;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 28, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = active ? 0.95 : 0.6;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(node.x, node.y, active ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = active ? 0.9 : 0.45;
        ctx.fillStyle = palette.labelText;
        ctx.fillText(node.label, node.x + 9, node.y + 3);
      }

      ctx.restore();

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    if (prefersReduced) {
      draw(performance.now());
    } else {
      rafId = requestAnimationFrame(draw);
    }

    const onMouseMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      const vx = nx - mouseRef.current.x;
      const vy = ny - mouseRef.current.y;
      mouseRef.current = {
        x: nx,
        y: ny,
        vx,
        vy,
        speed: Math.min(60, Math.hypot(vx, vy)),
        active: true,
      };
    };

    const onMouseLeave = () => {
      mouseRef.current.active = false;
    };

    section.addEventListener("mousemove", onMouseMove, { passive: true });
    section.addEventListener("mouseleave", onMouseLeave);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      section.removeEventListener("mousemove", onMouseMove);
      section.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [theme, prefersReduced]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      data-cursor-lens="WARP FIELD"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-28"
    >
      {/* 100% Full-Bleed Tensor & Neural Wave Field Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Top Glassmorphic Role Descriptor & Pedigree Strip */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 sm:pt-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TACTILE_SPRING}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-strong)]/60 bg-[var(--glass-bg)] px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-terracotta)]" />
            <span className="font-mono-tabular text-[11px] font-medium tracking-[0.14em] text-[var(--text-primary)]">
              APPLIED MACHINE LEARNING • NLP RESEARCH • MULTIMODAL AI
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--glass-bg)] px-3.5 py-1.5 font-mono-tabular text-[11px] text-[var(--text-primary)] backdrop-blur-md">
              <GraduationCap className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
              <span>OIST B.Tech Data Science × IIT Madras BS</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--glass-bg)] px-3.5 py-1.5 font-mono-tabular text-[11px] text-[var(--text-primary)] backdrop-blur-md">
              <Code2 className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
              <span>400+ LeetCode</span>
            </span>
          </div>
        </motion.div>
      </div>

      {/* Edge-to-Edge Kinetic Display Typography */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        <div
          data-cursor-display="true"
          className="select-none"
        >
          <motion.h1
            style={prefersReduced ? undefined : { x: firstNameX }}
            className="font-display font-extrabold uppercase tracking-[-0.04em] text-[var(--text-primary)]"
          >
            <span
              className="block leading-[0.88]"
              style={{ fontSize: "clamp(4.2rem, 12.2vw, 11rem)" }}
            >
              <SplitKineticWord word="AVIRAL" baseDelay={0.05} />
            </span>
          </motion.h1>

          <motion.div
            style={prefersReduced ? undefined : { x: lastNameX }}
            className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"
          >
            <span
              className="block font-display font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-[var(--accent-terracotta)]"
              style={{ fontSize: "clamp(4.2rem, 12.2vw, 11rem)" }}
            >
              <SplitKineticWord word="JAIN" baseDelay={0.18} />
            </span>

            {/* Floating Glassmorphic Thesis + CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...TACTILE_SPRING, delay: 0.25 }}
              className="max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--glass-bg)] p-4 backdrop-blur-xl sm:mb-2 sm:p-5"
            >
              <p className="text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
                Building multimodal AI systems, interpretable NLP diagnostics,
                and leakage-resistant ML pipelines.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                <Award className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
                <span>2× National Hackathon Finalist + BGI Winner</span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <MagneticWrapper cursorText="Open Dossiers ↓">
                  <button
                    type="button"
                    onClick={() => scrollToSection("work")}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-terracotta)] px-4 py-2.5 text-xs font-semibold text-[#141413] transition-transform hover:brightness-105"
                  >
                    <span>Explore Research &amp; Systems</span>
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  </button>
                </MagneticWrapper>

                <MagneticWrapper cursorText="Skill Ribbons">
                  <button
                    type="button"
                    onClick={() => scrollToSection("sandbox")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
                  >
                    <Layers className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                    <span>Stack &amp; Skills</span>
                  </button>
                </MagneticWrapper>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Edge Scroll-Velocity Kinetic Marquee Ticker */}
      <KineticHeroTicker />
    </section>
  );
}
