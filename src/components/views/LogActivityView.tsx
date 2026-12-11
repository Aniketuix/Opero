"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  X,
  XCircle,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { AppLogoStack, OperoCheckbox, StatusBadge, TryAiButton } from "../ui/OperoPrimitives";

export function LogActivityView() {
  const { logs, setAiOpen } = useOpero();

  const [range, setRange] = useState("Last 7 days");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const visibleLogs = useMemo(() => logs.slice(0, pageSize), [logs, pageSize]);

  const handleExport = () => {
    const csvHeader = "id,workflow,status,timestamp,duration_ms,http_status,endpoint\n";
    const csvRows = logs
      .map(
        (l) =>
          `"${l.id}","${l.workflowName}","${l.status}","${l.timestamp}",${l.durationMs},${l.httpStatus},"${l.endpoint}"`
      )
      .join("\n");
    const blob = new Blob([csvHeader + csvRows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "opero-activity-logs.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportModalOpen(true);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Topbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-medium leading-[1.4] tracking-[-0.72px] text-[var(--text-heading)]">
            Log Activity
          </h1>
          <p className="mt-1 text-[14px] leading-[1.55] tracking-[-0.14px] text-[var(--text-secondary)]">
            Here’s a quick summary of your automation workflows today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--text-secondary)]" />
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="opero-btn-secondary h-[42px] appearance-none rounded-[10px] pl-9 pr-9 text-[14px] font-medium text-[var(--text-heading)] focus:outline-none cursor-pointer"
            >
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>All time</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-[var(--text-secondary)]" />
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="opero-btn-primary flex h-[42px] items-center gap-2 rounded-[10px] px-4 text-[14px] font-medium cursor-pointer"
          >
            <Download className="h-[18px] w-[18px]" />
            <span>Export</span>
          </button>

          <TryAiButton onClick={() => setAiOpen(true)} />
        </div>
      </div>

      {/* Activity Rows */}
      <div className="flex flex-col gap-3">
        {visibleLogs.map((log, idx) => {
          const isOpen = expandedId === log.id;
          return (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.03 }}
              className="overflow-hidden rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--text-muted)]"
            >
              <div
                onClick={() => setExpandedId(isOpen ? null : log.id)}
                className="flex flex-wrap items-center gap-4 px-4 py-3.5 cursor-pointer"
              >
                <OperoCheckbox
                  checked={!!checked[log.id]}
                  onChange={() =>
                    setChecked((p) => ({ ...p, [log.id]: !p[log.id] }))
                  }
                />

                {log.status === "Success" ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--success)]" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-[var(--error)]" />
                )}

                <StatusBadge status={log.status} />

                <AppLogoStack apps={log.apps} />

                <div className="min-w-[200px] flex-1">
                  <p className="text-[15px] font-medium text-[var(--text-heading)]">
                    {log.workflowName}
                  </p>
                  <p className="text-[12px] text-[var(--text-secondary)]">{log.timestamp}</p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-center leading-tight">
                    <p className="text-[14px] font-medium text-[var(--text-heading)]">
                      {log.tasksCount}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">Task</p>
                  </div>

                  <img
                    src={log.avatar}
                    alt="Executor"
                    className="h-8 w-8 rounded-full object-cover ring-1 ring-[var(--border-default)]"
                  />

                  <ArrowRight
                    className={`h-4 w-4 text-[var(--text-secondary)] transition-transform ${
                      isOpen ? "rotate-90 text-[var(--text-heading)]" : ""
                    }`}
                  />
                </div>
              </div>

              {/* Expandable Execution Trace Inspector */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-[13px]"
                  >
                    <div className="flex flex-wrap items-center gap-4 text-[12px] text-[var(--text-secondary)]">
                      <span>
                        HTTP Status:{" "}
                        <strong className="text-[var(--text-heading)]">{log.httpStatus}</strong>
                      </span>
                      <span>
                        Duration:{" "}
                        <strong className="text-[var(--text-heading)]">{log.durationMs}ms</strong>
                      </span>
                      <span className="truncate">
                        Endpoint:{" "}
                        <code className="text-[var(--text-heading)]">{log.endpoint}</code>
                      </span>
                    </div>
                    <pre className="mt-2 overflow-x-auto rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-2.5 font-mono text-[12px] text-[var(--text-heading)]">
                      {log.payloadPreview}
                    </pre>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="opero-btn-secondary flex h-9 w-9 items-center justify-center rounded-[10px] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {[1, 2].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPage(num)}
              className={`flex h-9 w-9 items-center justify-center rounded-[10px] text-[14px] font-medium cursor-pointer ${
                page === num ? "opero-btn-primary" : "opero-btn-secondary"
              }`}
            >
              {num}
            </button>
          ))}
          <span className="px-1 text-[14px] text-[var(--text-secondary)]">...</span>
          {[10, 11].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPage(num)}
              className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-[10px] text-[14px] font-medium cursor-pointer ${
                page === num ? "opero-btn-primary" : "opero-btn-secondary"
              }`}
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage((p) => p + 1)}
            className="opero-btn-secondary flex h-9 w-9 items-center justify-center rounded-[10px] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2.5 text-[14px] text-[var(--text-secondary)]">
          <span>Show</span>
          <div className="relative">
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="h-9 appearance-none rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] pl-3 pr-8 text-[14px] text-[var(--text-heading)] focus:outline-none cursor-pointer"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
          </div>
          <span>from 180</span>
        </div>
      </div>

      {/* Export Successful Modal (matching export_logs.png) */}
      <AnimatePresence>
        {exportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setExportModalOpen(false)}
              className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative z-10 flex w-full max-w-[360px] flex-col items-center rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                className="absolute right-4 top-4 rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success-10)] text-[var(--success)]">
                <Download className="h-6 w-6" />
              </div>
              <h3 className="text-[22px] font-medium text-[var(--text-heading)]">
                Export Successful
              </h3>
              <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
                The log file has been generated and is ready to download.
              </p>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                className="opero-btn-primary mt-6 h-10 w-full rounded-[10px] text-[14px] font-medium cursor-pointer"
              >
                Done
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
