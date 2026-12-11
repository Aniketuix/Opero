"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Bell,
  Box,
  ChevronsUpDown,
  Command,
  Home,
  LogOut,
  Moon,
  PanelLeft,
  Route,
  Search,
  Settings,
  User,
  UserCircle,
  X,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { NavSection } from "@/types/opero";
import { OperoToggle } from "./ui/OperoPrimitives";

export function Sidebar() {
  const {
    activeView,
    setActiveView,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
    setCommandOpen,
    setNotificationsOpen,
    notifications,
    darkMode,
    toggleDarkMode,
    profile,
    currentPlan,
    setLogoutModalOpen,
  } = useOpero();

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const homeItems: { id: NavSection; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Dashboard", icon: <Home className="h-5 w-5" /> },
    { id: "automations", label: "Automations", icon: <Route className="h-5 w-5" /> },
    { id: "integrations", label: "Integrations", icon: <Box className="h-5 w-5" /> },
  ];

  const settingsItems: {
    id: NavSection | "notifications";
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: "logs", label: "Log Activity", icon: <Activity className="h-5 w-5" /> },
    { id: "team", label: "Team Access", icon: <UserCircle className="h-5 w-5" /> },
    {
      id: "notifications",
      label: "Notifications",
      icon: <Bell className="h-5 w-5" />,
      badge: unreadCount,
    },
  ];

  const isNavActive = (id: string) => {
    if (id === "automations" && activeView === "builder") return true;
    return activeView === id;
  };

  const handleNavClick = (id: string) => {
    if (id === "notifications") {
      setNotificationsOpen(true);
      setMobileNavOpen(false);
      return;
    }
    setActiveView(id as NavSection);
    setMobileNavOpen(false);
  };

  const sidebarContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col justify-between gap-2">
      {/* Top logo, search, nav */}
      <div className="flex min-h-0 flex-1 flex-col gap-3 xl:gap-5 overflow-y-auto pr-0.5">
        {/* Logo Header */}
        <div className={`flex shrink-0 items-center ${collapsed ? "justify-center" : "justify-between gap-3"}`}>
          <button
            type="button"
            onClick={() => setActiveView("dashboard")}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <div className="relative flex h-10 w-10 xl:h-12 xl:w-12 shrink-0 items-center justify-center rounded-[10px] border border-[#131313] bg-gradient-to-b from-[#424242] to-[#131313] p-2 shadow-[inset_4px_4px_8px_0px_rgba(255,255,255,0.4),0px_10px_20px_rgba(0,0,0,0.12)] transition-transform duration-200 group-hover:scale-[1.03]">
              <img
                src="/assets/brand/opero-logo-white.svg"
                alt="Opero"
                className="h-6 w-6 xl:h-[30px] xl:w-[30px] object-contain"
              />
            </div>
            {!collapsed && (
              <span className="text-[22px] xl:text-[24px] font-medium leading-[1.5] tracking-[-0.48px] text-[var(--text-heading)]">
                Opero
              </span>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden lg:flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-heading)] transition-colors cursor-pointer"
            >
              <PanelLeft className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {collapsed && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="mx-auto flex h-9 w-11 items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-heading)] transition-colors cursor-pointer"
          >
            <PanelLeft className="h-4 w-4 rotate-180" />
          </button>
        )}

        {/* Search Input Trigger (Cmd+K) */}
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className={`flex items-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-muted)] shadow-[0px_1px_1px_rgba(145,145,145,0.1)] transition-all hover:border-[var(--text-muted)] cursor-pointer ${
            collapsed ? "mx-auto h-11 w-11 justify-center p-0" : "w-full justify-between py-2.5 pl-4 pr-3"
          }`}
          title="Search (⌘K)"
        >
          <span className="flex items-center gap-2 text-[14px] text-[var(--text-secondary)]">
            <Search className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span>Search</span>}
          </span>
          {!collapsed && (
            <span className="flex items-center gap-1">
              <span className="flex h-6 w-6 items-center justify-center rounded-[4px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                <Command className="h-3.5 w-3.5" />
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-[4px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[13px] text-[var(--text-secondary)]">
                K
              </span>
            </span>
          )}
        </button>

        {/* Home Group */}
        <div className="flex flex-col gap-2">
          {!collapsed && (
            <p className="px-1 text-[12px] font-light leading-[1.55] text-[var(--text-secondary)]">
              Home
            </p>
          )}
          <nav className="flex flex-col gap-1" aria-label="Home navigation">
            {homeItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`relative flex h-10 xl:h-12 items-center rounded-[10px] transition-colors cursor-pointer ${
                    collapsed ? "mx-auto w-11 justify-center px-0" : "w-full gap-2.5 px-3.5 xl:px-4"
                  } ${
                    active
                      ? "text-[var(--primary-text-on)] font-medium"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]/70 hover:text-[var(--text-heading)] font-normal"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="opero-btn-primary absolute inset-0 rounded-[10px]"
                    />
                  )}
                  <span className="relative z-10 shrink-0">{item.icon}</span>
                  {!collapsed && (
                    <span className="relative z-10 text-[15px] xl:text-[16px] leading-[1.5] whitespace-nowrap">
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Settings Group */}
        <div className="flex flex-col gap-2">
          {!collapsed && (
            <p className="px-1 text-[12px] font-light leading-[1.55] text-[var(--text-secondary)]">
              Settings
            </p>
          )}
          <nav className="flex flex-col gap-1" aria-label="Settings navigation">
            {settingsItems.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`relative flex h-10 xl:h-12 items-center rounded-[10px] transition-colors cursor-pointer ${
                    collapsed ? "mx-auto w-11 justify-center px-0" : "w-full justify-between px-3.5 xl:px-4"
                  } ${
                    active
                      ? "text-[var(--primary-text-on)] font-medium"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]/70 hover:text-[var(--text-heading)] font-normal"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="opero-btn-primary absolute inset-0 rounded-[10px]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <span className="shrink-0">{item.icon}</span>
                    {!collapsed && (
                      <span className="text-[15px] xl:text-[16px] leading-[1.5] whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                  </span>
                  {!collapsed && item.badge && item.badge > 0 ? (
                    <span
                      className={`relative z-10 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-medium ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[var(--bg-muted)] text-[var(--text-heading)] border border-[var(--border-default)]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                  {collapsed && item.badge && item.badge > 0 ? (
                    <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#df1c41]" />
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Upgrade Pro Card + Profile Switcher */}
      <div className="relative flex shrink-0 flex-col gap-3 xl:gap-4 pt-2" ref={menuRef}>
        {/* Upgrade Pro Plan Card (hidden when collapsed) */}
        {!collapsed && (
          <div className="relative overflow-hidden rounded-[16px] bg-[var(--bg-muted)] p-1.5 xl:p-2 shadow-[var(--shadow-depth-inner)]">
            <motion.img
              src="/assets/brand/bokeh-1.png"
              alt=""
              animate={{ rotate: [90, 108, 90], scale: [1, 1.07, 1] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -bottom-10 -right-8 h-[140px] w-[140px] object-cover opacity-85"
            />
            <motion.img
              src="/assets/brand/bokeh-2.png"
              alt=""
              animate={{ x: [0, 8, 0], y: [0, 6, 0] }}
              transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -left-8 -top-12 h-[144px] w-[144px] object-cover opacity-85"
            />
            <div className="relative z-10 flex flex-col gap-2.5 xl:gap-3 rounded-[12px] bg-[var(--bg-surface)]/92 p-3 xl:p-4 backdrop-blur-2xl shadow-[var(--shadow-depth-outer)] dark:bg-[#14151d]/90">
              <div className="flex h-8 w-8 xl:h-9 xl:w-9 items-center justify-center rounded-[10px] border border-[#131313] bg-gradient-to-b from-[#424242] to-[#131313] shadow-[inset_2px_2px_4px_0px_rgba(255,255,255,0.4)]">
                <img
                  src="/assets/brand/codepen-cube.svg"
                  alt=""
                  className="h-4 w-4 xl:h-5 xl:w-5 object-contain"
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-[16px] xl:text-[19px] font-medium leading-[1.35] tracking-[-0.4px] text-[var(--text-heading)]">
                  {currentPlan === "Enterprise" ? "Enterprise Plan" : "Upgrade Pro Plan"}
                </p>
                <p className="text-[12px] xl:text-[13px] leading-[1.45] text-[var(--text-secondary)]">
                  Unlock all features on Flowaxon
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveView("pricing")}
                className="opero-btn-secondary w-full rounded-[10px] px-3 py-2 text-center text-[13px] xl:text-[14px] font-medium cursor-pointer"
              >
                Manage Plan
              </button>
            </div>
          </div>
        )}

        {/* Profile Dropdown Popover */}
        <AnimatePresence>
          {profileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute bottom-[68px] z-50 flex flex-col gap-1 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1.5 shadow-[0px_12px_32px_rgba(16,24,40,0.16)] ${
                collapsed ? "left-0 w-[230px]" : "left-0 right-0"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveView("profile");
                  setProfileMenuOpen(false);
                  setMobileNavOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[14px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
              >
                <User className="h-[18px] w-[18px] text-[var(--text-secondary)]" />
                <span>Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveView("settings");
                  setProfileMenuOpen(false);
                  setMobileNavOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[14px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
              >
                <Settings className="h-[18px] w-[18px] text-[var(--text-secondary)]" />
                <span>Settings</span>
              </button>
              <div className="flex w-full items-center justify-between rounded-[8px] px-3 py-2 text-[14px] text-[var(--text-heading)]">
                <span className="flex items-center gap-3">
                  <Moon className="h-[18px] w-[18px] text-[var(--text-secondary)]" />
                  <span>Dark Mode</span>
                </span>
                <OperoToggle
                  size="sm"
                  checked={darkMode}
                  onChange={toggleDarkMode}
                  ariaLabel="Toggle dark mode"
                />
              </div>
              <div className="my-1 h-px w-full bg-[var(--border-default)]" />
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  setLogoutModalOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-left text-[14px] text-[var(--error)] hover:bg-[var(--error-10)] transition-colors cursor-pointer"
              >
                <LogOut className="h-[18px] w-[18px]" />
                <span>Logout</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* User Footer Button */}
        <button
          type="button"
          onClick={() => setProfileMenuOpen((v) => !v)}
          className={`flex items-center rounded-[12px] p-1 transition-colors hover:bg-[var(--bg-muted)]/70 cursor-pointer ${
            collapsed ? "mx-auto justify-center" : "w-full gap-3"
          }`}
        >
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[10px] bg-[var(--bg-surface)] ring-1 ring-[var(--border-default)]">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#ffbe4c]/20 text-[15px] font-semibold text-[#a77b2e]">
                {profile.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)}
              </div>
            )}
          </div>
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1 text-left leading-[1.45]">
                <p className="truncate text-[14px] font-medium text-[var(--text-heading)]">
                  {profile.name}
                </p>
                <p className="truncate text-[12px] font-light text-[var(--text-secondary)]">
                  {profile.email}
                </p>
              </div>
              <ChevronsUpDown className="h-5 w-5 shrink-0 text-[var(--text-secondary)]" />
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop & Laptop Sidebar */}
      <motion.aside
        animate={{ width: sidebarCollapsed ? 76 : 254 }}
        transition={{ type: "spring", stiffness: 360, damping: 34 }}
        className="hidden lg:block shrink-0 h-full overflow-visible"
      >
        {sidebarContent(sidebarCollapsed)}
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="relative z-10 h-full w-[290px] bg-[var(--bg-canvas)] p-5 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="absolute right-4 top-5 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebarContent(false)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
