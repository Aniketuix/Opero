export type NavSection =
  | "dashboard"
  | "automations"
  | "builder"
  | "integrations"
  | "logs"
  | "team"
  | "pricing"
  | "profile"
  | "settings"
  | "auth";

export type AuthMode = "signin" | "signup" | "forgot" | "reset" | "new-password" | "success";

export type WorkflowStatus = "Success" | "Queued" | "Failed";

export interface WorkflowItem {
  id: string;
  name: string;
  icon: "file" | "mail" | "route";
  apps: string[];
  enabled: boolean;
  triggeredAt: string;
  lastModified: string;
  status: WorkflowStatus;
  duration: string;
  runsCount: number;
  templateType: "Zap" | "Table" | "Interface";
}

export interface IntegrationItem {
  id: string;
  name: string;
  description: string;
  logo: string;
  connected: boolean;
  status: "Connected" | "Syncing" | "Error" | "Disconnected";
  category: string;
  apiKeyHint?: string;
}

export interface ActivityLogItem {
  id: string;
  workflowName: string;
  status: "Success" | "Failed";
  timestamp: string;
  apps: string[];
  tasksCount: number;
  avatar: string;
  durationMs: number;
  httpStatus: number;
  endpoint: string;
  payloadPreview: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Editor" | "Viewer";
  status: "Active" | "Invitation pending";
  avatar?: string;
  initials?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  kind: "refresh" | "warning" | "check" | "box" | "history" | "list";
  targetView?: NavSection;
}

export interface CanvasNode {
  id: string;
  label: string;
  kind: "trigger-card" | "add-trigger" | "checkpoint" | "action" | "completed" | "end";
  x: number;
  y: number;
  icon?: string;
  subtitle?: string;
}

export interface QueryPair {
  id: string;
  key: string;
  value: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: "success" | "info" | "error";
}
