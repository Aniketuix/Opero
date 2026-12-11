"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Box,
  CreditCard,
  Home,
  Moon,
  Plus,
  Route,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
  UserCircle,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";

export function CommandPalette() {
  const {
    commandOpen,
    setCommandOpen,
    setActiveView,
    setAiOpen,
    openBuilderWithTemplate,
    darkMode,
    toggleDarkMode,
    workflows,
    integrations,
  } = useOpero();

  const [query, setQuery] = useState("");

  const actions = useMemo(() => {
    const base = [
      { id: "nav-dash", group: "Navigation", label: "Go to Dashboard", icon: <Home className="h-4 w-4" />, run: () => setActiveView("dashboard") },
      { id: "nav-auto", group: "Navigation", label: "Go to Automations", icon: <Route className="h-4 w-4" />, run: () => setActiveView("automations") },
      { id: "nav-build", group: "Quick Action", label: "Create New Workflow in Builder", icon: <Plus className="h-4 w-4" />, run: () => openBuilderWithTemplate("Zap") },
      { id: "nav-ai", group: "Quick Action", label: "Open Flowaxon AI Assistant", icon: <Sparkles className="h-4 w-4" />, run: () => setAiOpen(true) },
      { id: "nav-int", group: "Navigation", label: "Go to Integrations", icon: <Box className="h-4 w-4" />, run: () => setActiveView("integrations") },
      { id: "nav-log", group: "Navigation", label: "Go to Log Activity", icon: <Activity className="h-4 w-4" />, run: () => setActiveView("logs") },
      { id: "nav-team", group: "Navigation", label: "Go to Team Access", icon: <UserCircle className="h-4 w-4" />, run: () => setActiveView("team") },
      { id: "nav-price", group: "Navigation", label: "Manage Plan & Pricing", icon: <CreditCard className="h-4 w-4" />, run: () => setActiveView("pricing") },
      { id: "nav-prof", group: "Navigation", label: "Open Profile", icon: <User className="h-4 w-4" />, run: () => setActiveView("profile") },
      { id: "nav-set", group: "Navigation", label: "Open Settings", icon: <Settings className="h-4 w-4" />, run: () => setActiveView("settings") },
      {
        id: "act-theme",
        group: "Preferences",
        label: darkMode ? "Switch to Light Mode" : "Switch to Dark Mode",
        icon: darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
        run: toggleDarkMode,
      },
      ...workflows.slice(0, 5).map((wf) => ({
        id: `wf-${wf.id}`,
        group: "Workflows",
        label: `Edit workflow: ${wf.name}`,
        icon: <Route className="h-4 w-4" />,
        run: () => openBuilderWithTemplate(wf.templateType, wf.id),
      })),
      ...integrations.slice(0, 4).map((intg) => ({
        id: `int-${intg.id}`,
        group: "Integrations",
        label: `${intg.name} (${intg.status})`,
        icon: <Box className="h-4 w-4" />,
        run: () => setActiveView("integrations"),
      })),
    ];

    if (!query.trim()) return base;
    const q = query.toLowerCase();
    return base.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)
    );
  }, [query, darkMode, workflows, integrations, setActiveView, openBuilderWithTemplate, setAiOpen, toggleDarkMode]);

  return (
    <AnimatePresence>
      {commandOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommandOpen(false)}
            className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[560px] overflow-hidden rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-default)] px-4 py-3.5">
              <Search className="h-5 w-5 text-[var(--text-secondary)]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, workflows, integrations, or actions..."
                className="flex-1 bg-transparent text-[15px] text-[var(--text-heading)] placeholder:text-[var(--text-secondary)] focus:outline-none"
              />
              <kbd className="rounded-md border border-[var(--border-default)] bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                ESC
              </kbd>
            </div>
            <div className="max-h-[340px] overflow-y-auto p-2">
              {actions.length === 0 ? (
                <p className="py-10 text-center text-[14px] text-[var(--text-secondary)]">
                  No matching commands found.
                </p>
              ) : (
                actions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.run();
                      setCommandOpen(false);
                      setQuery("");
                    }}
                    className="flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left text-[14px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-[var(--text-secondary)]">{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">{item.group}</span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
