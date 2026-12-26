"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { TACTILE_SPRING } from "./MotionPrimitives";

function stopBubble(e: React.SyntheticEvent) {
  e.stopPropagation();
}

/* -------------------------------------------------------------------------- */
/* 1. ResQNet: Multimodal Severity Radar + CLIP vs MobileNetV2 Waveform       */
/* -------------------------------------------------------------------------- */

export function ResQNetWaveformVisual() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [mode, setMode] = useState<"authentic" | "filtered">("authentic");

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = container.clientWidth;
    let height = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas || !container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = prefersReduced ? 0.5 : (now - start) * 0.001;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Left/Top Radar
      const radarX = width * 0.28;
      const radarY = height * 0.48;
      const radarR = Math.min(width * 0.22, height * 0.36);

      ctx.strokeStyle = "rgba(242, 239, 233, 0.14)";
      ctx.lineWidth = 1;
      for (const f of [0.35, 0.68, 1]) {
        ctx.beginPath();
        ctx.arc(radarX, radarY, radarR * f, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Radar axes (7 disaster categories)
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(radarX, radarY);
        ctx.lineTo(
          radarX + Math.cos(ang) * radarR,
          radarY + Math.sin(ang) * radarR
        );
        ctx.strokeStyle = "rgba(242, 239, 233, 0.08)";
        ctx.stroke();
      }

      // Sweep beam
      const sweepAng = t * 1.4;
      ctx.beginPath();
      ctx.moveTo(radarX, radarY);
      ctx.arc(radarX, radarY, radarR, sweepAng - 0.45, sweepAng);
      ctx.closePath();
      ctx.fillStyle =
        mode === "authentic"
          ? "rgba(82, 168, 144, 0.22)"
          : "rgba(224, 109, 83, 0.22)";
      ctx.fill();

      // 7-class polygon
      const vals =
        mode === "authentic"
          ? [0.94, 0.62, 0.48, 0.72, 0.85, 0.54, 0.68]
          : [0.22, 0.25, 0.18, 0.31, 0.19, 0.28, 0.21];

      ctx.beginPath();
      vals.forEach((v, i) => {
        const pulse = prefersReduced ? 0 : Math.sin(t * 2.2 + i) * 0.04;
        const r = radarR * Math.min(1, Math.max(0.15, v + pulse));
        const ang = (i / 7) * Math.PI * 2 - Math.PI / 2;
        const px = radarX + Math.cos(ang) * r;
        const py = radarY + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.strokeStyle = mode === "authentic" ? "#52A890" : "#E06D53";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle =
        mode === "authentic"
          ? "rgba(82, 168, 144, 0.16)"
          : "rgba(224, 109, 83, 0.16)";
      ctx.fill();

      // Right-side Dual Confidence Waveform (CLIP vs MobileNetV2)
      const waveStartX = width * 0.54;
      const waveW = width * 0.42;
      const waveMidY = height * 0.48;

      ctx.strokeStyle = "rgba(242, 239, 233, 0.12)";
      ctx.beginPath();
      ctx.moveTo(waveStartX, waveMidY);
      ctx.lineTo(waveStartX + waveW, waveMidY);
      ctx.stroke();

      // MobileNetV2 waveform
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const x = waveStartX + u * waveW;
        const amp = mode === "authentic" ? 36 : 12;
        const y =
          waveMidY -
          16 +
          Math.sin(u * 9 + t * 3.1) * amp * (0.6 + 0.4 * Math.sin(u * Math.PI));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "#52A890";
      ctx.lineWidth = 2;
      ctx.stroke();

      // CLIP Gate waveform
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const x = waveStartX + u * waveW;
        const amp = mode === "authentic" ? 28 : 42;
        const y =
          waveMidY +
          18 +
          Math.cos(u * 7.5 - t * 2.5) * amp * (0.5 + 0.5 * Math.sin(u * Math.PI));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = mode === "authentic" ? "#D9A05B" : "#E06D53";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.restore();
      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    if (prefersReduced) draw(performance.now());
    else rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [mode, prefersReduced]);

  return (
    <div
      data-cursor-lens="INSPECT SIGNAL"
      className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--accent-sage)]">
          Severity Radar × CLIP/MobileNet Waveform
        </span>
        <div
          onClick={stopBubble}
          onPointerDown={stopBubble}
          className="relative z-20 flex gap-1 pointer-events-auto"
        >
          {(["authentic", "filtered"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onPointerDown={stopBubble}
              onClick={(e) => {
                e.stopPropagation();
                setMode(m);
              }}
              className={`rounded-md px-2 py-1 font-mono-tabular text-[10px] transition-colors ${
                mode === m
                  ? "border border-[var(--accent-sage)]/50 bg-[var(--accent-sage)]/20 text-[var(--text-primary)]"
                  : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              }`}
            >
              {m === "authentic" ? "Verified Feed" : "Hoax Rejected"}
            </button>
          ))}
        </div>
      </div>

      <div ref={containerRef} className="my-2 h-52 w-full sm:h-64">
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5 font-mono-tabular text-[10px] text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-sage)]" />
          MobileNetV2 (96.3% Val)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${
              mode === "authentic"
                ? "bg-[var(--accent-ochre)]"
                : "bg-[var(--accent-terracotta)]"
            }`}
          />
          {mode === "authentic" ? "CLIP Pass (0.92)" : "CLIP Blocked (0.21)"}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. NDI: 16-Dimension Linguistic Feature Radial Spider Graph                */
/* -------------------------------------------------------------------------- */

const NDI_PROFILES = {
  baseline: {
    label: "Control",
    score: "0.18",
    values: [
      0.86, 0.82, 0.78, 0.88, 0.84, 0.79, 0.85, 0.81, 0.22, 0.18, 0.84, 0.8,
      0.77, 0.83, 0.2, 0.86,
    ],
  },
  drift: {
    label: "Mild Drift",
    score: "0.49",
    values: [
      0.58, 0.54, 0.56, 0.51, 0.6, 0.52, 0.55, 0.49, 0.54, 0.48, 0.57, 0.53,
      0.5, 0.56, 0.52, 0.54,
    ],
  },
  elevated: {
    label: "High NDI",
    score: "0.79",
    values: [
      0.31, 0.34, 0.29, 0.26, 0.32, 0.28, 0.33, 0.27, 0.84, 0.81, 0.3, 0.29,
      0.34, 0.28, 0.86, 0.31,
    ],
  },
};

export function NDIRadialVisual() {
  const [profile, setProfile] = useState<"baseline" | "drift" | "elevated">(
    "baseline"
  );
  const current = NDI_PROFILES[profile];
  const cx = 130;
  const cy = 120;
  const maxR = 88;

  const polygonPoints = current.values
    .map((v, i) => {
      const ang = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(ang) * maxR * v;
      const y = cy + Math.sin(ang) * maxR * v;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div
      data-cursor-lens="MORPH 16-DIM"
      className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--accent-terracotta)]">
          16-Dim Linguistic Attractor Graph
        </span>
        <div
          onClick={stopBubble}
          onPointerDown={stopBubble}
          className="relative z-20 flex gap-1 pointer-events-auto"
        >
          {(["baseline", "drift", "elevated"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onPointerDown={stopBubble}
              onClick={(e) => {
                e.stopPropagation();
                setProfile(k);
              }}
              className={`rounded-md px-2 py-1 font-mono-tabular text-[10px] transition-colors ${
                profile === k
                  ? "border border-[var(--accent-terracotta)]/50 bg-[var(--accent-terracotta)]/20 text-[var(--text-primary)]"
                  : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              }`}
            >
              {NDI_PROFILES[k].label}
            </button>
          ))}
        </div>
      </div>

      <div className="my-2 flex items-center justify-center">
        <svg viewBox="0 0 260 240" className="h-56 w-full max-w-[270px]">
          {[0.33, 0.66, 1].map((f) => (
            <circle
              key={f}
              cx={cx}
              cy={cy}
              r={maxR * f}
              fill="none"
              stroke="var(--border-strong)"
              strokeDasharray={f === 0.66 ? "3 4" : undefined}
              strokeWidth="1"
            />
          ))}

          {Array.from({ length: 16 }).map((_, i) => {
            const ang = (i / 16) * Math.PI * 2 - Math.PI / 2;
            const x2 = cx + Math.cos(ang) * maxR;
            const y2 = cy + Math.sin(ang) * maxR;
            const lx = cx + Math.cos(ang) * (maxR + 14);
            const ly = cy + Math.sin(ang) * (maxR + 14);
            return (
              <g key={i}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={x2}
                  y2={y2}
                  stroke="var(--border-hairline)"
                  strokeWidth="1"
                />
                <text
                  x={lx}
                  y={ly + 3}
                  textAnchor="middle"
                  fill="var(--text-tertiary)"
                  fontSize="7.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  F{String(i + 1).padStart(2, "0")}
                </text>
              </g>
            );
          })}

          <motion.polygon
            initial={false}
            animate={{ points: polygonPoints }}
            transition={TACTILE_SPRING}
            fill="rgba(224, 109, 83, 0.22)"
            stroke="var(--accent-terracotta)"
            strokeWidth="2"
          />

          {current.values.map((v, i) => {
            const ang = (i / 16) * Math.PI * 2 - Math.PI / 2;
            const px = cx + Math.cos(ang) * maxR * v;
            const py = cy + Math.sin(ang) * maxR * v;
            return (
              <motion.circle
                key={i}
                initial={false}
                animate={{ cx: px, cy: py }}
                transition={TACTILE_SPRING}
                r="2.8"
                fill={
                  i === 8 || i === 9 || i === 14
                    ? "var(--accent-ochre)"
                    : "var(--accent-sage)"
                }
              />
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 font-mono-tabular text-[10px] text-[var(--text-secondary)]">
        <span>292 Patients (234 Train / 58 Test)</span>
        <span className="text-[var(--accent-terracotta)]">
          NDI Score: {current.score}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Fakeddit: Subreddit Leakage Matrix Heatmap                              */
/* -------------------------------------------------------------------------- */

const SUBREDDITS = [
  "r/savedyouaclick",
  "r/nottheonion",
  "r/fakefacts",
  "r/satire",
];

const NAIVE_MATRIX = [
  [0.94, 0.04, 0.01, 0.01],
  [0.03, 0.92, 0.03, 0.02],
  [0.02, 0.02, 0.95, 0.01],
  [0.01, 0.03, 0.02, 0.94],
];

const DEBIASED_MATRIX = [
  [0.29, 0.24, 0.23, 0.24],
  [0.25, 0.28, 0.24, 0.23],
  [0.24, 0.23, 0.3, 0.23],
  [0.22, 0.25, 0.24, 0.29],
];

export function FakedditHeatmapVisual() {
  const [debiased, setDebiased] = useState(true);
  const matrix = debiased ? DEBIASED_MATRIX : NAIVE_MATRIX;

  return (
    <div
      data-cursor-lens="AUDIT MATRIX"
      className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--accent-ochre)]">
          Subreddit-Label Correlation Matrix
        </span>
        <div
          onClick={stopBubble}
          onPointerDown={stopBubble}
          className="relative z-20 flex gap-1 pointer-events-auto"
        >
          <button
            type="button"
            onPointerDown={stopBubble}
            onClick={(e) => {
              e.stopPropagation();
              setDebiased(false);
            }}
            className={`rounded-md px-2 py-1 font-mono-tabular text-[10px] ${
              !debiased
                ? "border border-[var(--accent-terracotta)]/50 bg-[var(--accent-terracotta)]/20 text-[var(--accent-terracotta)]"
                : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            Leaky Split
          </button>
          <button
            type="button"
            onPointerDown={stopBubble}
            onClick={(e) => {
              e.stopPropagation();
              setDebiased(true);
            }}
            className={`rounded-md px-2 py-1 font-mono-tabular text-[10px] ${
              debiased
                ? "border border-[var(--accent-sage)]/50 bg-[var(--accent-sage)]/20 text-[var(--accent-sage)]"
                : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            Debiased Split
          </button>
        </div>
      </div>

      <div className="my-4 space-y-2">
        {matrix.map((row, rIdx) => (
          <div key={SUBREDDITS[rIdx]} className="flex items-center gap-2">
            <span className="w-28 shrink-0 truncate font-mono-tabular text-[10px] text-[var(--text-secondary)]">
              {SUBREDDITS[rIdx]}
            </span>
            <div className="grid flex-1 grid-cols-4 gap-1.5">
              {row.map((val, cIdx) => (
                <motion.div
                  key={`${rIdx}-${cIdx}`}
                  initial={false}
                  animate={{
                    backgroundColor: debiased
                      ? `rgba(82, 168, 144, ${0.14 + val * 0.8})`
                      : val > 0.7
                        ? `rgba(224, 109, 83, ${val})`
                        : "rgba(242, 239, 233, 0.06)",
                  }}
                  transition={TACTILE_SPRING}
                  className="flex h-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] font-mono-tabular text-[10px] font-semibold text-[var(--text-primary)]"
                >
                  {val.toFixed(2)}
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 font-mono-tabular text-[10px] text-[var(--text-secondary)]">
        <span>
          {debiased
            ? "Source shortcut collapsed • True text-image test"
            : "High diagonal I(Subreddit; Y) leakage"}
        </span>
        <span className="text-[var(--accent-ochre)]">
          {debiased ? "83.35% / 0.8284 F1" : "Inflated"}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Applied ML Suite: Interactive ARIMA + PCA Parameter Manifold            */
/* -------------------------------------------------------------------------- */

const MANIFOLD_PRESETS = [
  { label: "ARIMA(2,1,2)", pcaVar: "91.4%", cvScore: "Rolling CV", peak: 0.78 },
  { label: "PCA + GridCV", pcaVar: "95.2%", cvScore: "5-Fold CV", peak: 0.88 },
  { label: "TF-IDF Sent.", pcaVar: "87.9%", cvScore: "Macro-F1", peak: 0.83 },
];

export function MLManifoldVisual() {
  const [presetIdx, setPresetIdx] = useState(0);
  const preset = MANIFOLD_PRESETS[presetIdx];

  return (
    <div
      data-cursor-lens="PROBE MANIFOLD"
      className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--accent-sage)]">
          ARIMA × PCA Parameter Manifold
        </span>
        <div
          onClick={stopBubble}
          onPointerDown={stopBubble}
          className="relative z-20 flex gap-1 pointer-events-auto"
        >
          {MANIFOLD_PRESETS.map((p, idx) => (
            <button
              key={p.label}
              type="button"
              onPointerDown={stopBubble}
              onClick={(e) => {
                e.stopPropagation();
                setPresetIdx(idx);
              }}
              className={`rounded-md px-2 py-1 font-mono-tabular text-[10px] ${
                presetIdx === idx
                  ? "border border-[var(--accent-sage)]/50 bg-[var(--accent-sage)]/20 text-[var(--accent-sage)]"
                  : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="my-2 flex items-center justify-center">
        <svg viewBox="0 0 280 185" className="h-52 w-full">
          {[0, 1, 2, 3, 4, 5, 6].map((row) => {
            const baseY = 40 + row * 18;
            const d = Array.from({ length: 24 })
              .map((_, col) => {
                const x = 18 + col * 10.5;
                const u = col / 23;
                const bell =
                  Math.exp(-Math.pow((u - (0.35 + presetIdx * 0.16)) * 3.4, 2)) *
                  Math.exp(-Math.pow((row - 3) * 0.55, 2));
                const y = baseY - bell * (42 * preset.peak);
                return `${col === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
              })
              .join(" ");

            return (
              <motion.path
                key={row}
                initial={false}
                animate={{ d }}
                transition={TACTILE_SPRING}
                fill="none"
                stroke={
                  row === 3
                    ? "var(--accent-ochre)"
                    : row % 2 === 0
                      ? "var(--accent-sage)"
                      : "var(--border-strong)"
                }
                strokeWidth={row === 3 ? 2.2 : 1.3}
              />
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5 font-mono-tabular text-[10px] text-[var(--text-secondary)]">
        <span>Variance / Fit: {preset.pcaVar}</span>
        <span className="text-[var(--accent-sage)]">
          8 Projects • 10 Datasets ({preset.cvScore})
        </span>
      </div>
    </div>
  );
}
