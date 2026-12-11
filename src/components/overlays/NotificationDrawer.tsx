"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  Box,
  CheckCheck,
  ClipboardCheck,
  ClipboardList,
  History,
  RefreshCw,
  X,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { NotificationItem } from "@/types/opero";

export function NotificationDrawer() {
  const {
    notificationsOpen,
    setNotificationsOpen,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setActiveView,
  } = useOpero();

  const [tab, setTab] = useState<"all" | "unread">("all");
  const unreadCount = notifications.filter((n) => n.unread).length;
  const visible = tab === "all" ? notifications : notifications.filter((n) => n.unread);

  const renderIcon = (kind: NotificationItem["kind"]) => {
    switch (kind) {
      case "refresh":
        return <RefreshCw className="h-5 w-5 text-[var(--text-heading)]" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-[var(--error)]" />;
      case "check":
        return <ClipboardCheck className="h-5 w-5 text-[var(--success)]" />;
      case "box":
        return <Box className="h-5 w-5 text-[var(--text-heading)]" />;
      case "history":
        return <History className="h-5 w-5 text-[var(--warning)]" />;
      default:
        return <ClipboardList className="h-5 w-5 text-[var(--text-heading)]" />;
    }
  };

  return (
    <AnimatePresence>
      {notificationsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end p-2.5 sm:p-3">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setNotificationsOpen(false)}
            className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
          />

          <motion.div
            initial={{ x: 64, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 64, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.3, 0, 0.4, 1] }}
            className="relative z-10 flex h-full w-full max-w-[400px] flex-col gap-5 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-[0px_8px_24px_rgba(16,24,40,0.16)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-medium tracking-[-0.4px] text-[var(--text-heading)]">
                Notification
              </h2>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    title="Mark all as read"
                    className="flex items-center gap-1 rounded-lg px-2 py-1 text-[12px] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-heading)] cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Mark read</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Close notifications"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-heading)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Tab Bar */}
            <div className="grid grid-cols-2 gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
              <button
                type="button"
                onClick={() => setTab("all")}
                className={`rounded-[9px] py-2 text-[14px] font-medium transition-all cursor-pointer ${
                  tab === "all"
                    ? "opero-btn-primary"
                    : "text-[var(--text-heading)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                All ({notifications.length + 18})
              </button>
              <button
                type="button"
                onClick={() => setTab("unread")}
                className={`rounded-[9px] py-2 text-[14px] font-medium transition-all cursor-pointer ${
                  tab === "unread"
                    ? "opero-btn-primary"
                    : "text-[var(--text-heading)] hover:bg-[var(--bg-muted)]"
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>

            {/* Cards */}
            <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
              {visible.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center text-center text-[14px] text-[var(--text-secondary)]">
                  <CheckCheck className="mb-2 h-7 w-7 text-[var(--success)]" />
                  <p className="font-medium text-[var(--text-heading)]">All caught up!</p>
                  <p className="text-[12px]">No unread workflow notifications.</p>
                </div>
              ) : (
                visible.map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    layout
                    onClick={() => {
                      markNotificationRead(item.id);
                      if (item.targetView) {
                        setActiveView(item.targetView);
                        setNotificationsOpen(false);
                      }
                    }}
                    className={`relative flex w-full flex-col gap-3 rounded-[10px] border border-[var(--border-default)] p-4 text-left transition-colors hover:border-[var(--text-muted)] cursor-pointer ${
                      item.unread ? "bg-[var(--bg-canvas)]" : "bg-[var(--bg-surface)]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 shrink-0">{renderIcon(item.kind)}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-[15px] font-normal text-[var(--text-heading)]">
                            {item.title}
                          </p>
                          {item.unread && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--text-heading)]" />
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[12px] font-light text-[var(--text-secondary)]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <div className="h-px w-full bg-[var(--border-default)]" />
                    <div className="flex items-center justify-between text-[13px] text-[var(--text-secondary)]">
                      <span>{item.time}</span>
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </motion.button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
