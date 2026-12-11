"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, Menu, Moon, Sun } from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { Sidebar } from "./Sidebar";
import { DashboardView } from "./views/DashboardView";
import { AutomationsView } from "./views/AutomationsView";
import { WorkflowBuilderView } from "./views/WorkflowBuilderView";
import { IntegrationsView } from "./views/IntegrationsView";
import { LogActivityView } from "./views/LogActivityView";
import { TeamAccessView } from "./views/TeamAccessView";
import { PricingView } from "./views/PricingView";
import { ProfileView, SettingsView } from "./views/ProfileSettingsView";
import { AuthView } from "./views/AuthView";
import { AiChatDrawer } from "./overlays/AiChatDrawer";
import { NotificationDrawer } from "./overlays/NotificationDrawer";
import { CommandPalette } from "./overlays/CommandPalette";
import { LogoutModal } from "./overlays/LogoutModal";
import { ToastContainer } from "./overlays/ToastContainer";

export function OperoApp() {
  const {
    activeView,
    setMobileNavOpen,
    setNotificationsOpen,
    notifications,
    darkMode,
    toggleDarkMode,
  } = useOpero();

  const unreadCount = notifications.filter((n) => n.unread).length;

  if (activeView === "auth") {
    return (
      <>
        <AuthView />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--bg-canvas)] lg:h-screen lg:flex-row lg:gap-4 xl:gap-5 lg:overflow-hidden lg:p-4 xl:p-5">
      {/* Mobile Header */}
      <header className="flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-heading)] cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-gradient-to-b from-[#424242] to-[#131313] p-1.5">
              <img src="/assets/brand/opero-logo-white.svg" alt="Opero" className="h-5 w-5" />
            </div>
            <span className="text-[18px] font-medium text-[var(--text-heading)]">Opero</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-heading)] cursor-pointer"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setNotificationsOpen(true)}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-[9px] border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-heading)] cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#df1c41]" />
            )}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Card */}
      <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:rounded-[16px] lg:border lg:border-[var(--border-subtle)] lg:bg-[var(--bg-surface)] lg:p-4 xl:p-5 lg:shadow-[var(--shadow-body)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="h-full"
          >
            {activeView === "dashboard" && <DashboardView />}
            {activeView === "automations" && <AutomationsView />}
            {activeView === "builder" && <WorkflowBuilderView />}
            {activeView === "integrations" && <IntegrationsView />}
            {activeView === "logs" && <LogActivityView />}
            {activeView === "team" && <TeamAccessView />}
            {activeView === "pricing" && <PricingView />}
            {activeView === "profile" && <ProfileView />}
            {activeView === "settings" && <SettingsView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global Overlays */}
      <AiChatDrawer />
      <NotificationDrawer />
      <CommandPalette />
      <LogoutModal />
      <ToastContainer />
    </div>
  );
}
