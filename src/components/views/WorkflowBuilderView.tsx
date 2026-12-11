"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Box,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  FileText,
  GitBranch,
  Globe,
  History,
  Layers,
  Mail,
  MessageCircle,
  Minus,
  MoreVertical,
  MousePointer,
  PenLine,
  Plus,
  PlusSquare,
  Redo2,
  RefreshCw,
  Route,
  Search,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Type,
  Undo2,
  UserPlus,
  Webhook,
  X,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { OperoToggle, StatusBadge, TryAiButton } from "../ui/OperoPrimitives";

interface AddedNode {
  id: string;
  kind: "action" | "trigger";
  title: string;
  subtitle: string;
}

export function WorkflowBuilderView() {
  const {
    setActiveView,
    setAiOpen,
    publishWorkflow,
    addToast,
    builderTemplate,
    workflows,
    selectedWorkflowId,
    appendLog,
    profile,
  } = useOpero();

  const currentWorkflow = workflows.find((w) => w.id === selectedWorkflowId);

  const [testingMode, setTestingMode] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<"setup" | "integration" | "testing">("setup");
  const [selectedNodeId, setSelectedNodeId] = useState("todo");
  const [activeTool, setActiveTool] = useState<"select" | "node" | "text" | "draw" | "layers" | "comment">("select");

  // Modals & Menus
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [triggerModalOpen, setTriggerModalOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [commentVisible, setCommentVisible] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [triggerPromptTitle, setTriggerPromptTitle] = useState(
    "How are task being added to this project?"
  );
  const [renamingTrigger, setRenamingTrigger] = useState(false);
  const [errorHandleEnabled, setErrorHandleEnabled] = useState(false);

  // Setup Form State
  const [workflowTitle, setWorkflowTitle] = useState(
    currentWorkflow?.name ||
      (builderTemplate === "Table"
        ? "Database Sync Pipeline"
        : builderTemplate === "Interface"
        ? "Customer Onboarding Flow"
        : "Connect to database")
  );
  const [httpMethod, setHttpMethod] = useState("POST");
  const [endpointUrl, setEndpointUrl] = useState("https://test.com/");
  const [queries, setQueries] = useState([
    { id: "q1", value: "" },
    { id: "q2", value: "" },
  ]);
  const [description, setDescription] = useState("");
  const [authErrorDismissed, setAuthErrorDismissed] = useState(false);

  // Testing State
  const [testSearch, setTestSearch] = useState("");
  const [testState, setTestState] = useState<"skipped" | "running" | "passed">("skipped");

  // History Stack for Added Canvas Nodes
  const [addedNodes, setAddedNodes] = useState<AddedNode[]>([]);
  const [redoStack, setRedoStack] = useState<AddedNode[]>([]);

  const handleAddNode = (kind: "action" | "trigger", title: string, subtitle: string) => {
    const node: AddedNode = {
      id: `node-${Date.now()}`,
      kind,
      title,
      subtitle,
    };
    setAddedNodes((prev) => [...prev, node]);
    setRedoStack([]);
    setSelectedNodeId(node.id);
    addToast(
      kind === "action" ? "Action Added" : "Trigger Added",
      `${title} wired into workflow graph.`
    );
  };

  const handleUndo = () => {
    if (addedNodes.length === 0) return;
    const last = addedNodes[addedNodes.length - 1];
    setAddedNodes((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, last]);
    addToast("Undid Change", `Removed ${last.title}.`, "info");
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setAddedNodes((prev) => [...prev, next]);
    addToast("Redid Change", `Restored ${next.title}.`, "info");
  };

  const runLiveTest = () => {
    setTestState("running");
    setTimeout(() => {
      setTestState("passed");
      setAuthErrorDismissed(true);
      appendLog({
        workflowName: workflowTitle,
        status: "Success",
        timestamp: "Just now",
        apps: ["slack", "trello", "notion"],
        tasksCount: 7 + addedNodes.length,
        avatar: profile.avatar || "/assets/avatars/jordan.png",
        durationMs: 142,
        httpStatus: 200,
        endpoint: endpointUrl || "https://analytics.google.com/analytics/",
        payloadPreview: `{"method":"${httpMethod}","status":200,"testedBy":"${profile.name}"}`,
      });
      addToast("Test Passed (200 OK)", "HTTP request verified in 142ms.");
    }, 650);
  };

  const handlePublish = () => {
    publishWorkflow(workflowTitle, ["slack", "trello", "notion"], builderTemplate);
    setPublishModalOpen(true);
  };

  const showAuthError =
    !authErrorDismissed && (!endpointUrl.trim() || endpointUrl.includes("test.com"));

  const drawerIntegrations = [
    { name: "Slack", logo: "/assets/logos/slack.svg", status: "Connected" },
    { name: "Trello", logo: "/assets/logos/trello.svg", status: "Connected" },
    { name: "Wordpress", logo: "/assets/logos/office365.svg", status: "Connected" },
    { name: "Gmail", logo: "/assets/logos/gmail.svg", status: "Syncing" },
    { name: "Shopify", logo: "/assets/logos/shopify.svg", status: "Syncing" },
  ];

  const payloadRows = useMemo(() => {
    const items = [
      { key: "method", val: httpMethod === "POST" ? "GET" : httpMethod },
      { key: "url", val: "https://analytics.google.com/analytics/" },
      { key: "Query string", val: queries[0]?.value || "empty (required)" },
      { key: "Additional request headers", val: "empty (optional)" },
      { key: "Body", val: description || "empty (optional)" },
    ];
    if (!testSearch.trim()) return items;
    const q = testSearch.toLowerCase();
    return items.filter(
      (i) => i.key.toLowerCase().includes(q) || i.val.toLowerCase().includes(q)
    );
  }, [httpMethod, queries, description, testSearch]);

  const completedCount = 7 + addedNodes.length;

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Topbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveView("automations")}
            aria-label="Back to Automations"
            className="opero-btn-secondary flex h-9 w-9 items-center justify-center rounded-[10px] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-[22px] sm:text-[24px] font-medium tracking-[-0.6px] text-[var(--text-heading)]">
            Automations
          </h1>
          <div className="ml-2 flex items-center gap-2.5">
            <span className="text-[14px] text-[var(--text-secondary)]">Testing mode</span>
            <OperoToggle
              size="sm"
              checked={testingMode}
              onChange={() => setTestingMode((v) => !v)}
              ariaLabel="Toggle testing mode"
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              addToast("Share Link Copied", "Read-only canvas link copied to clipboard.", "info")
            }
            aria-label="Share workflow"
            className="opero-btn-secondary flex h-[42px] w-[42px] items-center justify-center rounded-[10px] cursor-pointer"
          >
            <Share2 className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label="Toggle configuration drawer"
            className={`flex h-[42px] w-[42px] items-center justify-center rounded-[10px] border transition-colors cursor-pointer ${
              drawerOpen
                ? "border-[var(--text-heading)] bg-[var(--bg-muted)] text-[var(--text-heading)]"
                : "opero-btn-secondary"
            }`}
          >
            <Settings className="h-[18px] w-[18px]" />
          </button>
          <TryAiButton onClick={() => setAiOpen(true)} />
        </div>
      </div>

      {/* Main Split: Dot Grid Canvas + Right Drawer */}
      <div className="flex min-h-[580px] xl:min-h-[680px] flex-1 flex-col gap-4 xl:gap-5 lg:flex-row">
        {/* Interactive Canvas */}
        <div className="opero-dot-grid relative flex min-h-[540px] flex-1 flex-col justify-between overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 xl:p-4">
          {/* Canvas Top Bar: Undo/Redo & Zoom */}
          <div className="relative z-20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleUndo}
                disabled={addedNodes.length === 0}
                aria-label="Undo"
                className="opero-btn-secondary flex h-9 w-9 items-center justify-center rounded-[10px] disabled:opacity-40 cursor-pointer"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                aria-label="Redo"
                className="opero-btn-secondary flex h-9 w-9 items-center justify-center rounded-[10px] disabled:opacity-40 cursor-pointer"
              >
                <Redo2 className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(75, z - 10))}
                aria-label="Zoom out"
                className="flex h-7 w-7 items-center justify-center rounded-[7px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[46px] text-center text-[13px] font-medium text-[var(--text-heading)]">
                {zoom}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(125, z + 10))}
                aria-label="Zoom in"
                className="flex h-7 w-7 items-center justify-center rounded-[7px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Node Tree Area */}
          <div className="relative flex flex-1 items-center justify-center overflow-auto py-4">
            <motion.div
              animate={{ scale: zoom / 100 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="relative h-[530px] w-[620px] shrink-0 origin-center"
            >
              {/* SVG Connectors (Exact Orthogonal Rounded Paths + Live Signal Flow in Testing Mode) */}
              <svg
                viewBox="0 0 620 530"
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
              >
                {/* Trigger Card -> Cube */}
                <path
                  d="M 105 268 L 105 325"
                  stroke="var(--text-secondary)"
                  strokeWidth="1.4"
                />
                {/* Trigger Card -> Add Trigger */}
                <path
                  d="M 205 162 L 292 162 Q 305 162 305 175 L 305 224"
                  stroke="var(--text-secondary)"
                  strokeWidth="1.4"
                />
                {/* Add Trigger -> Right Doing */}
                <path
                  d="M 332 248 L 430 248 Q 442 248 442 236 L 442 192 Q 442 180 454 180 L 538 180"
                  stroke="var(--text-secondary)"
                  strokeWidth="1.4"
                />
                {/* Add Trigger -> To do */}
                <path
                  d="M 305 272 L 305 322"
                  stroke="var(--text-secondary)"
                  strokeWidth="1.4"
                />
                {/* To do -> Doing / Assignee / Custom Field */}
                <path
                  d="M 305 372 L 305 406"
                  stroke="var(--text-secondary)"
                  strokeWidth="1.4"
                />
                <path
                  d="M 305 388 L 228 388 Q 218 388 218 398 L 218 408"
                  stroke="var(--text-secondary)"
                  strokeWidth="1.4"
                />
                <path
                  d="M 305 388 L 382 388 Q 392 388 392 398 L 392 408"
                  stroke="var(--text-secondary)"
                  strokeWidth="1.4"
                />
                {/* Assignee -> 7 Completed tasks */}
                <path
                  d="M 305 448 L 305 478"
                  stroke="var(--text-secondary)"
                  strokeWidth="1.4"
                />
                {/* Completed tasks -> Finish & Feedback */}
                <path d="M 225 496 L 172 496" stroke="#40c4aa" strokeWidth="1.6" />
                <path
                  d="M 385 496 L 438 496"
                  stroke="var(--text-secondary)"
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                />

                {/* Animated Live Data Pulses when Testing Mode is Active */}
                {testingMode && (
                  <>
                    <motion.path
                      d="M 205 162 L 292 162 Q 305 162 305 175 L 305 224 L 305 322 L 305 478"
                      stroke="#38C6D9"
                      strokeWidth="2.5"
                      strokeDasharray="10 40"
                      animate={{ strokeDashoffset: [0, -100] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                    />
                    <motion.path
                      d="M 332 248 L 430 248 Q 442 248 442 236 L 442 192 Q 442 180 454 180 L 538 180"
                      stroke="#40c4aa"
                      strokeWidth="2"
                      strokeDasharray="8 36"
                      animate={{ strokeDashoffset: [0, -88] }}
                      transition={{ duration: 2.0, repeat: Infinity, ease: "linear" }}
                    />
                  </>
                )}
              </svg>

              {/* Trigger Card */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute left-3 top-[106px] z-20 w-[195px] rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-body)]"
              >
                <div className="relative flex items-start justify-between gap-2">
                  {renamingTrigger ? (
                    <input
                      autoFocus
                      value={triggerPromptTitle}
                      onChange={(e) => setTriggerPromptTitle(e.target.value)}
                      onBlur={() => setRenamingTrigger(false)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") setRenamingTrigger(false);
                      }}
                      className="w-full rounded border border-[var(--text-heading)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[12px] font-medium text-[var(--text-heading)] focus:outline-none"
                    />
                  ) : (
                    <p className="text-[13px] font-medium leading-[1.35] text-[var(--text-heading)]">
                      {triggerPromptTitle}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setMoreMenuOpen((v) => !v)}
                    aria-label="More node actions"
                    className="rounded p-0.5 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-heading)] cursor-pointer"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>

                  {/* More Action Context Menu matching wf_more_action.png */}
                  <AnimatePresence>
                    {moreMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -4 }}
                        transition={{ duration: 0.14 }}
                        className="absolute left-[180px] top-0 z-40 w-[184px] rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1.5 shadow-[0px_12px_32px_rgba(16,24,40,0.16)]"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setMoreMenuOpen(false);
                            setRenamingTrigger(true);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                        >
                          <PenLine className="h-4 w-4 text-[var(--text-secondary)]" />
                          <span>Rename</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMoreMenuOpen(false);
                            handleAddNode("action", "Cloned Task Step", "Duplicated node");
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                        >
                          <Copy className="h-4 w-4 text-[var(--text-secondary)]" />
                          <span>Duplicate</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMoreMenuOpen(false);
                            addToast("Node Copied", "Trigger configuration copied to clipboard.", "info");
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                        >
                          <FileText className="h-4 w-4 text-[var(--text-secondary)]" />
                          <span>Copy</span>
                        </button>
                        <div className="my-1 h-px bg-[var(--border-subtle)]" />
                        <button
                          type="button"
                          onClick={() => {
                            setMoreMenuOpen(false);
                            setTriggerModalOpen(true);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                        >
                          <PlusSquare className="h-4 w-4 text-[var(--text-secondary)]" />
                          <span>Add trigger</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMoreMenuOpen(false);
                            setCommentVisible(true);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                        >
                          <MessageCircle className="h-4 w-4 text-[var(--text-secondary)]" />
                          <span>Add note</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMoreMenuOpen(false);
                            setErrorHandleEnabled(true);
                            addToast("Error Handler Added", "Automatic 3x retry branch attached.");
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                        >
                          <ShieldAlert className="h-4 w-4 text-[var(--text-secondary)]" />
                          <span>Add error handle</span>
                        </button>
                        <div className="my-1 h-px bg-[var(--border-subtle)]" />
                        <button
                          type="button"
                          onClick={() => {
                            setMoreMenuOpen(false);
                            setAddedNodes([]);
                            setErrorHandleEnabled(false);
                            addToast("Canvas Reset", "Custom branches cleared.", "info");
                          }}
                          className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] text-[var(--error)] hover:bg-[var(--error-10)] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Delete</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedNodeId("manually");
                      setDrawerOpen(true);
                      setInspectorTab("setup");
                    }}
                    className="flex items-center justify-between rounded-[8px] bg-[var(--bg-muted)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-heading)] hover:brightness-95 transition-all cursor-pointer"
                  >
                    <span>Manually</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedNodeId("template");
                      setDrawerOpen(true);
                      setInspectorTab("integration");
                    }}
                    className="flex items-center justify-between rounded-[8px] bg-[var(--bg-muted)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-heading)] hover:brightness-95 transition-all cursor-pointer"
                  >
                    <span>Use Template</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setActionModalOpen(true)}
                  className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-[#2F6FED] hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add action</span>
                </button>
              </motion.div>

              {/* Dashed Blue Cube Node below Trigger Card */}
              <button
                type="button"
                onClick={() => setActionModalOpen(true)}
                title="Add action block"
                className="absolute left-[81px] top-[326px] flex h-12 w-12 items-center justify-center rounded-[12px] border border-dashed border-[#5B8DEF] bg-[#5B8DEF]/10 text-[var(--text-heading)] transition-transform hover:scale-105 cursor-pointer"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-sm">
                  <Box className="h-4 w-4" />
                </div>
              </button>

              {/* + Add Trigger */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.28, delay: 0.1 }}
                className="absolute left-[285px] top-[224px] flex items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => setTriggerModalOpen(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-dashed border-[var(--text-muted)] bg-[var(--bg-surface)] text-[var(--text-heading)] shadow-sm hover:border-[var(--text-heading)] hover:scale-105 transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <span className="text-[12px] text-[var(--text-secondary)]">Add trigger</span>
              </motion.div>

              {/* Right Doing Node */}
              <button
                type="button"
                onClick={() => setSelectedNodeId("doing-right")}
                className="absolute left-[538px] top-[156px] flex flex-col items-center gap-1 cursor-pointer"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-[10px] border bg-[var(--bg-surface)] shadow-sm transition-all ${
                    selectedNodeId === "doing-right"
                      ? "border-[var(--text-heading)] ring-4 ring-[var(--primary-10)]"
                      : "border-[var(--border-default)]"
                  }`}
                >
                  <History className="h-4 w-4 text-[var(--text-heading)]" />
                </div>
                <span className="text-[12px] text-[var(--text-heading)]">Doing</span>
              </button>

              {/* To do Checkpoint (Selected by default) */}
              <button
                type="button"
                onClick={() => {
                  setSelectedNodeId("todo");
                  setDrawerOpen(true);
                }}
                className="absolute left-[277px] top-[320px] flex items-center gap-2.5 cursor-pointer"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-[14px] border border-dashed transition-all ${
                    selectedNodeId === "todo"
                      ? "border-[var(--text-heading)] bg-[var(--bg-muted)]"
                      : "border-[var(--border-default)] bg-transparent"
                  }`}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-[9px] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-sm">
                    <ShieldCheck className="h-4 w-4 text-[var(--text-heading)]" />
                  </div>
                </div>
                <span className="text-[12px] font-medium text-[var(--text-heading)]">To do</span>
              </button>

              {/* 3 Child Nodes */}
              <button
                type="button"
                onClick={() => setSelectedNodeId("doing")}
                className="absolute left-[198px] top-[406px] flex flex-col items-center gap-1 cursor-pointer"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-[10px] border bg-[var(--bg-surface)] shadow-sm ${
                    selectedNodeId === "doing"
                      ? "border-[var(--text-heading)] ring-4 ring-[var(--primary-10)]"
                      : "border-[var(--border-default)]"
                  }`}
                >
                  <ClipboardList className="h-4 w-4 text-[var(--text-heading)]" />
                </div>
                <span className="text-[11px] text-[var(--text-heading)]">Doing</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedNodeId("assignee")}
                className="absolute left-[285px] top-[406px] flex flex-col items-center gap-1 cursor-pointer"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-[10px] border bg-[var(--bg-surface)] shadow-sm ${
                    selectedNodeId === "assignee"
                      ? "border-[var(--text-heading)] ring-4 ring-[var(--primary-10)]"
                      : "border-[var(--border-default)]"
                  }`}
                >
                  <UserPlus className="h-4 w-4 text-[var(--text-heading)]" />
                </div>
                <span className="text-[11px] text-[var(--text-heading)]">Assignee</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedNodeId("custom-field")}
                className="absolute left-[372px] top-[406px] flex flex-col items-center gap-1 text-center cursor-pointer"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-[10px] border bg-[var(--bg-surface)] shadow-sm ${
                    selectedNodeId === "custom-field"
                      ? "border-[var(--text-heading)] ring-4 ring-[var(--primary-10)]"
                      : "border-[var(--border-default)]"
                  }`}
                >
                  <Globe className="h-4 w-4 text-[var(--text-heading)]" />
                </div>
                <span className="text-[11px] leading-tight text-[var(--text-heading)]">
                  Custom
                  <br />
                  Field
                </span>
              </button>

              {/* Dynamically Added Nodes from Modals */}
              {addedNodes.map((n, idx) => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{ top: 290 + idx * 52, left: 458 }}
                  onClick={() => setSelectedNodeId(n.id)}
                  className={`absolute flex cursor-pointer items-center gap-2 rounded-[10px] border bg-[var(--bg-surface)] px-3 py-2 shadow-sm ${
                    selectedNodeId === n.id
                      ? "border-[#38C6D9] ring-2 ring-[#38C6D9]/25"
                      : "border-[var(--border-default)]"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-[#38C6D9]" />
                  <span className="text-[12px] font-medium text-[var(--text-heading)] whitespace-nowrap">
                    {n.title}
                  </span>
                </motion.div>
              ))}

              {/* Green Completed Tasks Pill */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  boxShadow:
                    testState === "passed"
                      ? [
                          "0 0 0 0px rgba(54,197,162,0.35)",
                          "0 0 0 8px rgba(54,197,162,0)",
                          "0 0 0 0px rgba(54,197,162,0)",
                        ]
                      : "0 2px 6px rgba(0,0,0,0.08)",
                }}
                transition={{
                  y: { duration: 0.3, delay: 0.2 },
                  boxShadow: { duration: 1.8, repeat: testState === "passed" ? Infinity : 0 },
                }}
                whileHover={{ scale: 1.03 }}
                className="absolute left-[225px] top-[478px] flex h-9 w-[160px] items-center justify-center gap-2 rounded-[10px] bg-[#36C5A2] px-3 text-[12px] font-medium text-white shadow-sm"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{completedCount} Completed tasks</span>
              </motion.div>

              {/* Finish & Feedback */}
              <button
                type="button"
                onClick={() => setSelectedNodeId("finish")}
                className="absolute left-[132px] top-[476px] flex flex-col items-center gap-1 cursor-pointer"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-sm">
                  <ShieldCheck className="h-4 w-4 text-[var(--text-heading)]" />
                </div>
                <span className="text-[11px] text-[var(--text-heading)]">Finish</span>
              </button>

              <button
                type="button"
                onClick={() => setCommentVisible((v) => !v)}
                className="absolute left-[438px] top-[476px] flex flex-col items-center gap-1 cursor-pointer"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-sm">
                  <MessageCircle className="h-4 w-4 text-[var(--text-heading)]" />
                </div>
                <span className="text-[11px] leading-tight text-[var(--text-heading)]">
                  Feedback
                </span>
              </button>

              {/* Error Handle Fallback Node (when enabled from More Action menu) */}
              {errorHandleEnabled && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute left-[446px] top-[234px] flex items-center gap-2 rounded-[10px] border border-[var(--warning)]/60 bg-[var(--warning-10)] px-3 py-1.5 text-[12px] font-medium text-[var(--warning-text)] shadow-sm"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Error Retry (3x)</span>
                </motion.div>
              )}

              {/* Optional Canvas Note */}
              {commentVisible && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute right-3 top-3 w-[190px] rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 text-[12px] shadow-md"
                >
                  <p className="font-medium text-[var(--text-heading)]">Review Note</p>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    Retry failed webhooks up to 3x before sending Slack alert.
                  </p>
                </motion.div>
              )}
            </motion.div>
          </div>

          {/* Floating Bottom Dark Toolbar */}
          <div className="relative z-20 mx-auto flex items-center gap-1 rounded-[12px] border border-[#2b2b30] bg-gradient-to-b from-[#333337] to-[#131313] p-1.5 shadow-[0px_8px_24px_rgba(0,0,0,0.28)]">
            {[
              { id: "select" as const, icon: <MousePointer className="h-4 w-4" />, label: "Select" },
              { id: "node" as const, icon: <Box className="h-4 w-4" />, label: "Add Node", action: () => setActionModalOpen(true) },
              { id: "text" as const, icon: <Type className="h-4 w-4" />, label: "Text" },
              { id: "draw" as const, icon: <PenLine className="h-4 w-4" />, label: "Connect" },
              { id: "layers" as const, icon: <Layers className="h-4 w-4" />, label: "Layers" },
              { id: "comment" as const, icon: <MessageCircle className="h-4 w-4" />, label: "Comment", action: () => setCommentVisible((v) => !v) },
            ].map((tool) => {
              const active = activeTool === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  title={tool.label}
                  onClick={() => {
                    setActiveTool(tool.id);
                    tool.action?.();
                  }}
                  className={`flex h-9 w-9 items-center justify-center rounded-[8px] transition-all cursor-pointer ${
                    active
                      ? "bg-white text-[#131313] shadow-sm"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {tool.icon}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right-Hand Inspector Drawer ("Connect to database") */}
        <AnimatePresence>
          {drawerOpen && (
            <motion.aside
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.2 }}
              className="flex w-full shrink-0 flex-col justify-between gap-4 rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-body)] lg:w-[300px] xl:w-[340px]"
            >
              <div className="flex flex-col gap-4">
                {/* Drawer Header */}
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={workflowTitle}
                    onChange={(e) => setWorkflowTitle(e.target.value)}
                    aria-label="Workflow title"
                    className="min-w-0 flex-1 bg-transparent text-[17px] font-medium text-[var(--text-heading)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close inspector"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* 3 Step Tabs */}
                <div className="grid grid-cols-3 gap-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
                  {[
                    { id: "setup" as const, label: "Setup", icon: <Check className="h-3.5 w-3.5" /> },
                    { id: "integration" as const, label: "Integration", icon: <Route className="h-3.5 w-3.5" /> },
                    { id: "testing" as const, label: "Testing", icon: <RefreshCw className="h-3.5 w-3.5" /> },
                  ].map((tab) => {
                    const active = inspectorTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setInspectorTab(tab.id)}
                        className={`flex items-center justify-center gap-1.5 rounded-[7px] py-1.5 text-[12px] font-medium transition-all cursor-pointer ${
                          active
                            ? "border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-heading)] shadow-xs"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-heading)]"
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* TAB 1: SETUP */}
                <AnimatePresence mode="wait">
                  {inspectorTab === "setup" && (
                    <motion.div
                      key="tab-setup"
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.16 }}
                      className="flex flex-col gap-3.5"
                    >
                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                        HTTP Method
                      </label>
                      <select
                        value={httpMethod}
                        onChange={(e) => setHttpMethod(e.target.value)}
                        className="h-10 w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 text-[13px] text-[var(--text-heading)] focus:outline-none cursor-pointer"
                      >
                        <option value="POST">POST</option>
                        <option value="GET">GET</option>
                        <option value="PUT">PUT</option>
                        <option value="DELETE">DELETE</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                        URL
                      </label>
                      <div className="flex h-10 items-center gap-2 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                        <Globe className="h-4 w-4 text-[var(--text-secondary)]" />
                        <input
                          value={endpointUrl}
                          onChange={(e) => {
                            setEndpointUrl(e.target.value);
                            setAuthErrorDismissed(false);
                          }}
                          placeholder="https://api.example.com/webhook"
                          className="w-full bg-transparent text-[13px] text-[var(--text-heading)] focus:outline-none"
                        />
                      </div>
                    </div>

                    {queries.map((q, index) => (
                      <div key={q.id}>
                        <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                          Query
                        </label>
                        <div className="flex items-center gap-2">
                          <div className="flex h-10 flex-1 items-center gap-2 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                            <FileText className="h-4 w-4 text-[var(--text-secondary)]" />
                            <input
                              value={q.value}
                              onChange={(e) =>
                                setQueries((prev) =>
                                  prev.map((item) =>
                                    item.id === q.id ? { ...item, value: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="Insert data"
                              className="w-full bg-transparent text-[13px] text-[var(--text-heading)] focus:outline-none"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setQueries((prev) => [
                                ...prev,
                                { id: `q-${Date.now()}`, value: "" },
                              ])
                            }
                            aria-label="Add query row"
                            className="opero-btn-secondary flex h-10 w-10 items-center justify-center rounded-[10px] cursor-pointer"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setQueries((prev) => [
                              ...prev,
                              { id: `q-${Date.now()}`, value: "project_id=opero_01" },
                            ])
                          }
                          className="mt-1.5 flex items-center gap-1 text-[12px] font-medium text-[#2F6FED] hover:underline cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add value</span>
                        </button>

                        {index === 0 && showAuthError && (
                          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[8px] border border-[var(--error)]/20 bg-[var(--error-10)] px-3 py-2 text-[12px] text-[var(--error-text)]">
                            <span className="flex items-center gap-1.5 truncate">
                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                Authentication failed: please check your cred...
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setEndpointUrl("https://api.opero.io/v1/sync");
                                setAuthErrorDismissed(true);
                                addToast("Credentials Verified", "OAuth signature refreshed.");
                              }}
                              className="shrink-0 font-medium underline cursor-pointer"
                            >
                              Fix
                            </button>
                          </div>
                        )}
                      </div>
                    ))}

                    <div>
                      <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                        Description
                      </label>
                      <div className="rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3">
                        <textarea
                          rows={3}
                          value={description}
                          onChange={(e) => setDescription(e.target.value.slice(0, 200))}
                          placeholder="Input description here..."
                          className="w-full resize-none bg-transparent text-[13px] text-[var(--text-heading)] focus:outline-none"
                        />
                        <p className="text-right text-[11px] text-[var(--text-muted)]">
                          {description.length}/200
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* TAB 2: INTEGRATION */}
                {inspectorTab === "integration" && (
                  <motion.div
                    key="tab-integration"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.16 }}
                    className="flex flex-col gap-2.5"
                  >
                    {drawerIntegrations.map((app) => (
                      <div
                        key={app.name}
                        className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <img src={app.logo} alt={app.name} className="h-6 w-6 object-contain" />
                          <span className="text-[14px] font-medium text-[var(--text-heading)]">
                            {app.name}
                          </span>
                        </div>
                        <StatusBadge status={app.status} />
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setActiveView("integrations")}
                      className="mt-2 flex items-center justify-center gap-1.5 py-2 text-[13px] font-medium text-[#2F6FED] hover:underline cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Integration</span>
                    </button>
                  </motion.div>
                )}

                {/* TAB 3: TESTING */}
                {inspectorTab === "testing" && (
                  <motion.div
                    key="tab-testing"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.16 }}
                    className="flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#131313] p-1">
                          <img
                            src="/assets/brand/opero-logo-white.svg"
                            alt=""
                            className="h-4 w-4"
                          />
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                        <BarChart3 className="h-5 w-5 text-[#F9AB00]" />
                      </div>
                      <button
                        type="button"
                        onClick={runLiveTest}
                        disabled={testState === "running"}
                        className="rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                      >
                        {testState === "running" ? "Running..." : "Run Test"}
                      </button>
                    </div>

                    <div>
                      <p className="text-[14px] font-medium text-[var(--text-heading)]">
                        Send HTTP Request to Google Analytics
                      </p>
                      <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">
                        To test Google Analytics, we need to create a new http request. This is what will be created.
                      </p>
                    </div>

                    {testState === "passed" ? (
                      <div className="flex items-center gap-2 rounded-[8px] bg-[var(--success-10)] px-3 py-2 text-[12px] font-medium text-[var(--success-text)]">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Test passed · 200 OK (142ms)</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 rounded-[8px] bg-[var(--warning-10)] px-3 py-2 text-[12px] font-medium text-[var(--warning-text)]">
                        <AlertCircle className="h-4 w-4" />
                        <span>
                          {testState === "running" ? "Executing test request..." : "This test was skipped"}
                        </span>
                      </div>
                    )}

                    <div className="rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3">
                      <div className="flex items-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-1.5">
                        <Search className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                        <input
                          value={testSearch}
                          onChange={(e) => setTestSearch(e.target.value)}
                          placeholder="Search item data"
                          className="w-full bg-transparent text-[12px] text-[var(--text-heading)] focus:outline-none"
                        />
                      </div>

                      <div className="mt-3 space-y-2.5">
                        {payloadRows.map((row) => (
                          <div key={row.key} className="text-[12px]">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                              <span className="h-1 w-1 rounded-full bg-[var(--text-heading)]" />
                              {row.key}
                            </span>
                            <p className="mt-1 truncate font-medium text-[var(--text-heading)]">
                              {row.val}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>

              {/* Drawer Footer */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveView("automations")}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-[var(--error)]/40 bg-[var(--bg-surface)] text-[14px] font-medium text-[var(--error)] hover:bg-[var(--error-10)] transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </button>

                {inspectorTab === "testing" ? (
                  <button
                    type="button"
                    onClick={handlePublish}
                    className="opero-btn-primary flex h-10 items-center justify-center gap-1.5 rounded-[10px] text-[14px] font-medium cursor-pointer"
                  >
                    <span>Publish</span>
                    <Check className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setInspectorTab(inspectorTab === "setup" ? "integration" : "testing")
                    }
                    className="opero-btn-primary flex h-10 items-center justify-center gap-1.5 rounded-[10px] text-[14px] font-medium cursor-pointer"
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Add Action Modal (matching wf_action.png) */}
      <AnimatePresence>
        {actionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActionModalOpen(false)}
              className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-[440px] rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-[18px] font-medium text-[var(--text-heading)]">
                  Add an action
                </h3>
                <button
                  type="button"
                  onClick={() => setActionModalOpen(false)}
                  className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {[
                  { title: "IF / ELSE", sub: "Add conditional logic", icon: <GitBranch className="h-5 w-5" /> },
                  { title: "Send Email", sub: "Automatically send a personalized email", icon: <Mail className="h-5 w-5" /> },
                  { title: "Update CRM", sub: "Keep customer data up to date", icon: <RefreshCw className="h-5 w-5" /> },
                ].map((opt) => (
                  <button
                    key={opt.title}
                    type="button"
                    onClick={() => {
                      handleAddNode("action", opt.title, opt.sub);
                      setActionModalOpen(false);
                    }}
                    className="flex items-center gap-3.5 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5 text-left transition-all hover:border-[var(--text-heading)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-heading)]">
                      {opt.icon}
                    </div>
                    <div className="flex-1">
                      <p className="text-[15px] font-medium text-[var(--text-heading)]">{opt.title}</p>
                      <p className="text-[13px] text-[var(--text-secondary)]">{opt.sub}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[var(--text-secondary)]" />
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Trigger Modal (matching wf_trigger.png) */}
      <AnimatePresence>
        {triggerModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTriggerModalOpen(false)}
              className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-[440px] rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-[18px] font-medium text-[var(--text-heading)]">
                  Add an action
                </h3>
                <button
                  type="button"
                  onClick={() => setTriggerModalOpen(false)}
                  className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { title: "Field Updated", icon: <Clock className="h-5 w-5" /> },
                  { title: "Form Submitted", icon: <FileText className="h-5 w-5" /> },
                  { title: "New Record Added", icon: <Layers className="h-5 w-5" /> },
                  { title: "Webhook Received", icon: <Webhook className="h-5 w-5" /> },
                ].map((opt) => (
                  <button
                    key={opt.title}
                    type="button"
                    onClick={() => {
                      handleAddNode("trigger", opt.title, "Trigger listener");
                      setTriggerModalOpen(false);
                    }}
                    className="flex flex-col items-center justify-center gap-2.5 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 text-center transition-all hover:border-[var(--text-heading)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-heading)]">
                      {opt.icon}
                    </div>
                    <span className="text-[14px] font-medium text-[var(--text-heading)]">
                      {opt.title}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Workflow Published Successfully Modal (matching wf_success.png) */}
      <AnimatePresence>
        {publishModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPublishModalOpen(false)}
              className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative z-10 flex w-full max-w-[380px] flex-col items-center rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                className="absolute right-4 top-4 rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success-10)] text-[var(--success)]">
                <CheckCircle2 className="h-7 w-7" />
              </div>

              <h3 className="text-[22px] font-medium leading-[1.3] tracking-[-0.4px] text-[var(--text-heading)]">
                Workflow Published Successfully!
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[var(--text-secondary)]">
                Your automation is now live and ready to run based on the configured triggers and actions.
              </p>

              <div className="mt-6 grid w-full grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPublishModalOpen(false);
                    setAddedNodes([]);
                    setInspectorTab("setup");
                  }}
                  className="opero-btn-secondary flex h-10 items-center justify-center rounded-[10px] text-[14px] font-medium cursor-pointer"
                >
                  Create new
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPublishModalOpen(false);
                    setActiveView("automations");
                  }}
                  className="opero-btn-primary flex h-10 items-center justify-center rounded-[10px] text-[14px] font-medium cursor-pointer"
                >
                  View workflow
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
