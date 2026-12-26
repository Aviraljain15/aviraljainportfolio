"use client";

import React, { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { CustomCursor } from "./MotionPrimitives";
import { InteractiveGridBackground } from "./InteractiveGridBackground";
import { LatentPreloader } from "./LatentPreloader";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { Navbar } from "./Navbar";
import { HeroLatentSpace } from "./HeroLatentSpace";
import { ProjectsShowcase } from "./ProjectsShowcase";
import { TokenGravitySandbox } from "./TokenGravitySandbox";
import { TrackRecordTimeline } from "./TrackRecordTimeline";
import { ContactFooter } from "./ContactFooter";
import { DossierDrawer } from "./DossierDrawer";

export function PortfolioApp() {
  const [theme, setTheme] = useState<"obsidian" | "alabaster">("obsidian");
  const [dossierOpen, setDossierOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "obsidian" ? "alabaster" : "obsidian"));
  };

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <LatentPreloader />
        <CustomCursor />
        <div className="relative min-h-screen bg-canvas text-ink">
          {/* Seamless Cursor-Reactive Tensor Lattice Backdrop */}
          <InteractiveGridBackground theme={theme} />

          {/* SVG Fractal Noise Grain Overlay (3% opacity) */}
          <svg
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[60] h-full w-full opacity-[0.03]"
          >
            <filter id="lab-fractal-grain">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.82"
                numOctaves="3"
                stitchTiles="stitch"
              />
            </filter>
            <rect width="100%" height="100%" filter="url(#lab-fractal-grain)" />
          </svg>

          {/* Soft Ambient Radial Light Blooms */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[920px] overflow-hidden"
          >
            <div
              className="absolute -left-24 top-12 h-[520px] w-[520px] rounded-full blur-[130px]"
              style={{ backgroundColor: "rgba(224, 109, 83, 0.085)" }}
            />
            <div
              className="absolute right-0 top-28 h-[560px] w-[560px] rounded-full blur-[140px]"
              style={{ backgroundColor: "rgba(82, 168, 144, 0.085)" }}
            />
          </div>

          <Navbar
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenDossier={() => setDossierOpen(true)}
          />

          <main className="relative z-10">
            <HeroLatentSpace theme={theme} />
            <ProjectsShowcase />
            <TokenGravitySandbox />
            <TrackRecordTimeline />
          </main>

          <ContactFooter />
          <DossierDrawer
            open={dossierOpen}
            onClose={() => setDossierOpen(false)}
          />
        </div>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
