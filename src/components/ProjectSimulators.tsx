"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import { TACTILE_SPRING } from "./MotionPrimitives";

function stopBubble(e: React.SyntheticEvent) {
  e.stopPropagation();
}

/* -------------------------------------------------------------------------- */
/* 1. ResQNet Multimodal Inference Preview                                    */
/* -------------------------------------------------------------------------- */

const RESQNET_SCENARIOS = [
  {
    id: "flood",
    label: "Flood Frame + Feed",
    caption: '"Flash flooding submerging arterial road near bridge piers."',
    visualTag: "FRAME_042 // WATER_LEVEL_HIGH",
    clipScore: 0.92,
    tfidfMatch: 0.89,
    gateStatus: "VERIFIED DISASTER FEED",
    isFiltered: false,
    probs: [
      { label: "Flood", val: 94.2 },
      { label: "Infrastructure", val: 4.1 },
      { label: "Other (5 classes)", val: 1.7 },
    ],
    severityCurve: [28, 36, 48, 63, 74, 82, 88],
    severityLabel: "Escalating (+22% / 30s)",
  },
  {
    id: "wildfire",
    label: "Wildfire + Report",
    caption: '"Dense smoke plume advancing toward hillside residential ridge."',
    visualTag: "FRAME_118 // THERMAL_PLUME",
    clipScore: 0.89,
    tfidfMatch: 0.91,
    gateStatus: "VERIFIED DISASTER FEED",
    isFiltered: false,
    probs: [
      { label: "Wildfire", val: 95.6 },
      { label: "Landslide / Debris", val: 2.8 },
      { label: "Other (5 classes)", val: 1.6 },
    ],
    severityCurve: [42, 51, 59, 67, 79, 85, 91],
    severityLabel: "Critical Spread",
  },
  {
    id: "misleading",
    label: "Recycled Hoax Post",
    caption: '"Massive tsunami hitting downtown highway right now!!"',
    visualTag: "FRAME_009 // ARCHIVAL_MISMATCH",
    clipScore: 0.21,
    tfidfMatch: 0.34,
    gateStatus: "FILTERED BY CLIP + TF-IDF GATE",
    isFiltered: true,
    probs: [
      { label: "Gate Rejected", val: 79.0 },
      { label: "Low Context Match", val: 16.4 },
      { label: "Forwarded to Queue", val: 4.6 },
    ],
    severityCurve: [14, 15, 13, 14, 12, 13, 12],
    severityLabel: "Suppressed (Noise)",
  },
];

export function ResQNetSimulator({ compact = false }: { compact?: boolean }) {
  const [idx, setIdx] = useState(0);
  const s = RESQNET_SCENARIOS[idx];

  const svgPoints = s.severityCurve
    .map((v, i) => {
      const x = (i / (s.severityCurve.length - 1)) * 180 + 10;
      const y = 56 - (v / 100) * 46;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div
      onClick={stopBubble}
      onMouseDown={stopBubble}
      onPointerDown={stopBubble}
      className="relative z-20 pointer-events-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 p-3.5"
      data-cursor="Run Inference"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
          Multimodal Inference Preview (Simulated)
        </span>
        <div className="relative z-20 flex flex-wrap gap-1 pointer-events-auto">
          {RESQNET_SCENARIOS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onPointerDown={stopBubble}
              onClick={(e) => {
                e.stopPropagation();
                setIdx(i);
              }}
              className={`relative z-20 pointer-events-auto rounded-md px-2 py-1 font-mono-tabular text-[10px] transition-colors ${
                i === idx
                  ? "border border-[var(--accent-sage)]/45 bg-[var(--accent-sage)]/20 text-[var(--accent-sage)]"
                  : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input pair */}
      <div className="mb-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tabular text-[10px] text-[var(--accent-sage)]">
            {s.visualTag}
          </span>
          <span
            className={`inline-flex items-center gap-1 font-mono-tabular text-[10px] font-medium ${
              s.isFiltered
                ? "text-[var(--accent-terracotta)]"
                : "text-[var(--accent-sage)]"
            }`}
          >
            {s.isFiltered ? (
              <ShieldAlert className="h-3 w-3" />
            ) : (
              <CheckCircle2 className="h-3 w-3" />
            )}
            {s.gateStatus}
          </span>
        </div>
        <p className="mt-1 text-xs italic text-[var(--text-secondary)]">
          {s.caption}
        </p>
      </div>

      <div
        className={`grid gap-3 ${
          compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 md:grid-cols-2"
        }`}
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[var(--text-secondary)]">CLIP Alignment</span>
            <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
              {(s.clipScore * 100).toFixed(0)}%
            </span>
          </div>
          {s.probs.map((p) => (
            <div key={p.label} className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-[var(--text-secondary)]">{p.label}</span>
                <span className="font-mono-tabular text-[var(--text-primary)]">
                  {p.val.toFixed(1)}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                <motion.div
                  initial={false}
                  animate={{ width: `${p.val}%` }}
                  transition={TACTILE_SPRING}
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: s.isFiltered
                      ? "var(--accent-terracotta)"
                      : "var(--accent-sage)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className="font-mono-tabular text-[var(--text-tertiary)]">
              TEMPORAL SEVERITY
            </span>
            <span className="font-mono-tabular text-[var(--accent-ochre)]">
              {s.severityLabel}
            </span>
          </div>
          <svg
            viewBox="0 0 200 62"
            className="mt-1 h-14 w-full overflow-visible"
            aria-label="Severity trend curve"
          >
            <line
              x1="10"
              y1="56"
              x2="190"
              y2="56"
              stroke="var(--border-strong)"
              strokeWidth="1"
            />
            <polyline
              fill="none"
              stroke={
                s.isFiltered ? "var(--accent-terracotta)" : "var(--accent-sage)"
              }
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={svgPoints}
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. NDI 16-Feature Linguistic Analyzer                                      */
/* -------------------------------------------------------------------------- */

const NDI_SAMPLES = [
  {
    id: "intact",
    label: "Transcript A (Baseline)",
    snippet:
      '"The boy is standing on a tilting stool to reach the cookie jar while his mother dries plates beside an overflowing sink."',
    ndiScore: 0.18,
    riskBand: "Low Degradation Signal",
    metrics: [
      { name: "Lexical Diversity", val: 84 },
      { name: "Syntactic Depth", val: 78 },
      { name: "Referential Coherence", val: 88 },
      { name: "Information Density", val: 82 },
    ],
    shap: [
      { feat: "Info Unit Coverage", delta: -0.24 },
      { feat: "Clause Depth", delta: -0.18 },
      { feat: "Disfluency Ratio", delta: -0.11 },
    ],
  },
  {
    id: "drift",
    label: "Transcript B (Mild Drift)",
    snippet:
      '"Well, the... the kid is up on that thing getting cookies, and she is, uh, standing near the water spilling down."',
    ndiScore: 0.49,
    riskBand: "Moderate Linguistic Shift",
    metrics: [
      { name: "Lexical Diversity", val: 58 },
      { name: "Syntactic Depth", val: 54 },
      { name: "Referential Coherence", val: 51 },
      { name: "Information Density", val: 56 },
    ],
    shap: [
      { feat: "Pronoun Vagueness", delta: +0.19 },
      { feat: "Filled Pauses", delta: +0.14 },
      { feat: "Clause Depth", delta: -0.07 },
    ],
  },
  {
    id: "elevated",
    label: "Transcript C (High NDI)",
    snippet:
      '"That one is... um, reaching for the... the thing up there, and it is going down over by where she is."',
    ndiScore: 0.79,
    riskBand: "Elevated Cognitive-Risk Signal",
    metrics: [
      { name: "Lexical Diversity", val: 31 },
      { name: "Syntactic Depth", val: 34 },
      { name: "Referential Coherence", val: 26 },
      { name: "Information Density", val: 29 },
    ],
    shap: [
      { feat: "Disfluency Ratio", delta: +0.34 },
      { feat: "Referential Vagueness", delta: +0.29 },
      { feat: "Info Density Drop", delta: +0.24 },
    ],
  },
];

export function NDISimulator() {
  const [idx, setIdx] = useState(0);
  const sample = NDI_SAMPLES[idx];

  return (
    <div
      onClick={stopBubble}
      onMouseDown={stopBubble}
      onPointerDown={stopBubble}
      className="relative z-20 pointer-events-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 p-3.5"
      data-cursor="Analyze Transcript"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
          16-Feature Linguistic Analyzer (Illustrative)
        </span>
        <div className="relative z-20 flex flex-wrap gap-1 pointer-events-auto">
          {NDI_SAMPLES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onPointerDown={stopBubble}
              onClick={(e) => {
                e.stopPropagation();
                setIdx(i);
              }}
              className={`relative z-20 pointer-events-auto rounded-md px-2 py-1 font-mono-tabular text-[10px] transition-colors ${
                i === idx
                  ? "border border-[var(--accent-terracotta)]/50 bg-[var(--accent-terracotta)]/18 text-[var(--accent-terracotta)]"
                  : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs italic text-[var(--text-secondary)]">
        {sample.snippet}
      </p>

      <div className="mb-3 flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2">
        <div>
          <div className="font-mono-tabular text-[10px] text-[var(--text-tertiary)]">
            XGBOOST NDI OUTPUT (292-PATIENT SPLIT)
          </div>
          <div className="text-xs font-medium text-[var(--text-primary)]">
            {sample.riskBand}
          </div>
        </div>
        <div className="font-mono-tabular text-xl font-bold text-[var(--accent-terracotta)]">
          {sample.ndiScore.toFixed(2)}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          {sample.metrics.map((m) => (
            <div key={m.name} className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-[var(--text-secondary)]">{m.name}</span>
                <span className="font-mono-tabular text-[var(--text-primary)]">
                  {m.val}%
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                <motion.div
                  initial={false}
                  animate={{ width: `${m.val}%` }}
                  transition={TACTILE_SPRING}
                  className="h-full rounded-full bg-[var(--accent-sage)]"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5">
          <div className="mb-1.5 font-mono-tabular text-[10px] text-[var(--text-tertiary)]">
            SHAP ATTRIBUTION (φ_i)
          </div>
          <div className="space-y-1.5">
            {sample.shap.map((s) => (
              <div
                key={s.feat}
                className="flex items-center justify-between text-[11px]"
              >
                <span className="text-[var(--text-secondary)]">{s.feat}</span>
                <span
                  className={`font-mono-tabular font-semibold ${
                    s.delta > 0
                      ? "text-[var(--accent-terracotta)]"
                      : "text-[var(--accent-sage)]"
                  }`}
                >
                  {s.delta > 0 ? `+${s.delta.toFixed(2)}` : s.delta.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Fakeddit Leakage Audit Toggle                                           */
/* -------------------------------------------------------------------------- */

export function FakedditSimulator() {
  const [debiased, setDebiased] = useState(true);

  return (
    <div
      onClick={stopBubble}
      onMouseDown={stopBubble}
      onPointerDown={stopBubble}
      className="relative z-20 pointer-events-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 p-3.5"
      data-cursor="Toggle Split Audit"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
          Fakeddit Leakage Audit Protocol
        </span>
        <div className="relative z-20 inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 pointer-events-auto">
          <button
            type="button"
            onPointerDown={stopBubble}
            onClick={(e) => {
              e.stopPropagation();
              setDebiased(false);
            }}
            className={`relative z-20 pointer-events-auto rounded-md px-2.5 py-1 font-mono-tabular text-[10px] transition-colors ${
              !debiased
                ? "bg-[var(--accent-terracotta)]/20 text-[var(--accent-terracotta)]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Naive Split (Leaky)
          </button>
          <button
            type="button"
            onPointerDown={stopBubble}
            onClick={(e) => {
              e.stopPropagation();
              setDebiased(true);
            }}
            className={`relative z-20 pointer-events-auto rounded-md px-2.5 py-1 font-mono-tabular text-[10px] transition-colors ${
              debiased
                ? "bg-[var(--accent-sage)]/20 text-[var(--accent-sage)]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Clean Baseline
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5">
          <div className="font-mono-tabular text-[10px] text-[var(--text-tertiary)]">
            {debiased ? "CLEAN VAL ACCURACY" : "INFLATED BENCHMARK"}
          </div>
          <div
            className={`mt-1 font-mono-tabular text-lg font-bold ${
              debiased
                ? "text-[var(--accent-ochre)]"
                : "text-[var(--accent-terracotta)]"
            }`}
          >
            {debiased ? "83.35%" : "Inflated (~95%+)"}
          </div>
          <div className="font-mono-tabular text-[10px] text-[var(--text-secondary)]">
            {debiased ? "Macro-F1: 0.8284" : "Source cue memorization"}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2.5">
          <div className="font-mono-tabular text-[10px] text-[var(--text-tertiary)]">
            SUBREDDIT LEAKAGE
          </div>
          <div className="mt-1 flex items-center gap-1.5">
            {debiased ? (
              <CheckCircle2 className="h-4 w-4 text-[var(--accent-sage)]" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-[var(--accent-terracotta)]" />
            )}
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              {debiased ? "Mitigated" : "High Shortcut"}
            </span>
          </div>
          <div className="mt-0.5 font-mono-tabular text-[10px] text-[var(--text-secondary)]">
            {debiased
              ? "TF-IDF + LogReg audited"
              : "Subreddit-label correlation"}
          </div>
        </div>
      </div>

      <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
        {debiased
          ? "Clean TF-IDF + Logistic Regression baseline (83.35% val accuracy, 0.8284 macro-F1) establishes an honest anchor before cross-modal text-image fusion."
          : "Naive random splits let models exploit subreddit-label correlations rather than verifying claim semantics or image-text consistency."}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Applied ML Suite Pipeline Switcher (Explicit Keyed Dictionary)          */
/* -------------------------------------------------------------------------- */

type MLTrackKey =
  | "ARIMA Forecasting"
  | "Classification + PCA"
  | "NLP Sentiment"
  | "Clustering & Regression";

interface MLTrackSpec {
  key: MLTrackKey;
  pipeline: string;
  tools: string;
  note: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  sparkline: number[];
  barLabels: { label: string; pct: number; accent: "sage" | "ochre" | "terracotta" }[];
}

const ML_TRACK_KEYS: MLTrackKey[] = [
  "ARIMA Forecasting",
  "Classification + PCA",
  "NLP Sentiment",
  "Clustering & Regression",
];

const ML_TRACK_MAP: Record<MLTrackKey, MLTrackSpec> = {
  "ARIMA Forecasting": {
    key: "ARIMA Forecasting",
    pipeline: "ADF Stationarity → Differencing (d) → ARIMA(p,d,q) → Rolling CV",
    tools: "Pandas • NumPy • ARIMA • Matplotlib",
    note: "Temporal decomposition separating trend, seasonal lag, and residual white-noise diagnostics.",
    primaryMetricLabel: "VALIDATION PROTOCOL",
    primaryMetricValue: "Rolling Horizon CV",
    secondaryMetricLabel: "DIAGNOSTICS",
    secondaryMetricValue: "ACF / PACF + ADF",
    sparkline: [32, 39, 44, 41, 53, 62, 68, 76],
    barLabels: [
      { label: "Lag AR(p) Fit", pct: 86, accent: "sage" },
      { label: "Residual Stationarity", pct: 91, accent: "ochre" },
    ],
  },
  "Classification + PCA": {
    key: "Classification + PCA",
    pipeline: "EDA → Feature Scaling → PCA Reduction → GridSearchCV → k-Fold CV",
    tools: "Scikit-learn • PCA • GridSearchCV",
    note: "Orthogonal variance compression paired with exhaustive hyperparameter sweeps across tabular classifiers.",
    primaryMetricLabel: "DIMENSIONALITY",
    primaryMetricValue: "PCA Variance Sweep",
    secondaryMetricLabel: "HYPERPARAMETERS",
    secondaryMetricValue: "GridSearchCV",
    sparkline: [52, 64, 71, 79, 84, 88, 90, 92],
    barLabels: [
      { label: "Retained Variance", pct: 94, accent: "sage" },
      { label: "k-Fold Stability", pct: 88, accent: "terracotta" },
    ],
  },
  "NLP Sentiment": {
    key: "NLP Sentiment",
    pipeline: "Token Normalization → N-Gram TF-IDF → Classifier Tuning → F1 Audit",
    tools: "Scikit-learn • TF-IDF • Cross-Validation",
    note: "Structured text preprocessing, stopword/punctuation normalization, and polarity boundary evaluation.",
    primaryMetricLabel: "REPRESENTATION",
    primaryMetricValue: "TF-IDF N-Grams",
    secondaryMetricLabel: "EVAL METRIC",
    secondaryMetricValue: "Macro-F1 + Confusion",
    sparkline: [40, 56, 63, 72, 78, 81, 85, 87],
    barLabels: [
      { label: "Positive Recall", pct: 85, accent: "sage" },
      { label: "Negative Recall", pct: 82, accent: "terracotta" },
    ],
  },
  "Clustering & Regression": {
    key: "Clustering & Regression",
    pipeline: "Outlier Audit → Scaling → Elbow / Silhouette → RMSE Residual Check",
    tools: "Scikit-learn • Pandas • Matplotlib",
    note: "Unsupervised cluster separation and continuous target regression across curated multi-domain datasets.",
    primaryMetricLabel: "SCOPE",
    primaryMetricValue: "8 Projects / 10 Data",
    secondaryMetricLabel: "CRITERIA",
    secondaryMetricValue: "Silhouette & RMSE",
    sparkline: [85, 72, 58, 49, 43, 39, 37, 36],
    barLabels: [
      { label: "Cluster Cohesion", pct: 83, accent: "ochre" },
      { label: "Residual Fit", pct: 89, accent: "sage" },
    ],
  },
};

export function MLSuiteSimulator() {
  const [activeKey, setActiveKey] = useState<MLTrackKey>("ARIMA Forecasting");
  const track = ML_TRACK_MAP[activeKey];

  const sparkPoints = track.sparkline
    .map((v, i) => {
      const x = (i / (track.sparkline.length - 1)) * 160 + 8;
      const y = 44 - (v / 100) * 36;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div
      onClick={stopBubble}
      onMouseDown={stopBubble}
      onPointerDown={stopBubble}
      className="relative z-20 pointer-events-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 p-3.5"
      data-cursor="Inspect Track"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
          <SlidersHorizontal className="h-3 w-3 text-[var(--accent-sage)]" />
          8 Projects / 10 Datasets Matrix
        </span>
        <div className="relative z-20 flex flex-wrap gap-1 pointer-events-auto">
          {ML_TRACK_KEYS.map((key) => {
            const isActive = activeKey === key;
            return (
              <button
                key={key}
                type="button"
                onPointerDown={stopBubble}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveKey(key);
                }}
                aria-pressed={isActive}
                className={`relative z-20 pointer-events-auto rounded-md px-2 py-1 font-mono-tabular text-[10px] transition-colors ${
                  isActive
                    ? "border border-[var(--accent-sage)]/55 bg-[var(--accent-sage)]/20 text-[var(--accent-sage)]"
                    : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={track.key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={TACTILE_SPRING}
          className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3"
        >
          <div className="font-mono-tabular text-[11px] font-medium text-[var(--accent-ochre)]">
            {track.pipeline}
          </div>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            {track.note}
          </p>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {/* Metric A & B */}
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-2">
              <div className="font-mono-tabular text-[9px] text-[var(--text-tertiary)]">
                {track.primaryMetricLabel}
              </div>
              <div className="mt-0.5 font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
                {track.primaryMetricValue}
              </div>
              <div className="mt-1.5 font-mono-tabular text-[9px] text-[var(--text-tertiary)]">
                {track.secondaryMetricLabel}
              </div>
              <div className="mt-0.5 font-mono-tabular text-[11px] text-[var(--accent-sage)]">
                {track.secondaryMetricValue}
              </div>
            </div>

            {/* Bars */}
            <div className="flex flex-col justify-center space-y-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-2">
              {track.barLabels.map((b) => (
                <div key={b.label} className="space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-[var(--text-secondary)]">
                      {b.label}
                    </span>
                    <span className="font-mono-tabular text-[var(--text-primary)]">
                      {b.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface-elevated)]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${b.pct}%` }}
                      transition={TACTILE_SPRING}
                      className="h-full rounded-full"
                      style={{
                        backgroundColor:
                          b.accent === "sage"
                            ? "var(--accent-sage)"
                            : b.accent === "terracotta"
                              ? "var(--accent-terracotta)"
                              : "var(--accent-ochre)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Visual Sparkline Preview */}
            <div className="flex flex-col justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-2">
              <div className="font-mono-tabular text-[9px] uppercase text-[var(--text-tertiary)]">
                Pipeline Curve
              </div>
              <svg
                viewBox="0 0 176 50"
                className="h-11 w-full overflow-visible"
                aria-label={`${track.key} visual curve`}
              >
                <line
                  x1="8"
                  y1="44"
                  x2="168"
                  y2="44"
                  stroke="var(--border-strong)"
                  strokeWidth="1"
                />
                <polyline
                  fill="none"
                  stroke="var(--accent-ochre)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={sparkPoints}
                />
              </svg>
            </div>
          </div>

          <div className="mt-2.5 font-mono-tabular text-[10px] text-[var(--text-tertiary)]">
            Stack: {track.tools}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
