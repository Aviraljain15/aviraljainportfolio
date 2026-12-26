"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface InteractiveGridBackgroundProps {
  theme: "obsidian" | "alabaster";
}

export function InteractiveGridBackground({
  theme,
}: InteractiveGridBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();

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
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    window.addEventListener("resize", resize);

    const palette =
      theme === "obsidian"
        ? {
            terracotta: "#E06D53",
            sage: "#52A890",
            meshLine: "rgba(242, 239, 233, 0.048)",
          }
        : {
            terracotta: "#C8543A",
            sage: "#35846E",
            meshLine: "rgba(27, 27, 25, 0.055)",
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

      const cols = Math.max(12, Math.floor(width / 72));
      const rows = Math.max(8, Math.floor(height / 72));
      const stepX = width / (cols - 1);
      const stepY = height / (rows - 1);

      const grid: { x: number; y: number; energy: number }[][] = [];

      for (let r = 0; r < rows; r++) {
        const rowArr: { x: number; y: number; energy: number }[] = [];
        for (let c = 0; c < cols; c++) {
          const gx = c * stepX;
          const gy = r * stepY;

          const waveX = prefersReduced
            ? 0
            : Math.sin(t * 0.9 + r * 0.45 + c * 0.3) * 6;
          const waveY = prefersReduced
            ? 0
            : Math.cos(t * 0.8 + c * 0.4 + r * 0.35) * 6;

          let dx = 0;
          let dy = 0;
          let energy = 0;

          if (!prefersReduced && mouseRef.current.active) {
            const distX = gx - mouseRef.current.x;
            const distY = gy - mouseRef.current.y;
            const dist = Math.hypot(distX, distY);
            const radius = 250;
            if (dist < radius && dist > 1) {
              const falloff = 1 - dist / radius;
              const ripple =
                Math.sin(dist * 0.045 - t * 6) *
                Math.min(18, 6 + mouseRef.current.speed * 0.35);
              const pull = falloff * falloff * 26;
              dx =
                -(distX / dist) * (pull - ripple * falloff) +
                mouseRef.current.vx * falloff * 0.55;
              dy =
                -(distY / dist) * (pull - ripple * falloff) +
                mouseRef.current.vy * falloff * 0.55;
              energy = falloff;
            }
          }

          rowArr.push({ x: gx + waveX + dx, y: gy + waveY + dy, energy });
        }
        grid.push(rowArr);
      }

      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const p = grid[r][c];
          if (c < cols - 1) {
            const right = grid[r][c + 1];
            const e = Math.max(p.energy, right.energy);
            ctx.strokeStyle = e > 0.2 ? palette.terracotta : palette.meshLine;
            ctx.globalAlpha = e > 0.2 ? 0.14 + e * 0.28 : 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(right.x, right.y);
            ctx.stroke();
          }
          if (r < rows - 1) {
            const down = grid[r + 1][c];
            const e = Math.max(p.energy, down.energy);
            ctx.strokeStyle = e > 0.2 ? palette.sage : palette.meshLine;
            ctx.globalAlpha = e > 0.2 ? 0.14 + e * 0.25 : 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(down.x, down.y);
            ctx.stroke();
          }
        }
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
      const nx = e.clientX;
      const ny = e.clientY;
      const vx = mouseRef.current.active ? nx - mouseRef.current.x : 0;
      const vy = mouseRef.current.active ? ny - mouseRef.current.y : 0;
      mouseRef.current = {
        x: nx,
        y: ny,
        vx: Math.max(-40, Math.min(40, vx)),
        vy: Math.max(-40, Math.min(40, vy)),
        speed: Math.min(60, Math.hypot(vx, vy)),
        active: true,
      };
    };

    const onMouseLeave = () => {
      mouseRef.current.active = false;
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [theme, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
