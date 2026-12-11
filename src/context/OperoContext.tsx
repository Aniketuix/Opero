"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  INITIAL_INTEGRATIONS,
  INITIAL_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TEAM,
  INITIAL_WORKFLOWS,
} from "@/data/seed";
import {
  ActivityLogItem,
  AuthMode,
  IntegrationItem,
  NavSection,
  NotificationItem,
  TeamMember,
  ToastMessage,
  WorkflowItem,
} from "@/types/opero";

interface ProfileState {
  name: string;
  email: string;
  avatar: string | null;
  language: string;
  region: string;
}

const VIEW_TO_PATH: Record<NavSection, string> = {
  auth: "/signin",
  dashboard: "/dashboard",
  automations: "/automations",
  builder: "/automations/builder",
  integrations: "/integrations",
  logs: "/logs",
  team: "/team",
  pricing: "/pricing",
  profile: "/profile",
  settings: "/settings",
};

function pathToView(pathname: string): { view: NavSection; authMode?: AuthMode } {
  if (pathname === "/" || pathname.startsWith("/signin")) {
    return { view: "auth", authMode: "signin" };
  }
  if (pathname.startsWith("/signup")) {
    return { view: "auth", authMode: "signup" };
  }
  if (pathname.startsWith("/forgot-password")) {
    return { view: "auth", authMode: "forgot" };
  }
  if (pathname.startsWith("/automations/builder")) return { view: "builder" };
  if (pathname.startsWith("/automations")) return { view: "automations" };
  if (pathname.startsWith("/integrations")) return { view: "integrations" };
  if (pathname.startsWith("/logs")) return { view: "logs" };
  if (pathname.startsWith("/team")) return { view: "team" };
  if (pathname.startsWith("/pricing")) return { view: "pricing" };
  if (pathname.startsWith("/profile")) return { view: "profile" };
  if (pathname.startsWith("/settings")) return { view: "settings" };
  return { view: "dashboard" };
}

interface OperoContextValue {
  activeView: NavSection;
  setActiveView: (view: NavSection) => void;
  authMode: AuthMode;
  setAuthMode: (mode: AuthMode) => void;
  isAuthenticated: boolean;
  signInDemo: () => void;
  signOutDemo: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (v: boolean) => void;
  aiOpen: boolean;
  setAiOpen: (v: boolean) => void;
  notificationsOpen: boolean;
  setNotificationsOpen: (v: boolean) => void;
  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;
  logoutModalOpen: boolean;
  setLogoutModalOpen: (v: boolean) => void;
  workflows: WorkflowItem[];
  toggleWorkflow: (id: string) => void;
  deleteWorkflow: (id: string) => void;
  duplicateWorkflow: (id: string) => void;
  publishWorkflow: (
    name: string,
    apps: string[],
    templateType?: "Zap" | "Table" | "Interface"
  ) => WorkflowItem;
  runWorkflowNow: (id: string) => void;
  selectedWorkflowId: string;
  setSelectedWorkflowId: (id: string) => void;
  openBuilderWithTemplate: (template: "Zap" | "Table" | "Interface", workflowId?: string) => void;
  builderTemplate: "Zap" | "Table" | "Interface";
  triggeredCount: number;
  integrations: IntegrationItem[];
  toggleIntegration: (id: string) => void;
  addIntegration: (name: string, apiKey: string, description: string) => void;
  reconnectIntegration: (id: string) => void;
  logs: ActivityLogItem[];
  appendLog: (log: Omit<ActivityLogItem, "id">) => void;
  team: TeamMember[];
  inviteMember: (name: string, email: string, role: TeamMember["role"], avatar?: string) => void;
  updateMemberRole: (id: string, role: TeamMember["role"]) => void;
  removeMember: (id: string) => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  pushNotification: (item: Omit<NotificationItem, "id">) => void;
  profile: ProfileState;
  updateProfile: (next: Partial<ProfileState>) => void;
  currentPlan: "Starter" | "Pro" | "Enterprise";
  setCurrentPlan: (plan: "Starter" | "Pro" | "Enterprise") => void;
  toasts: ToastMessage[];
  addToast: (title: string, description?: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;
}

const OperoContext = createContext<OperoContextValue | null>(null);

export function OperoProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();

  const resolved = pathToView(pathname);
  const [authMode, setAuthModeState] = useState<AuthMode>(resolved.authMode || "signin");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const [workflows, setWorkflows] = useState<WorkflowItem[]>(INITIAL_WORKFLOWS);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string>("wf-2");
  const [builderTemplate, setBuilderTemplate] = useState<"Zap" | "Table" | "Interface">("Zap");
  const [triggeredCount, setTriggeredCount] = useState(1205);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>(INITIAL_INTEGRATIONS);
  const [logs, setLogs] = useState<ActivityLogItem[]>(INITIAL_LOGS);
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [currentPlan, setCurrentPlan] = useState<"Starter" | "Pro" | "Enterprise">("Pro");
  const [profile, setProfile] = useState<ProfileState>({
    name: "Jordan Lee",
    email: "fajar@gmail.com",
    avatar: "/assets/avatars/jordan.png",
    language: "English",
    region: "Asia / Bandung",
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const activeView = resolved.view;

  // Sync authMode when route changes between /signin, /signup, /forgot-password
  useEffect(() => {
    if (pathname.startsWith("/signup")) {
      setAuthModeState("signup");
    } else if (pathname.startsWith("/forgot-password")) {
      setAuthModeState((prev) =>
        prev === "reset" || prev === "new-password" || prev === "success" ? prev : "forgot"
      );
    } else if (pathname.startsWith("/signin") || pathname === "/") {
      setAuthModeState("signin");
    }
  }, [pathname]);

  // Restore persisted theme & auth state
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("opero_dark_mode");
      if (savedTheme === "true") setDarkMode(true);
      const savedAuth = sessionStorage.getItem("opero_authed");
      if (savedAuth === "true") setIsAuthenticated(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("opero_dark_mode", String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setCommandOpen(false);
        setAiOpen(false);
        setNotificationsOpen(false);
        setLogoutModalOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const addToast = useCallback(
    (title: string, description?: string, tone: ToastMessage["tone"] = "success") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setActiveView = useCallback(
    (view: NavSection) => {
      if (view !== "auth") {
        setIsAuthenticated(true);
        try {
          sessionStorage.setItem("opero_authed", "true");
        } catch {
          // ignore
        }
      }
      const target = VIEW_TO_PATH[view];
      if (pathname !== target) {
        router.push(target);
      }
    },
    [pathname, router]
  );

  const setAuthMode = useCallback(
    (mode: AuthMode) => {
      setAuthModeState(mode);
      if (mode === "signin" && pathname !== "/signin" && pathname !== "/") {
        router.push("/signin");
      } else if (mode === "signup" && pathname !== "/signup") {
        router.push("/signup");
      } else if (
        (mode === "forgot" || mode === "reset" || mode === "new-password" || mode === "success") &&
        pathname !== "/forgot-password"
      ) {
        router.push("/forgot-password");
      }
    },
    [pathname, router]
  );

  const signInDemo = useCallback(() => {
    setIsAuthenticated(true);
    try {
      sessionStorage.setItem("opero_authed", "true");
    } catch {
      // ignore
    }
    router.push("/dashboard");
  }, [router]);

  const signOutDemo = useCallback(() => {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem("opero_authed");
    } catch {
      // ignore
    }
    setAuthModeState("signin");
    router.push("/signin");
  }, [router]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const appendLog = useCallback((log: Omit<ActivityLogItem, "id">) => {
    setLogs((prev) => [{ ...log, id: `log-${Date.now()}` }, ...prev]);
  }, []);

  const pushNotification = useCallback((item: Omit<NotificationItem, "id">) => {
    setNotifications((prev) => [{ ...item, id: `n-${Date.now()}` }, ...prev]);
  }, []);

  const toggleWorkflow = useCallback(
    (id: string) => {
      setWorkflows((prev) =>
        prev.map((w) => {
          if (w.id !== id) return w;
          const nextEnabled = !w.enabled;
          addToast(
            nextEnabled ? "Workflow Activated" : "Workflow Paused",
            `${w.name} is now ${nextEnabled ? "live" : "paused"}.`,
            "info"
          );
          return { ...w, enabled: nextEnabled, lastModified: "Just now" };
        })
      );
    },
    [addToast]
  );

  const deleteWorkflow = useCallback(
    (id: string) => {
      setWorkflows((prev) => {
        const target = prev.find((w) => w.id === id);
        if (target) {
          addToast("Workflow Deleted", `${target.name} removed from workspace.`, "info");
        }
        return prev.filter((w) => w.id !== id);
      });
    },
    [addToast]
  );

  const duplicateWorkflow = useCallback(
    (id: string) => {
      setWorkflows((prev) => {
        const target = prev.find((w) => w.id === id);
        if (!target) return prev;
        const copy: WorkflowItem = {
          ...target,
          id: `wf-${Date.now()}`,
          name: `${target.name} (Copy)`,
          lastModified: "Just now",
          runsCount: 0,
        };
        addToast("Workflow Duplicated", `Created copy of ${target.name}.`);
        return [copy, ...prev];
      });
    },
    [addToast]
  );

  const runWorkflowNow = useCallback(
    (id: string) => {
      const wf = workflows.find((w) => w.id === id);
      if (!wf) return;
      setTriggeredCount((c) => c + 1);
      setWorkflows((prev) =>
        prev.map((w) =>
          w.id === id
            ? { ...w, status: "Success", lastModified: "Just now", runsCount: w.runsCount + 1 }
            : w
        )
      );
      appendLog({
        workflowName: wf.name,
        status: "Success",
        timestamp: "Just now",
        apps: wf.apps,
        tasksCount: 1,
        avatar: profile.avatar || "/assets/avatars/jordan.png",
        durationMs: 136,
        httpStatus: 200,
        endpoint: "https://api.opero.io/v1/workflows/trigger",
        payloadPreview: `{"workflow":"${wf.name}","status":"executed","latencyMs":136}`,
      });
      pushNotification({
        title: "Task Completed",
        description: `'${wf.name}' ran manually with 0 errors.`,
        time: "Just now",
        unread: true,
        kind: "check",
        targetView: "logs",
      });
      addToast("Workflow Executed", `${wf.name} completed in 136ms.`);
    },
    [workflows, appendLog, pushNotification, addToast, profile.avatar]
  );

  const publishWorkflow = useCallback(
    (name: string, apps: string[], templateType: "Zap" | "Table" | "Interface" = "Zap") => {
      const created: WorkflowItem = {
        id: `wf-${Date.now()}`,
        name,
        icon: "route",
        apps,
        enabled: true,
        triggeredAt: "Today",
        lastModified: "Just now",
        status: "Success",
        duration: "Just now",
        runsCount: 1,
        templateType,
      };
      setWorkflows((prev) => [created, ...prev]);
      setTriggeredCount((c) => c + 1);
      appendLog({
        workflowName: name,
        status: "Success",
        timestamp: "Just now",
        apps,
        tasksCount: 7,
        avatar: profile.avatar || "/assets/avatars/jordan.png",
        durationMs: 142,
        httpStatus: 200,
        endpoint: "https://analytics.google.com/analytics/",
        payloadPreview: `{"workflow":"${name}","published":true,"nodes":7}`,
      });
      pushNotification({
        title: "Workflow Published",
        description: `'${name}' is now live and listening for triggers.`,
        time: "Just now",
        unread: true,
        kind: "refresh",
        targetView: "automations",
      });
      return created;
    },
    [appendLog, pushNotification, profile.avatar]
  );

  const openBuilderWithTemplate = useCallback(
    (template: "Zap" | "Table" | "Interface", workflowId?: string) => {
      setBuilderTemplate(template);
      if (workflowId) setSelectedWorkflowId(workflowId);
      setActiveView("builder");
    },
    [setActiveView]
  );

  const toggleIntegration = useCallback(
    (id: string) => {
      setIntegrations((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const next = !item.connected;
          addToast(
            next ? `${item.name} Connected` : `${item.name} Disconnected`,
            next ? "Real-time webhook sync enabled." : "Integration paused for all workflows.",
            next ? "success" : "info"
          );
          return {
            ...item,
            connected: next,
            status: next ? "Connected" : "Disconnected",
          };
        })
      );
    },
    [addToast]
  );

  const reconnectIntegration = useCallback(
    (id: string) => {
      setIntegrations((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, connected: true, status: "Connected" } : item
        )
      );
      addToast("Connection Restored", "OAuth credentials refreshed successfully.");
    },
    [addToast]
  );

  const addIntegration = useCallback(
    (name: string, apiKey: string, description: string) => {
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `int-${Date.now()}`;
      const newItem: IntegrationItem = {
        id,
        name,
        description: description || `Custom webhook and API integration for ${name}.`,
        logo: "/assets/logos/zapier.svg",
        connected: true,
        status: "Connected",
        category: "Custom",
        apiKeyHint: apiKey ? `${apiKey.slice(0, 4)}••••` : "key-••••-live",
      };
      setIntegrations((prev) => [newItem, ...prev]);
      pushNotification({
        title: "New Integration Connected",
        description: `${name} is now connected and ready for automations.`,
        time: "Just now",
        unread: true,
        kind: "box",
        targetView: "integrations",
      });
    },
    [pushNotification]
  );

  const inviteMember = useCallback(
    (name: string, email: string, role: TeamMember["role"], avatar?: string) => {
      const initials = name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      setTeam((prev) => [
        ...prev,
        {
          id: `tm-${Date.now()}`,
          name,
          email,
          role,
          status: "Invitation pending",
          avatar,
          initials: avatar ? undefined : initials || "OP",
        },
      ]);
      addToast("Invitation Sent", `Invited ${name} (${email}) as ${role}.`);
    },
    [addToast]
  );

  const updateMemberRole = useCallback(
    (id: string, role: TeamMember["role"]) => {
      setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));
      addToast("Role Updated", `Permissions changed to ${role}.`, "info");
    },
    [addToast]
  );

  const removeMember = useCallback(
    (id: string) => {
      setTeam((prev) => prev.filter((m) => m.id !== id));
      addToast("Member Removed", "Access revoked from workspace.", "info");
    },
    [addToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    addToast("All Caught Up", "All notifications marked as read.", "info");
  }, [addToast]);

  const updateProfile = useCallback(
    (next: Partial<ProfileState>) => {
      setProfile((prev) => ({ ...prev, ...next }));
      addToast("Profile Updated", "Your account details have been saved.");
    },
    [addToast]
  );

  return (
    <OperoContext.Provider
      value={{
        activeView,
        setActiveView,
        authMode,
        setAuthMode,
        isAuthenticated,
        signInDemo,
        signOutDemo,
        darkMode,
        toggleDarkMode,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileNavOpen,
        setMobileNavOpen,
        aiOpen,
        setAiOpen,
        notificationsOpen,
        setNotificationsOpen,
        commandOpen,
        setCommandOpen,
        logoutModalOpen,
        setLogoutModalOpen,
        workflows,
        toggleWorkflow,
        deleteWorkflow,
        duplicateWorkflow,
        publishWorkflow,
        runWorkflowNow,
        selectedWorkflowId,
        setSelectedWorkflowId,
        openBuilderWithTemplate,
        builderTemplate,
        triggeredCount,
        integrations,
        toggleIntegration,
        addIntegration,
        reconnectIntegration,
        logs,
        appendLog,
        team,
        inviteMember,
        updateMemberRole,
        removeMember,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        pushNotification,
        profile,
        updateProfile,
        currentPlan,
        setCurrentPlan,
        toasts,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </OperoContext.Provider>
  );
}

export function useOpero() {
  const ctx = useContext(OperoContext);
  if (!ctx) throw new Error("useOpero must be used inside OperoProvider");
  return ctx;
}
