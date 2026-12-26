"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  Cpu,
  Database,
  GitBranch,
  Layers,
  X,
} from "lucide-react";
import { PROJECTS, ProjectData } from "@/data/portfolio";
import {
  MagneticWrapper,
  TACTILE_SPRING,
  TextMaskReveal,
} from "./MotionPrimitives";
import { useLockBodyScroll } from "./SmoothScrollProvider";
import {
  FakedditSimulator,
  MLSuiteSimulator,
  NDISimulator,
  ResQNetSimulator,
} from "./ProjectSimulators";
import {
  FakedditHeatmapVisual,
  MLManifoldVisual,
  NDIRadialVisual,
  ResQNetWaveformVisual,
} from "./ProjectVisualCenterpieces";

function renderSimulator(type: ProjectData["simulatorType"]) {
  switch (type) {
    case "resqnet":
      return <ResQNetSimulator compact />;
    case "ndi":
      return <NDISimulator />;
    case "fakeddit":
      return <FakedditSimulator />;
    case "mlsuite":
      return <MLSuiteSimulator />;
  }
}

function renderVisualCenterpiece(type: ProjectData["simulatorType"]) {
  switch (type) {
    case "resqnet":
      return <ResQNetWaveformVisual />;
    case "ndi":
      return <NDIRadialVisual />;
    case "fakeddit":
      return <FakedditHeatmapVisual />;
    case "mlsuite":
      return <MLManifoldVisual />;
  }
}

function accentBadgeClasses(accent: ProjectData["accent"]) {
  if (accent === "sage") {
    return "border-[var(--accent-sage)]/40 bg-[var(--accent-sage)]/12 text-[var(--accent-sage)]";
  }
  if (accent === "terracotta") {
    return "border-[var(--accent-terracotta)]/40 bg-[var(--accent-terracotta)]/12 text-[var(--accent-terracotta)]";
  }
  return "border-[var(--accent-ochre)]/40 bg-[var(--accent-ochre)]/12 text-[var(--accent-ochre)]";
}

const INDEX_TAGS: Record<string, string> = {
  resqnet: "01 // RESQNET",
  ndi: "02 // NDI",
  fakeddit: "03 // FAKEDDIT",
  mlsuite: "04 // ML SUITE",
};

interface StackedDossierCardProps {
  project: ProjectData;
  index: number;
  total: number;
  onExpand: (project: ProjectData) => void;
  modalOpen: boolean;
}

function StackedDossierCard({
  project,
  index,
  total,
  onExpand,
  modalOpen,
}: StackedDossierCardProps) {
  const cardWrapperRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: cardWrapperRef,
    offset: ["start start", "end start"],
  });

  const isLast = index === total - 1;
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, isLast ? 1 : 0.94]
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 1],
    [1, isLast ? 1 : 0.7]
  );
  const filter = useTransform(
    scrollYProgress,
    [0, 1],
    ["blur(0px)", isLast ? "blur(0px)" : "blur(1.8px)"]
  );

  const topOffset = 84 + index * 16;

  return (
    <div
      id={`project-${project.id}`}
      ref={cardWrapperRef}
      style={{ zIndex: index + 1 }}
      className="relative mb-10 last:mb-0 md:min-h-[82vh]"
    >
      <motion.article
        style={
          prefersReduced || modalOpen
            ? { top: `${topOffset}px` }
            : {
                top: `${topOffset}px`,
                scale,
                opacity,
                filter,
              }
        }
        className={`tactile-card rounded-3xl p-5 sm:p-8 ${
          prefersReduced ? "" : "md:sticky"
        }`}
      >
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-8">
          {/* Left 55% (7 cols): Architectural Title, Metrics, Mini-Simulator, Expand */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-0.5 font-mono-tabular text-[11px] font-semibold tracking-wider text-[var(--text-primary)]">
                    {INDEX_TAGS[project.id] ?? project.code}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[var(--text-tertiary)]">
                    {project.code}
                  </span>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono-tabular text-[10px] font-medium ${accentBadgeClasses(
                    project.accent
                  )}`}
                >
                  {project.status}
                </span>
              </div>

              <h3 className="mt-3.5 font-display text-2xl font-bold leading-tight text-[var(--text-primary)] sm:text-3xl">
                {project.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {project.summary}
              </p>

              {/* Verified Metrics Row */}
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {project.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/75 px-3 py-2"
                  >
                    <div className="font-mono-tabular text-base font-semibold text-[var(--text-primary)]">
                      {m.value}
                    </div>
                    <div className="text-[10px] text-[var(--text-tertiary)]">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Impact Highlights */}
              <ul className="mt-4 space-y-1.5">
                {project.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-terracotta)]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive Inline Simulator */}
            <div className="space-y-3">
              {renderSimulator(project.simulatorType)}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2 py-0.5 font-mono-tabular text-[10px] text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <MagneticWrapper cursorText="Open Architecture →" strength={0.2}>
                  <button
                    type="button"
                    onClick={() => onExpand(project)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-terracotta)]/50 bg-[var(--accent-terracotta)]/15 px-4 py-2 font-mono-tabular text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-terracotta)]/25"
                  >
                    <span>Expand Full Architecture</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" />
                  </button>
                </MagneticWrapper>
              </div>
            </div>
          </div>

          {/* Right 45% (5 cols): Bespoke Animated Visual Centerpiece */}
          <div className="lg:col-span-5">
            {renderVisualCenterpiece(project.simulatorType)}
          </div>
        </div>
      </motion.article>
    </div>
  );
}

const emptySubscribe = () => () => {};

export function ProjectsShowcase() {
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(
    null
  );
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useLockBodyScroll(Boolean(selectedProject));

  useEffect(() => {
    if (!selectedProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedProject]);

  return (
    <section id="work" className="relative py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 -z-10 h-[480px] w-[760px] -translate-x-1/2 rounded-full blur-[160px]"
        style={{ backgroundColor: "rgba(217, 160, 91, 0.05)" }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Header with Text-Mask Reveal */}
        <div className="mb-12 flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-widest text-[var(--accent-terracotta)]">
              <Layers className="h-3.5 w-3.5" />
              <span>01 // Pinned Research Dossiers</span>
            </div>
            <TextMaskReveal>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
                Stacked Systems &amp; Interactive Architecture
              </h2>
            </TextMaskReveal>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Scroll through the tactile deck of flagship builds. Each dossier
            pairs an interactive inference simulator with a live visual
            telemetry centerpiece.
          </p>
        </div>

        {/* Pinned Stacking Deck */}
        <div className="relative">
          {PROJECTS.map((project, idx) => (
            <StackedDossierCard
              key={project.id}
              project={project}
              index={idx}
              total={PROJECTS.length}
              onExpand={setSelectedProject}
              modalOpen={Boolean(selectedProject)}
            />
          ))}
        </div>
      </div>

      {/* Full Case Study Modal — portaled to body so it escapes <main>'s z-10 stacking context */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {selectedProject && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                data-lenis-prevent
                onClick={(e) => {
                  if (e.target === e.currentTarget) setSelectedProject(null);
                }}
                className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#141413]/82 p-3 backdrop-blur-md sm:p-6"
              >
                <motion.div
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 18, scale: 0.97 }}
                  transition={TACTILE_SPRING}
                  data-lenis-prevent
                  onClick={(e) => e.stopPropagation()}
                  onWheel={(e) => e.stopPropagation()}
                  onTouchMove={(e) => e.stopPropagation()}
                  role="dialog"
                  aria-modal="true"
                  aria-label={selectedProject.title}
                  className="tactile-card relative z-[105] pointer-events-auto max-h-[90vh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-3xl p-5 sm:p-8"
                >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono-tabular text-[10px] font-semibold text-[var(--text-primary)]">
                      {INDEX_TAGS[selectedProject.id] ?? selectedProject.code}
                    </span>
                    <span className="font-mono-tabular text-xs text-[var(--text-tertiary)]">
                      {selectedProject.code}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono-tabular text-[11px] font-medium ${accentBadgeClasses(
                        selectedProject.accent
                      )}`}
                    >
                      {selectedProject.status}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                    {selectedProject.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {selectedProject.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close case study"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {selectedProject.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
                  >
                    <div className="font-mono-tabular text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                      {m.value}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <h4 className="mb-3 flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--accent-terracotta)]">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>Verified Technical Highlights</span>
                </h4>
                <ul className="space-y-2.5">
                  {selectedProject.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-sage)]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div className="mb-1.5 flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--accent-ochre)]">
                    <Database className="h-3.5 w-3.5" />
                    <span>Dataset Auditing Methodology</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {selectedProject.datasetAudit}
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div className="mb-1.5 flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--accent-sage)]">
                    <GitBranch className="h-3.5 w-3.5" />
                    <span>Evaluation Splits &amp; Guardrails</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {selectedProject.evalSplit}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="mb-3 font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
                  System Architecture &amp; Dataflow
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {selectedProject.architecture.map((step) => (
                    <div
                      key={step.stage}
                      className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <div>
                        <div className="font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--accent-terracotta)]">
                          {step.stage}
                        </div>
                        <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                          {step.module}
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                          {step.detail}
                        </p>
                      </div>
                      {step.tensorShape && (
                        <div className="mt-3 border-t border-[var(--border-hairline)] pt-2 font-mono-tabular text-[10px] text-[var(--accent-sage)]">
                          {step.tensorShape}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative z-20 mt-6 pointer-events-auto">
                <h4 className="mb-2.5 font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
                  Interactive Lab Simulator
                </h4>
                {renderSimulator(selectedProject.simulatorType)}
              </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
