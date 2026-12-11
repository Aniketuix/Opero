"use client";

import React from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";

/** Glowing AI Button matching Figma's bokeh-framed Try AI button */
export function TryAiButton({ onClick, className = "" }: { onClick?: () => void; className?: string }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      className={`group relative flex h-[42px] items-center justify-center overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-[3.5px] shadow-[var(--shadow-depth-outer)] cursor-pointer ${className}`}
    >
      {/* Subtle animated bokeh glow peeking behind the frosted pill */}
      <motion.img
        src="/assets/brand/bokeh-1.png"
        alt=""
        animate={{ rotate: [90, 110, 90], scale: [1, 1.08, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-16 -left-8 h-[130px] w-[130px] object-cover opacity-85"
      />
      <motion.img
        src="/assets/brand/bokeh-1.png"
        alt=""
        animate={{ x: [0, 6, 0], y: [0, -4, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-4 left-3 h-[130px] w-[130px] object-cover opacity-80"
      />
      <span className="relative z-10 flex h-full w-full items-center justify-center gap-2 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 px-4 text-[14px] font-medium tracking-[-0.14px] text-[var(--text-heading)] backdrop-blur-xl dark:bg-[#14151d]/90">
        <span className="flex h-4 w-4 items-center justify-center">
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
          </svg>
        </span>
        <span>Try AI</span>
      </span>
    </motion.button>
  );
}

/** Figma Checkbox component */
export function OperoCheckbox({
  checked,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  onChange: () => void;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel || "Select row"}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition-all cursor-pointer ${
        checked
          ? "border-[var(--primary-300)] bg-[var(--primary-solid)] text-[var(--primary-text-on)] shadow-[0px_0px_1px_0px_rgba(0,0,0,0.1),0px_2px_4px_0px_rgba(0,0,0,0.2)]"
          : "border-[var(--border-default)] bg-[var(--bg-subtle)] hover:border-[var(--text-muted)]"
      }`}
    >
      {checked && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
    </button>
  );
}

/** Figma Toggle Switch matching cyan active & muted inactive */
export function OperoToggle({
  checked,
  onChange,
  size = "md",
  ariaLabel,
}: {
  checked: boolean;
  onChange: () => void;
  size?: "sm" | "md";
  ariaLabel?: string;
}) {
  const dims = size === "sm" ? "h-5 w-9" : "h-6 w-11";
  const thumb = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const translate = size === "sm" ? (checked ? "translate-x-4" : "translate-x-0.5") : checked ? "translate-x-5" : "translate-x-0.5";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || "Toggle"}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`relative inline-flex ${dims} shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer ${
        checked ? "bg-[#38C6D9]" : "bg-[var(--border-default)] dark:bg-[#2c2e3e]"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className={`inline-block ${thumb} rounded-full bg-white shadow-sm ${translate}`}
      />
    </button>
  );
}

/** Semantic Status Badge (Success / Connected / Syncing / Queued / Failed / Error / Owner / Admin) */
export function StatusBadge({
  status,
  tone,
}: {
  status: string;
  tone?: "success" | "warning" | "error" | "neutral";
}) {
  const resolvedTone =
    tone ??
    (["Success", "Connected", "Owner", "Admin", "Active"].includes(status)
      ? "success"
      : ["Syncing", "Queued", "Delayed", "Recomended"].includes(status)
      ? "warning"
      : ["Failed", "Error"].includes(status)
      ? "error"
      : "neutral");

  const styles = {
    success: "bg-[var(--success-10)] text-[var(--success-text)]",
    warning: "bg-[var(--warning-10)] text-[var(--warning-text)]",
    error: "bg-[var(--error-10)] text-[var(--error-text)]",
    neutral: "bg-[var(--bg-muted)] text-[var(--text-secondary)]",
  }[resolvedTone];

  const dotColor = {
    success: "bg-[#40c4aa]",
    warning: "bg-[#ffbe4c]",
    error: "bg-[#df1c41]",
    neutral: "bg-[#818898]",
  }[resolvedTone];

  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 rounded-full pl-2 pr-2.5 text-[13px] font-normal leading-5 tracking-[0.14px] whitespace-nowrap ${styles}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      {status}
    </span>
  );
}

/** Small white bordered icon box with Shadow-sm matching card headers */
export function CardIconBox({
  children,
  size = "sm",
}: {
  children: React.ReactNode;
  size?: "sm" | "lg";
}) {
  const dim = size === "lg" ? "h-[54px] w-[54px] rounded-[10px]" : "h-9 w-9 rounded-[10px]";
  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-heading)] shadow-[var(--shadow-icon)] ${dim}`}
    >
      {children}
    </div>
  );
}

/** App badge row for tables & logs */
export function AppLogoStack({ apps }: { apps: string[] }) {
  const mapLogo = (app: string) => {
    const known = [
      "slack",
      "teams",
      "notion",
      "trello",
      "zoom",
      "gmail",
      "dropbox",
      "shopify",
      "google-drive",
      "zendesk",
      "mailchimp",
      "youtube",
      "discord",
      "zapier",
      "office365",
      "figma",
      "google-ads",
    ];
    return known.includes(app) ? `/assets/logos/${app}.svg` : "/assets/logos/zapier.svg";
  };

  return (
    <div className="flex items-center gap-2">
      {apps.map((app, i) => (
        <span
          key={`${app}-${i}`}
          title={app}
          className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-[var(--bg-subtle)] p-0.5 ring-1 ring-[var(--border-subtle)]"
        >
          <img src={mapLogo(app)} alt={app} className="h-4 w-4 object-contain" />
        </span>
      ))}
    </div>
  );
}
