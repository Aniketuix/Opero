"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useOpero } from "@/context/OperoContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useOpero();

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex max-w-[340px] flex-col gap-2.5">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-start gap-3 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5 shadow-[0px_10px_28px_rgba(16,24,40,0.14)]"
          >
            <span className="mt-0.5 shrink-0">
              {toast.tone === "error" ? (
                <AlertCircle className="h-4 w-4 text-[var(--error)]" />
              ) : toast.tone === "info" ? (
                <Info className="h-4 w-4 text-[#38C6D9]" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-[var(--text-heading)]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss toast"
              className="text-[var(--text-muted)] hover:text-[var(--text-heading)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
