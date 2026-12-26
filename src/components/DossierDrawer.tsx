"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Printer, X } from "lucide-react";
import {
  ACHIEVEMENTS,
  CANDIDATE,
  EDUCATION,
  PROJECTS,
  SKILL_MATRIX,
} from "@/data/portfolio";
import { TACTILE_SPRING } from "./MotionPrimitives";
import { useLockBodyScroll } from "./SmoothScrollProvider";

interface DossierDrawerProps {
  open: boolean;
  onClose: () => void;
}

const emptySubscribe = () => () => {};

async function copyWithFallback(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function DossierDrawer({ open, onClose }: DossierDrawerProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleCopyPlaintext = async () => {
    const text = [
      `${CANDIDATE.name} — ${CANDIDATE.headline}`,
      `${CANDIDATE.location} | ${CANDIDATE.email} | ${CANDIDATE.phone}`,
      `GitHub: ${CANDIDATE.github} | LinkedIn: ${CANDIDATE.linkedin} | LeetCode: ${CANDIDATE.leetcodeHandle} (400+ solved)`,
      "",
      "BIO",
      CANDIDATE.bio,
      "",
      "EDUCATION",
      ...EDUCATION.map(
        (e) => `- ${e.institution} — ${e.degree} (${e.period}): ${e.detail}`
      ),
      "",
      "PROJECTS & RESEARCH",
      ...PROJECTS.map(
        (p) => `- ${p.title}\n  ${p.highlights.join(" ")}`
      ),
      "",
      "ACHIEVEMENTS",
      ...ACHIEVEMENTS.map((a) => `- ${a.title}: ${a.description}`),
    ].join("\n");

    const ok = await copyWithFallback(text);
    if (ok) {
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[100] flex justify-end overflow-hidden bg-[#141413]/75 backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={TACTILE_SPRING}
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Aviral Jain Technical Dossier"
            className="h-full w-full max-w-2xl overflow-y-auto overscroll-contain border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
              <div>
                <div className="font-mono-tabular text-[11px] uppercase tracking-widest text-[var(--accent-terracotta)]">
                  Technical Dossier // Quick Recruiter View
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                  {CANDIDATE.name}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {CANDIDATE.headline}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dossier"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyPlaintext}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-primary)]"
              >
                {copiedSummary ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" />
                )}
                <span>
                  {copiedSummary ? "Copied Summary" : "Copy Plaintext CV"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Page</span>
              </button>
            </div>

            <div className="mt-6 space-y-6 text-sm">
              <section>
                <h3 className="mb-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--accent-sage)]">
                  Education
                </h3>
                <div className="space-y-2.5">
                  {EDUCATION.map((edu) => (
                    <div
                      key={edu.id}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <div className="flex flex-wrap justify-between gap-1 font-semibold text-[var(--text-primary)]">
                        <span>{edu.institution}</span>
                        <span className="font-mono-tabular text-xs text-[var(--text-tertiary)]">
                          {edu.period}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--accent-terracotta)]">
                        {edu.degree}
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {edu.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mb-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--accent-terracotta)]">
                  Projects &amp; Research
                </h3>
                <div className="space-y-3">
                  {PROJECTS.map((proj) => (
                    <div
                      key={proj.id}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <div className="font-semibold text-[var(--text-primary)]">
                        {proj.title}
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs text-[var(--text-secondary)]">
                        {proj.highlights.map((h) => (
                          <li key={h}>• {h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mb-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--accent-ochre)]">
                  Achievements
                </h3>
                <div className="space-y-2">
                  {ACHIEVEMENTS.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-xs"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        {a.title}:{" "}
                      </span>
                      <span className="text-[var(--text-secondary)]">
                        {a.description}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mb-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
                  Technical Skills Matrix
                </h3>
                <div className="space-y-2">
                  {SKILL_MATRIX.map((cat) => (
                    <div key={cat.category} className="text-xs">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {cat.category}:{" "}
                      </span>
                      <span className="font-mono-tabular text-[var(--text-secondary)]">
                        {cat.items.join(" • ")}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
