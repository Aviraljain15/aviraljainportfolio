"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Copy, FileText, Moon, Sun, Menu, X } from "lucide-react";
import { CANDIDATE } from "@/data/portfolio";
import { MagneticWrapper, TACTILE_SPRING } from "./MotionPrimitives";
import { scrollToSection } from "./SmoothScrollProvider";

interface NavbarProps {
  theme: "obsidian" | "alabaster";
  onToggleTheme: () => void;
  onOpenDossier: () => void;
}

const NAV_ITEMS = [
  { label: "Work", id: "work" },
  { label: "Research", id: "research" },
  { label: "Stack", id: "sandbox" },
  { label: "Track Record", id: "track-record" },
  { label: "Contact", id: "contact" },
];

export function Navbar({
  theme,
  onToggleTheme,
  onOpenDossier,
}: NavbarProps) {
  const [copied, setCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(CANDIDATE.email);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = CANDIDATE.email;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${CANDIDATE.email}`;
    }
  };

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    if (id === "research") {
      scrollToSection("project-ndi");
      return;
    }
    scrollToSection(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <motion.nav
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={TACTILE_SPRING}
        aria-label="Primary Navigation"
        className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--glass-bg)] px-4 py-2.5 shadow-lg backdrop-blur-xl"
        style={{
          boxShadow:
            "inset 0 1px 0 0 var(--specular-highlight), 0 16px 40px -20px rgba(20, 20, 19, 0.55)",
        }}
      >
        {/* Brand & Live Status */}
        <div className="flex items-center gap-3">
          <MagneticWrapper cursorText="Top ↑" strength={0.2}>
            <button
              type="button"
              onClick={() => scrollToSection("hero")}
              className="flex items-center gap-2.5 rounded-xl px-2 py-1 text-left transition-colors hover:bg-[var(--bg-surface-elevated)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] font-mono-tabular text-xs font-semibold text-[var(--accent-terracotta)]">
                AJ
              </span>
              <span className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)]">
                Aviral Jain
              </span>
            </button>
          </MagneticWrapper>

          <div
            className="hidden items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 xl:flex"
            title={CANDIDATE.availability}
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-sage)] opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-sage)]" />
            </span>
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">
              {CANDIDATE.availability}
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <MagneticWrapper
              key={item.id}
              strength={0.22}
              cursorText={`Jump: ${item.label}`}
            >
              <button
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
              >
                {item.label}
              </button>
            </MagneticWrapper>
          ))}
        </div>

        {/* Action Cluster */}
        <div className="flex items-center gap-2">
          <MagneticWrapper
            strength={0.22}
            cursorText={copied ? "Copied!" : "Copy Email"}
          >
            <button
              type="button"
              onClick={handleCopyEmail}
              className="hidden items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] sm:flex"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                  <span className="font-mono-tabular text-[var(--accent-sage)]">
                    Copied
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </MagneticWrapper>

          <MagneticWrapper strength={0.22} cursorText="Open CV Dossier">
            <button
              type="button"
              onClick={onOpenDossier}
              className="flex items-center gap-1.5 rounded-xl border border-[var(--accent-terracotta)]/40 bg-[var(--accent-terracotta)]/12 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-terracotta)]/20"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" />
              <span className="hidden sm:inline">Lab Dossier</span>
              <span className="sm:hidden">CV</span>
            </button>
          </MagneticWrapper>

          <MagneticWrapper
            strength={0.22}
            cursorText={
              theme === "obsidian" ? "Paper Mode" : "Obsidian Mode"
            }
          >
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle color theme"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {theme === "obsidian" ? (
                <Sun className="h-3.5 w-3.5 text-[var(--accent-ochre)]" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" />
              )}
            </button>
          </MagneticWrapper>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={TACTILE_SPRING}
            data-lenis-prevent
            className="mx-auto mt-2 max-h-[calc(100svh-5.5rem)] max-w-7xl overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 shadow-xl md:hidden"
          >
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-sage)]" />
              <span className="text-xs text-[var(--text-secondary)]">
                {CANDIDATE.availability}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-left text-xs font-medium text-[var(--text-primary)]"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={handleCopyEmail}
                className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-2.5 text-xs font-medium text-[var(--text-primary)]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[var(--accent-terracotta)]" />
                )}
                <span>{copied ? "Copied Email!" : CANDIDATE.email}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
