"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { LogOut, X } from "lucide-react";
import { useOpero } from "@/context/OperoContext";

export function LogoutModal() {
  const { logoutModalOpen, setLogoutModalOpen, signOutDemo, addToast } = useOpero();

  return (
    <AnimatePresence>
      {logoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLogoutModalOpen(false)}
            className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 flex w-full max-w-[400px] flex-col items-center rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 text-center shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLogoutModalOpen(false)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--error-10)] text-[var(--error)]">
              <LogOut className="h-6 w-6" />
            </div>

            <h3 className="text-[22px] font-medium tracking-[-0.44px] text-[var(--text-heading)]">
              Log out of Opero?
            </h3>
            <p className="mt-2 text-[14px] leading-[1.55] text-[var(--text-secondary)]">
              You’ll return to the Sign In screen and can sign right back in anytime.
            </p>

            <div className="mt-6 grid w-full grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="opero-btn-secondary rounded-[10px] py-2.5 text-[14px] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutModalOpen(false);
                  signOutDemo();
                  addToast("Signed Out", "Returned to Sign In screen.", "info");
                }}
                className="rounded-[10px] bg-[var(--error)] py-2.5 text-[14px] font-medium text-white shadow-sm hover:brightness-110 transition-all cursor-pointer"
              >
                Logout
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
