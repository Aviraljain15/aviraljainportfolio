"use client";

import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { Grid2x2, Layers, Sparkles } from "lucide-react";
import { SKILL_MATRIX } from "@/data/portfolio";
import { TACTILE_SPRING, TextMaskReveal } from "./MotionPrimitives";

interface RibbonToken {
  label: string;
  accent: "terracotta" | "sage" | "ochre";
  context: string;
}

const RIBBON_1: RibbonToken[] = [
  {
    label: "Python",
    accent: "ochre",
    context: "Core engineering language across ResQNet, NDI, Fakeddit Audit & IIT Madras BS (Grade A).",
  },
  {
    label: "FastAPI",
    accent: "sage",
    context: "Powers ResQNet modular REST endpoints & temporal video severity inference pipelines.",
  },
  {
    label: "PyTorch",
    accent: "sage",
    context: "Deep learning & multimodal tensor workflows alongside CLIP and vision backbones.",
  },
  {
    label: "TensorFlow",
    accent: "sage",
    context: "Used for CNN training & fine-tuning pipelines in computer vision tasks.",
  },
  {
    label: "XGBoost",
    accent: "terracotta",
    context: "Core gradient-boosted tabular estimator in Narrative Degradation Index (NDI).",
  },
  {
    label: "OpenAI CLIP",
    accent: "sage",
    context: "Used in ResQNet for zero-shot image-text authenticity filtering of disaster media.",
  },
  {
    label: "MobileNetV2",
    accent: "sage",
    context: "Fine-tuned on 11,623 images across 7 disaster categories reaching 96.3% val accuracy in ResQNet.",
  },
];

const RIBBON_2: RibbonToken[] = [
  {
    label: "spaCy",
    accent: "terracotta",
    context: "Dependency & POS parsing backbone extracting syntactic complexity in NDI.",
  },
  {
    label: "Sentence Transformers",
    accent: "terracotta",
    context: "Computes utterance-level semantic & referential coherence across speech transcripts in NDI.",
  },
  {
    label: "SHAP",
    accent: "terracotta",
    context: "Used in Narrative Degradation Index (NDI) for 16-feature clinical interpretability.",
  },
  {
    label: "TF-IDF",
    accent: "ochre",
    context: "Powers ResQNet text filtering and the 83.35% / 0.8284 macro-F1 clean baseline in Fakeddit.",
  },
  {
    label: "Linguistic Feature Engineering",
    accent: "terracotta",
    context: "16-feature cognitive-risk framework spanning lexical diversity, disfluencies & info density.",
  },
  {
    label: "Leakage-Resistant Eval",
    accent: "ochre",
    context: "Enforced 292-patient (234/58) splits in NDI and subreddit-debiased auditing in Fakeddit.",
  },
];

const RIBBON_3: RibbonToken[] = [
  {
    label: "400+ LeetCode DSA",
    accent: "ochre",
    context: "Solved 400+ problems (avi_jain15) across Arrays, Strings, Trees, Recursion & Dynamic Programming.",
  },
  {
    label: "SQL",
    accent: "ochre",
    context: "Relational querying, dataset slicing, and DBMS foundations.",
  },
  {
    label: "OpenCV",
    accent: "sage",
    context: "Video frame sampling and preprocessing for ResQNet temporal severity trend analysis.",
  },
  {
    label: "Hugging Face",
    accent: "sage",
    context: "Transformer model loading and multimodal embedding extraction workflows.",
  },
  {
    label: "ARIMA",
    accent: "ochre",
    context: "Autoregressive time-series forecasting built in the Applied ML Suite & BGI Winner MKisans.",
  },
  {
    label: "PCA",
    accent: "ochre",
    context: "Dimensionality reduction and variance analysis across 10 datasets in the Applied ML Suite.",
  },
  {
    label: "GridSearchCV",
    accent: "sage",
    context: "Systematic cross-validated hyperparameter tuning across 8 end-to-end ML pipelines.",
  },
];

interface VelocityRibbonProps {
  tokens: RibbonToken[];
  direction: 1 | -1;
  baseSpeed: number;
  tiltClass: string;
  activeToken: RibbonToken | null;
  pinnedToken: RibbonToken | null;
  onSelectToken: (token: RibbonToken | null) => void;
  onTogglePinToken: (token: RibbonToken) => void;
}

function VelocityRibbon({
  tokens,
  direction,
  baseSpeed,
  tiltClass,
  activeToken,
  pinnedToken,
  onSelectToken,
  onTogglePinToken,
}: VelocityRibbonProps) {
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const baseX = useMotionValue(direction === 1 ? 0 : -50);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 360,
  });
  const velocityFactor = useTransform(smoothVelocity, [-1500, 1500], [-3.5, 3.5]);
  const speedScale = useRef(1);

  useAnimationFrame((_, delta) => {
    if (prefersReduced) return;
    const targetScale = hovered ? 0 : 1;
    speedScale.current += (targetScale - speedScale.current) * 0.12;

    if (speedScale.current < 0.01) return;

    const vf = velocityFactor.get();
    const moveBy =
      (direction * baseSpeed + vf * direction * 18) *
      speedScale.current *
      (Math.min(delta, 40) / 1000);

    let next = baseX.get() - moveBy;
    if (next <= -50) next += 50;
    if (next >= 0) next -= 50;
    baseX.set(next);
  });

  const xPercent = useTransform(baseX, (v) => `${v}%`);

  const renderGroup = (copyIdx: number) => (
    <div key={copyIdx} className="flex shrink-0 items-center gap-3.5 pr-3.5">
      {tokens.map((token) => {
        const isLit =
          activeToken?.label === token.label ||
          pinnedToken?.label === token.label;
        const dotColor =
          token.accent === "sage"
            ? "bg-[var(--accent-sage)]"
            : token.accent === "terracotta"
              ? "bg-[var(--accent-terracotta)]"
              : "bg-[var(--accent-ochre)]";
        const activeRing =
          token.accent === "sage"
            ? "border-[var(--accent-sage)] bg-[var(--accent-sage)]/18 shadow-[0_0_24px_rgba(82,168,144,0.22)]"
            : token.accent === "terracotta"
              ? "border-[var(--accent-terracotta)] bg-[var(--accent-terracotta)]/18 shadow-[0_0_24px_rgba(224,109,83,0.22)]"
              : "border-[var(--accent-ochre)] bg-[var(--accent-ochre)]/18 shadow-[0_0_24px_rgba(217,160,91,0.22)]";

        return (
          <button
            key={`${copyIdx}-${token.label}`}
            type="button"
            onClick={() => onTogglePinToken(token)}
            onMouseEnter={() => onSelectToken(token)}
            onFocus={() => onSelectToken(token)}
            aria-pressed={pinnedToken?.label === token.label}
            data-cursor="Pin Usage"
            className={`inline-flex items-center gap-2.5 whitespace-nowrap rounded-2xl border px-4 py-2.5 font-mono-tabular text-xs font-medium transition-all duration-200 sm:px-5 sm:py-3 sm:text-sm ${
              isLit
                ? `${activeRing} text-[var(--text-primary)] scale-[1.03]`
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            }`}
          >
            <span className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`} />
            <span>{token.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        onSelectToken(null);
      }}
      className={`relative w-full overflow-hidden py-2 ${tiltClass}`}
    >
      <motion.div style={{ x: xPercent }} className="flex w-max">
        {renderGroup(0)}
        {renderGroup(1)}
        {renderGroup(2)}
        {renderGroup(3)}
      </motion.div>
    </div>
  );
}

export function TokenGravitySandbox() {
  const prefersReduced = useReducedMotion();
  const [showStaticIndex, setShowStaticIndex] = useState(Boolean(prefersReduced));
  const [hoveredToken, setHoveredToken] = useState<RibbonToken | null>(null);
  const [pinnedToken, setPinnedToken] = useState<RibbonToken | null>(null);

  const displayedToken = hoveredToken ?? pinnedToken;
  const effectiveStatic = prefersReduced || showStaticIndex;

  const handleTogglePinToken = (token: RibbonToken) => {
    setPinnedToken((prev) => (prev?.label === token.label ? null : token));
  };

  return (
    <section id="sandbox" className="relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-widest text-[var(--accent-sage)]">
              <Layers className="h-3.5 w-3.5" />
              <span>02 // Kinetic Stack &amp; Tooling Constellation</span>
            </div>
            <TextMaskReveal>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
                Velocity Stack Ribbons &amp; Usage Inspector
              </h2>
            </TextMaskReveal>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!prefersReduced && (
              <button
                type="button"
                onClick={() => setShowStaticIndex((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 font-mono-tabular text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
              >
                <Grid2x2 className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" />
                <span>
                  {showStaticIndex ? "Kinetic Velocity Mode" : "View All Index"}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Floating Live Context Pill */}
        <div className="mb-6 min-h-[54px]">
          <AnimatePresence mode="wait">
            {displayedToken ? (
              <motion.div
                key={displayedToken.label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={TACTILE_SPRING}
                className="tactile-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-terracotta)]/45 bg-[var(--accent-terracotta)]/15 px-2.5 py-1 font-mono-tabular text-xs font-semibold text-[var(--accent-terracotta)]">
                    <Sparkles className="h-3 w-3" />
                    {displayedToken.label}
                  </span>
                  <span className="text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm">
                    {displayedToken.context}
                  </span>
                </div>
                {pinnedToken?.label === displayedToken.label && (
                  <button
                    type="button"
                    onClick={() => setPinnedToken(null)}
                    className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-tabular text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Unpin
                  </button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="idle-prompt"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 rounded-2xl border border-dashed border-[var(--border-hairline)] px-4 py-3 font-mono-tabular text-xs text-[var(--text-tertiary)]"
              >
                <span>
                  Hover or click any skill token on the kinetic ribbons below to
                  pause momentum and inspect its real project deployment.
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Kinetic Dual-Direction Velocity Ribbons OR Static Index */}
      {effectiveStatic ? (
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {SKILL_MATRIX.map((group) => {
              const accentText =
                group.accent === "sage"
                  ? "text-[var(--accent-sage)]"
                  : group.accent === "terracotta"
                    ? "text-[var(--accent-terracotta)]"
                    : "text-[var(--accent-ochre)]";
              return (
                <div
                  key={group.category}
                  className="tactile-card rounded-2xl p-5"
                >
                  <div
                    className={`mb-3 font-mono-tabular text-xs font-semibold uppercase tracking-wider ${accentText}`}
                  >
                    {group.category}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-tabular text-xs text-[var(--text-primary)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="relative space-y-3 py-4">
          <VelocityRibbon
            tokens={RIBBON_1}
            direction={1}
            baseSpeed={4.2}
            tiltClass="-rotate-[0.8deg]"
            activeToken={displayedToken}
            pinnedToken={pinnedToken}
            onSelectToken={setHoveredToken}
            onTogglePinToken={handleTogglePinToken}
          />
          <VelocityRibbon
            tokens={RIBBON_2}
            direction={-1}
            baseSpeed={3.8}
            tiltClass="rotate-[0.7deg]"
            activeToken={displayedToken}
            pinnedToken={pinnedToken}
            onSelectToken={setHoveredToken}
            onTogglePinToken={handleTogglePinToken}
          />
          <VelocityRibbon
            tokens={RIBBON_3}
            direction={1}
            baseSpeed={4.5}
            tiltClass="-rotate-[0.6deg]"
            activeToken={displayedToken}
            pinnedToken={pinnedToken}
            onSelectToken={setHoveredToken}
            onTogglePinToken={handleTogglePinToken}
          />
        </div>
      )}
    </section>
  );
}
