"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Send,
  Terminal,
} from "lucide-react";
import { CANDIDATE } from "@/data/portfolio";
import {
  CONTACT_LIMITS,
  ContactFieldErrorKey,
  ContactValidationErrors,
  INQUIRY_TOPICS,
  InquiryTopic,
  validateContactPayload,
} from "@/lib/contact";
import { MagneticWrapper, TACTILE_SPRING, TextMaskReveal } from "./MotionPrimitives";

function GithubMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedinMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

type SubmitState = "ready" | "submitting" | "success" | "error";

export function ContactFooter() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderOrg, setSenderOrg] = useState("");
  const [topic, setTopic] = useState<InquiryTopic>("ML / AI Internship");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [submitState, setSubmitState] = useState<SubmitState>("ready");
  const [fieldErrors, setFieldErrors] = useState<ContactValidationErrors>({});
  const [statusMessage, setStatusMessage] = useState("");
  const [dispatchedAt, setDispatchedAt] = useState("");
  const inFlightRef = useRef(false);

  const isSubmitting = submitState === "submitting";

  const clearFieldError = (field: ContactFieldErrorKey) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitState === "error" || submitState === "success") {
      setSubmitState("ready");
      setStatusMessage("");
      setDispatchedAt("");
    }
  };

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
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${CANDIDATE.email}`;
    }
  };

  const handleComposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current || isSubmitting) return;

    const payload = {
      name: senderName,
      email: senderEmail,
      organization: senderOrg,
      topic,
      message,
      website: honeypot,
    };

    const validation = validateContactPayload(payload);
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      setStatusMessage(validation.message);
      setSubmitState("error");
      return;
    }

    inFlightRef.current = true;
    setFieldErrors({});
    setStatusMessage("");
    setSubmitState("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let body: {
        ok?: boolean;
        error?: string;
        errors?: ContactValidationErrors;
        message?: string;
        timestamp?: string;
      } = {};

      try {
        body = (await response.json()) as typeof body;
      } catch {
        // Non-JSON error response handled below
      }

      if (!response.ok || !body.ok) {
        if (body.errors) {
          setFieldErrors(body.errors);
        }
        setStatusMessage(
          body.error ||
            "Transmission failed. Please verify your details and retry."
        );
        setSubmitState("error");
        return;
      }

      setDispatchedAt(body.timestamp || "");
      setStatusMessage(
        body.message || "Message accepted for delivery."
      );
      setSubmitState("success");
      setSenderName("");
      setSenderEmail("");
      setSenderOrg("");
      setMessage("");
      setHoneypot("");
      setFieldErrors({});
    } catch {
      setStatusMessage(
        "Network error while transmitting your message. Please check your connection and retry."
      );
      setSubmitState("error");
    } finally {
      inFlightRef.current = false;
    }
  };

  const handleResetSuccess = () => {
    setSubmitState("ready");
    setStatusMessage("");
    setDispatchedAt("");
  };

  const headerStatusLabel =
    submitState === "submitting"
      ? "Transmitting..."
      : submitState === "success"
        ? "Dispatched"
        : submitState === "error"
          ? "Transmission Failed"
          : "Ready";

  const headerStatusColor =
    submitState === "submitting"
      ? "text-[var(--accent-ochre)]"
      : submitState === "error"
        ? "text-[var(--accent-terracotta)]"
        : "text-[var(--accent-sage)]";

  return (
    <footer
      id="contact"
      className="relative border-t border-[var(--border-hairline)] pt-16 pb-12 sm:pt-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Direct Terminal & Social Dock */}
          <div className="lg:col-span-6">
            <div className="mb-2 inline-flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-widest text-[var(--accent-terracotta)]">
              <Terminal className="h-3.5 w-3.5" />
              <span>04 // Direct Terminal &amp; Contact Dock</span>
            </div>
            <TextMaskReveal>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Initiate Collaboration or Technical Review
              </h2>
            </TextMaskReveal>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
              Available for Applied Machine Learning, NLP Research, and
              Multimodal AI engineering internships. Direct channels below.
            </p>

            {/* Copyable Email + Phone */}
            <div className="mt-6 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <MagneticWrapper
                  cursorText={copiedEmail ? "Copied!" : "Copy Email"}
                  strength={0.22}
                >
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
                  >
                    <Mail className="h-4 w-4 text-[var(--accent-terracotta)]" />
                    <span className="font-mono-tabular">{CANDIDATE.email}</span>
                    {copiedEmail ? (
                      <Check className="h-4 w-4 text-[var(--accent-sage)]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
                    )}
                  </button>
                </MagneticWrapper>

                <MagneticWrapper cursorText="Call / Phone" strength={0.22}>
                  <a
                    href={`tel:${CANDIDATE.phone}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 font-mono-tabular text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  >
                    <Phone className="h-4 w-4 text-[var(--accent-sage)]" />
                    <span>{CANDIDATE.phone}</span>
                  </a>
                </MagneticWrapper>
              </div>
            </div>

            {/* Magnetic Profile Links */}
            <div className="mt-6 flex flex-wrap gap-3">
              <MagneticWrapper cursorText="View Profile ↗" strength={0.25}>
                <a
                  href={CANDIDATE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-terracotta)]/50"
                >
                  <GithubMark className="h-4 w-4 text-[var(--text-primary)]" />
                  <span className="font-mono-tabular">
                    github.com/{CANDIDATE.githubHandle}
                  </span>
                </a>
              </MagneticWrapper>

              <MagneticWrapper cursorText="View Profile ↗" strength={0.25}>
                <a
                  href={CANDIDATE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-sage)]/50"
                >
                  <LinkedinMark className="h-4 w-4 text-[var(--accent-sage)]" />
                  <span className="font-mono-tabular">
                    in/{CANDIDATE.linkedinHandle}
                  </span>
                </a>
              </MagneticWrapper>

              <MagneticWrapper cursorText="400+ Solved ↗" strength={0.25}>
                <a
                  href={CANDIDATE.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-ochre)]/50"
                >
                  <Code2 className="h-4 w-4 text-[var(--accent-ochre)]" />
                  <span className="font-mono-tabular">
                    leetcode/{CANDIDATE.leetcodeHandle}
                  </span>
                </a>
              </MagneticWrapper>
            </div>
          </div>

          {/* Right: Interactive Message Composer */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleComposeSubmit}
              noValidate
              aria-busy={isSubmitting}
              className="tactile-card rounded-3xl p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                <span className="font-mono-tabular text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                  $ compose --to {CANDIDATE.email}
                </span>
                <span
                  aria-live="polite"
                  className={`inline-flex items-center gap-1.5 font-mono-tabular text-[11px] ${headerStatusColor}`}
                >
                  {submitState === "submitting" && (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  )}
                  {submitState === "success" && (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  {submitState === "error" && (
                    <AlertCircle className="h-3 w-3" />
                  )}
                  {headerStatusLabel}
                </span>
              </div>

              {/* Honeypot field for bot detection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
              >
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1 block font-mono-tabular text-[11px] text-[var(--text-tertiary)]"
                  >
                    Your Name <span className="text-[var(--accent-terracotta)]">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    disabled={isSubmitting}
                    maxLength={CONTACT_LIMITS.nameMax}
                    autoComplete="name"
                    value={senderName}
                    onChange={(e) => {
                      setSenderName(e.target.value);
                      clearFieldError("name");
                    }}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={
                      fieldErrors.name ? "contact-name-error" : undefined
                    }
                    placeholder="Recruiter / Researcher"
                    className={`w-full rounded-xl border bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                      fieldErrors.name
                        ? "border-[var(--accent-terracotta)] focus:border-[var(--accent-terracotta)]"
                        : "border-[var(--border-hairline)] focus:border-[var(--accent-terracotta)]"
                    }`}
                  />
                  {fieldErrors.name && (
                    <p
                      id="contact-name-error"
                      role="alert"
                      className="mt-1 font-mono-tabular text-[11px] text-[var(--accent-terracotta)]"
                    >
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1 block font-mono-tabular text-[11px] text-[var(--text-tertiary)]"
                  >
                    Your Email <span className="text-[var(--accent-terracotta)]">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    disabled={isSubmitting}
                    maxLength={CONTACT_LIMITS.emailMax}
                    autoComplete="email"
                    value={senderEmail}
                    onChange={(e) => {
                      setSenderEmail(e.target.value);
                      clearFieldError("email");
                    }}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={
                      fieldErrors.email ? "contact-email-error" : undefined
                    }
                    placeholder="you@organization.com"
                    className={`w-full rounded-xl border bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                      fieldErrors.email
                        ? "border-[var(--accent-terracotta)] focus:border-[var(--accent-terracotta)]"
                        : "border-[var(--border-hairline)] focus:border-[var(--accent-terracotta)]"
                    }`}
                  />
                  {fieldErrors.email && (
                    <p
                      id="contact-email-error"
                      role="alert"
                      className="mt-1 font-mono-tabular text-[11px] text-[var(--accent-terracotta)]"
                    >
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <label
                  htmlFor="contact-org"
                  className="mb-1 block font-mono-tabular text-[11px] text-[var(--text-tertiary)]"
                >
                  Team / Organization{" "}
                  <span className="text-[var(--text-tertiary)]/70">(optional)</span>
                </label>
                <input
                  id="contact-org"
                  name="organization"
                  type="text"
                  disabled={isSubmitting}
                  maxLength={CONTACT_LIMITS.organizationMax}
                  autoComplete="organization"
                  value={senderOrg}
                  onChange={(e) => {
                    setSenderOrg(e.target.value);
                    clearFieldError("organization");
                  }}
                  aria-invalid={Boolean(fieldErrors.organization)}
                  aria-describedby={
                    fieldErrors.organization ? "contact-org-error" : undefined
                  }
                  placeholder="Lab / Company"
                  className={`w-full rounded-xl border bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                    fieldErrors.organization
                      ? "border-[var(--accent-terracotta)] focus:border-[var(--accent-terracotta)]"
                      : "border-[var(--border-hairline)] focus:border-[var(--accent-terracotta)]"
                  }`}
                />
                {fieldErrors.organization && (
                  <p
                    id="contact-org-error"
                    role="alert"
                    className="mt-1 font-mono-tabular text-[11px] text-[var(--accent-terracotta)]"
                  >
                    {fieldErrors.organization}
                  </p>
                )}
              </div>

              <div className="mt-3">
                <span className="mb-1.5 block font-mono-tabular text-[11px] text-[var(--text-tertiary)]">
                  Inquiry Topic
                </span>
                <div
                  role="group"
                  aria-label="Inquiry Topic"
                  className="flex flex-wrap gap-1.5"
                >
                  {INQUIRY_TOPICS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      disabled={isSubmitting}
                      aria-pressed={topic === item}
                      onClick={() => {
                        setTopic(item);
                        clearFieldError("topic");
                      }}
                      className={`rounded-lg border px-2.5 py-1 font-mono-tabular text-[11px] transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        topic === item
                          ? "border-[var(--accent-terracotta)]/55 bg-[var(--accent-terracotta)]/15 text-[var(--text-primary)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                {fieldErrors.topic && (
                  <p
                    role="alert"
                    className="mt-1 font-mono-tabular text-[11px] text-[var(--accent-terracotta)]"
                  >
                    {fieldErrors.topic}
                  </p>
                )}
              </div>

              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label
                    htmlFor="contact-message"
                    className="font-mono-tabular text-[11px] text-[var(--text-tertiary)]"
                  >
                    Payload <span className="text-[var(--accent-terracotta)]">*</span>
                  </label>
                  <span
                    className={`font-mono-tabular text-[10px] ${
                      message.length > CONTACT_LIMITS.messageMax
                        ? "text-[var(--accent-terracotta)]"
                        : "text-[var(--text-tertiary)]"
                    }`}
                  >
                    {message.length}/{CONTACT_LIMITS.messageMax}
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={3}
                  required
                  disabled={isSubmitting}
                  maxLength={CONTACT_LIMITS.messageMax}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    clearFieldError("message");
                  }}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={
                    fieldErrors.message ? "contact-message-error" : undefined
                  }
                  placeholder="Share role details, research topic, or interview availability..."
                  className={`w-full resize-none rounded-xl border bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                    fieldErrors.message
                      ? "border-[var(--accent-terracotta)] focus:border-[var(--accent-terracotta)]"
                      : "border-[var(--border-hairline)] focus:border-[var(--accent-terracotta)]"
                  }`}
                />
                {fieldErrors.message && (
                  <p
                    id="contact-message-error"
                    role="alert"
                    className="mt-1 font-mono-tabular text-[11px] text-[var(--accent-terracotta)]"
                  >
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {/* Inline Terminal Feedback Banner */}
              <AnimatePresence mode="wait">
                {submitState === "success" && (
                  <motion.div
                    key="contact-success"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={TACTILE_SPRING}
                    role="status"
                    aria-live="polite"
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent-sage)]/45 bg-[var(--accent-sage)]/12 px-3.5 py-2.5"
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-sage)]" />
                      <div>
                        <p className="font-mono-tabular text-xs font-medium text-[var(--accent-sage)]">
                          {statusMessage}
                        </p>
                        {dispatchedAt && (
                          <p className="font-mono-tabular text-[10px] text-[var(--text-secondary)]">
                            Accepted at {dispatchedAt}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetSuccess}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono-tabular text-[10px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>New Message</span>
                    </button>
                  </motion.div>
                )}

                {submitState === "error" && statusMessage && (
                  <motion.div
                    key="contact-error"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={TACTILE_SPRING}
                    role="alert"
                    aria-live="assertive"
                    className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--accent-terracotta)]/45 bg-[var(--accent-terracotta)]/12 px-3.5 py-2.5"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-terracotta)]" />
                    <p className="font-mono-tabular text-xs text-[var(--text-primary)]">
                      {statusMessage}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono-tabular text-[11px] text-[var(--text-tertiary)]">
                  {CANDIDATE.location}
                </span>
                <MagneticWrapper
                  cursorText={
                    isSubmitting
                      ? "Sending..."
                      : submitState === "success"
                        ? "Ready Again"
                        : "Send Message →"
                  }
                  strength={0.22}
                >
                  {submitState === "success" ? (
                    <button
                      type="button"
                      onClick={handleResetSuccess}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-sage)] px-4 py-2.5 text-xs font-semibold text-[#141413] transition-all hover:brightness-105"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Dispatch Another</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-terracotta)] px-4 py-2.5 text-xs font-semibold text-[#141413] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:brightness-100"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Transmitting...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" />
                          <span>
                            {submitState === "error"
                              ? "Retry Dispatch"
                              : "Dispatch Message"}
                          </span>
                        </>
                      )}
                    </button>
                  )}
                </MagneticWrapper>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Colophon */}
        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-[var(--border-hairline)] pt-6 font-mono-tabular text-xs text-[var(--text-tertiary)] sm:flex-row sm:items-center">
          <div>
            © 2026 {CANDIDATE.name} • Applied ML, NLP &amp; Multimodal AI Lab
          </div>
          <div>
            Next.js App Router • Framer Motion Springs • GSAP • Lenis • Spatial Canvas
          </div>
        </div>
      </div>
    </footer>
  );
}
