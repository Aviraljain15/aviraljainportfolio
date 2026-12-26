"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { Award, BookOpen, Code2, Trophy } from "lucide-react";
import { ACHIEVEMENTS, EDUCATION } from "@/data/portfolio";
import { TextMaskReveal, TiltSpotlightCard } from "./MotionPrimitives";

gsap.registerPlugin(ScrollTrigger);

export function TrackRecordTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const bezierPathRef = useRef<SVGPathElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !sectionRef.current || !bezierPathRef.current) return;

    const path = bezierPathRef.current;
    const totalLen = path.getTotalLength();

    const ctx = gsap.context(() => {
      gsap.set(path, {
        strokeDasharray: totalLen,
        strokeDashoffset: totalLen,
      });

      gsap.to(path, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 68%",
          end: "bottom 75%",
          scrub: 0.65,
        },
      });

      gsap.utils.toArray<HTMLElement>(".signal-node").forEach((node) => {
        gsap.fromTo(
          node,
          { scale: 0.75, opacity: 0.45 },
          {
            scale: 1.15,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: node,
              start: "top 65%",
              end: "top 45%",
              scrub: true,
            },
          }
        );
      });

      gsap.from(".timeline-item", {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      id="track-record"
      ref={sectionRef}
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header with Text-Mask Reveal */}
        <div className="mb-14 flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-widest text-[var(--accent-ochre)]">
              <Trophy className="h-3.5 w-3.5" />
              <span>03 // Competitive Wins &amp; Dual-Degree Track</span>
            </div>
            <TextMaskReveal>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
                Hackathon Benchmarks &amp; Academic Foundations
              </h2>
            </TextMaskReveal>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Parallel academic rigor across B.Tech Data Science and IIT Madras BS,
            validated through national hackathon finals and 400+ algorithmic
            problems.
          </p>
        </div>

        {/* Editorial Split-Screen with Central Glowing Bezier Signal Path */}
        <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Glowing Central Spine on Desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-[58.333%] top-4 hidden w-12 -translate-x-1/2 lg:block"
          >
            <svg
              viewBox="0 0 48 800"
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible"
            >
              <defs>
                <filter id="signal-glow" x="-50%" y="-20%" width="200%" height="140%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* Static track */}
              <path
                d="M24,0 C40,120 8,240 24,360 C40,480 8,620 24,800"
                fill="none"
                stroke="var(--border-hairline)"
                strokeWidth="1.5"
              />
              {/* GSAP Scroll-Scrubbed Glowing Beam */}
              <path
                ref={bezierPathRef}
                d="M24,0 C40,120 8,240 24,360 C40,480 8,620 24,800"
                fill="none"
                stroke="var(--accent-terracotta)"
                strokeWidth="2.5"
                strokeLinecap="round"
                filter="url(#signal-glow)"
              />
            </svg>
          </div>

          {/* Left 7 Cols: Competitive Track Record */}
          <div className="relative lg:col-span-7">
            <div className="mb-5 flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              <Award className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
              <span>Competitive Track Record</span>
            </div>

            <div className="space-y-4">
              {ACHIEVEMENTS.map((item) => {
                const accentText =
                  item.accent === "sage"
                    ? "text-[var(--accent-sage)] border-[var(--accent-sage)]/40 bg-[var(--accent-sage)]/12"
                    : item.accent === "terracotta"
                      ? "text-[var(--accent-terracotta)] border-[var(--accent-terracotta)]/40 bg-[var(--accent-terracotta)]/12"
                      : "text-[var(--accent-ochre)] border-[var(--accent-ochre)]/40 bg-[var(--accent-ochre)]/12";

                const nodeColor =
                  item.accent === "sage"
                    ? "bg-[var(--accent-sage)] shadow-[0_0_16px_rgba(82,168,144,0.7)]"
                    : item.accent === "terracotta"
                      ? "bg-[var(--accent-terracotta)] shadow-[0_0_16px_rgba(224,109,83,0.7)]"
                      : "bg-[var(--accent-ochre)] shadow-[0_0_16px_rgba(217,160,91,0.7)]";

                return (
                  <div key={item.id} className="timeline-item relative">
                    <span
                      aria-hidden="true"
                      className={`signal-node absolute -right-[30px] top-8 hidden h-3 w-3 rounded-full border-2 border-[var(--bg-canvas)] lg:block ${nodeColor}`}
                    />
                    <TiltSpotlightCard
                      accentColor={item.accent}
                      cursorText={item.metric}
                      maxTilt={4}
                    >
                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-mono-tabular text-[10px] font-semibold ${accentText}`}
                          >
                            {item.badge} • {item.year}
                          </span>
                          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
                            {item.metric}
                          </span>
                        </div>
                        <h3 className="mt-2.5 font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                          {item.title}
                        </h3>
                        <div className="mt-0.5 text-xs font-medium text-[var(--text-tertiary)]">
                          {item.subtitle}
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {item.description}
                        </p>
                      </div>
                    </TiltSpotlightCard>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Dual Academic Track & DSA Core */}
          <div className="lg:col-span-5">
            <div className="mb-5 flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" />
              <span>Dual Academic Track</span>
            </div>

            <div className="space-y-4">
              {EDUCATION.map((edu) => {
                const badgeColor =
                  edu.accent === "sage"
                    ? "text-[var(--accent-sage)]"
                    : "text-[var(--accent-terracotta)]";
                const nodeColor =
                  edu.accent === "sage"
                    ? "bg-[var(--accent-sage)] shadow-[0_0_16px_rgba(82,168,144,0.7)]"
                    : "bg-[var(--accent-terracotta)] shadow-[0_0_16px_rgba(224,109,83,0.7)]";

                return (
                  <div key={edu.id} className="timeline-item relative">
                    <span
                      aria-hidden="true"
                      className={`signal-node absolute -left-[30px] top-8 hidden h-3 w-3 rounded-full border-2 border-[var(--bg-canvas)] lg:block ${nodeColor}`}
                    />
                    <TiltSpotlightCard
                      accentColor={edu.accent}
                      cursorText="Academic Track"
                      maxTilt={4}
                    >
                      <div className="p-5 sm:p-6">
                        <div
                          className={`font-mono-tabular text-[11px] font-semibold uppercase tracking-wider ${badgeColor}`}
                        >
                          {edu.period}
                        </div>
                        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[var(--text-primary)]">
                          {edu.institution}
                        </h3>
                        <div className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                          {edu.degree}
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {edu.detail}
                        </p>
                      </div>
                    </TiltSpotlightCard>
                  </div>
                );
              })}

              {/* LeetCode / CS Core Card */}
              <div className="timeline-item tactile-card relative rounded-2xl p-5 sm:p-6">
                <span
                  aria-hidden="true"
                  className="signal-node absolute -left-[30px] top-8 hidden h-3 w-3 rounded-full border-2 border-[var(--bg-canvas)] bg-[var(--accent-ochre)] shadow-[0_0_16px_rgba(217,160,91,0.7)] lg:block"
                />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--accent-ochre)]">
                    <Code2 className="h-4 w-4" />
                    <span>DSA &amp; Systems Core</span>
                  </div>
                  <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                    @avi_jain15
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                    <div className="font-mono-tabular text-xl font-bold text-[var(--accent-ochre)]">
                      400+
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      LeetCode Problems
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                    <div className="font-mono-tabular text-xl font-bold text-[var(--accent-sage)]">
                      Grade A
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      IITM Python &amp; Eng II
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  Core coverage across Arrays, Strings, Trees, Recursion,
                  Dynamic Programming, OOP, DBMS, and Operating Systems.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
