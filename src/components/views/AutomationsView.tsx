"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Copy,
  Database,
  MoreHorizontal,
  Play,
  Plus,
  Route,
  Smartphone,
  Trash2,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import {
  AppLogoStack,
  CardIconBox,
  OperoCheckbox,
  OperoToggle,
  TryAiButton,
} from "../ui/OperoPrimitives";

export function AutomationsView() {
  const {
    workflows,
    toggleWorkflow,
    deleteWorkflow,
    duplicateWorkflow,
    runWorkflowNow,
    openBuilderWithTemplate,
    setAiOpen,
  } = useOpero();

  const [checkedRows, setCheckedRows] = useState<Record<string, boolean>>({
    "wf-2": true,
  });
  const [menuRowId, setMenuRowId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const templates: {
    type: "Zap" | "Table" | "Interface";
    title: string;
    subtitle: string;
    icon: React.ReactNode;
  }[] = [
    {
      type: "Zap",
      title: "Zap",
      subtitle: "Automated workflows",
      icon: <Route className="h-5 w-5" />,
    },
    {
      type: "Table",
      title: "Table",
      subtitle: "Automated date",
      icon: <Database className="h-5 w-5" />,
    },
    {
      type: "Interface",
      title: "Interface",
      subtitle: "Apps, forms, and pages",
      icon: <Smartphone className="h-5 w-5" />,
    },
  ];

  const paginated = workflows.slice(0, pageSize);

  return (
    <div className="flex flex-col gap-5">
      {/* Topbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-medium leading-[1.4] tracking-[-0.72px] text-[var(--text-heading)]">
            What would you like to automate?
          </h1>
          <p className="mt-1 text-[14px] leading-[1.55] tracking-[-0.14px] text-[var(--text-secondary)]">
            Here’s a quick summary of your automation workflows today.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => openBuilderWithTemplate("Zap")}
            className="opero-btn-primary flex h-[42px] items-center gap-2 rounded-[10px] px-4 text-[14px] font-medium tracking-[-0.14px] cursor-pointer"
          >
            <Plus className="h-[18px] w-[18px]" />
            <span>Create Workflow</span>
          </button>
          <TryAiButton onClick={() => setAiOpen(true)} />
        </div>
      </div>

      {/* 3 Quick-Start Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {templates.map((tpl, idx) => (
          <motion.button
            key={tpl.type}
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.05 }}
            onClick={() => openBuilderWithTemplate(tpl.type)}
            className="group flex items-center gap-4 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--text-muted)] cursor-pointer"
          >
            <CardIconBox size="lg">{tpl.icon}</CardIconBox>
            <div className="min-w-0 flex-1">
              <p className="text-[18px] font-medium text-[var(--text-heading)]">{tpl.title}</p>
              <p className="text-[14px] text-[var(--text-secondary)]">{tpl.subtitle}</p>
            </div>
            <ArrowRight className="h-5 w-5 text-[var(--text-secondary)] transition-transform group-hover:translate-x-1" />
          </motion.button>
        ))}
      </div>

      {/* Recent Workflows Full Table */}
      <div className="flex flex-col gap-3 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center gap-3">
          <CardIconBox>
            <ClipboardList className="h-[18px] w-[18px]" />
          </CardIconBox>
          <p className="flex-1 text-[16px] tracking-[-0.32px] text-[var(--text-heading)]">
            Recent Workflows
          </p>
          <button
            type="button"
            onClick={() => openBuilderWithTemplate("Zap")}
            aria-label="Open Workflow Builder"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-x-auto rounded-[12px] border border-[var(--border-default)]">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="h-9 border-b border-[var(--border-default)] bg-[var(--bg-muted)] text-[13px] text-[var(--text-secondary)]">
                <th className="w-10 px-3 py-2">
                  <OperoCheckbox
                    checked={
                      paginated.length > 0 &&
                      paginated.every((w) => checkedRows[w.id])
                    }
                    onChange={() => {
                      const all = paginated.every((w) => checkedRows[w.id]);
                      const next: Record<string, boolean> = {};
                      paginated.forEach((w) => (next[w.id] = !all));
                      setCheckedRows(next);
                    }}
                  />
                </th>
                <th className="px-3 py-2 font-normal">Name</th>
                <th className="px-3 py-2 font-normal">Apps</th>
                <th className="px-3 py-2 font-normal">Status</th>
                <th className="px-3 py-2 font-normal">Last modified</th>
                <th className="w-12 px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {paginated.map((wf) => {
                const checked = !!checkedRows[wf.id];
                return (
                  <tr
                    key={wf.id}
                    onClick={() => openBuilderWithTemplate(wf.templateType, wf.id)}
                    className={`h-14 cursor-pointer border-b border-[var(--border-subtle)] last:border-b-0 transition-colors ${
                      checked
                        ? "bg-[var(--primary-10)]"
                        : "bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <td className="px-3">
                      <OperoCheckbox
                        checked={checked}
                        onChange={() =>
                          setCheckedRows((p) => ({ ...p, [wf.id]: !p[wf.id] }))
                        }
                      />
                    </td>
                    <td className="px-3">
                      <div className="flex items-center gap-2.5 text-[14px] text-[var(--text-heading)]">
                        <Route className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                        <span className="truncate max-w-[230px]">{wf.name}</span>
                      </div>
                    </td>
                    <td className="px-3">
                      <AppLogoStack apps={wf.apps} />
                    </td>
                    <td className="px-3">
                      <OperoToggle
                        checked={wf.enabled}
                        onChange={() => toggleWorkflow(wf.id)}
                        ariaLabel={`Toggle ${wf.name}`}
                      />
                    </td>
                    <td className="px-3 text-[14px] text-[var(--text-heading)] whitespace-nowrap">
                      {wf.lastModified}
                    </td>
                    <td
                      className="relative px-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setMenuRowId((cur) => (cur === wf.id ? null : wf.id))
                        }
                        aria-label={`Actions for ${wf.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>

                      {menuRowId === wf.id && (
                        <div className="absolute right-4 top-11 z-30 w-44 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 text-left shadow-xl">
                          <button
                            type="button"
                            onClick={() => {
                              setMenuRowId(null);
                              openBuilderWithTemplate(wf.templateType, wf.id);
                            }}
                            className="flex w-full items-center gap-2 rounded-[7px] px-3 py-2 text-[13px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                          >
                            <Route className="h-3.5 w-3.5" />
                            <span>Open in Builder</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuRowId(null);
                              runWorkflowNow(wf.id);
                            }}
                            className="flex w-full items-center gap-2 rounded-[7px] px-3 py-2 text-[13px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                          >
                            <Play className="h-3.5 w-3.5" />
                            <span>Run Test Now</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuRowId(null);
                              duplicateWorkflow(wf.id);
                            }}
                            className="flex w-full items-center gap-2 rounded-[7px] px-3 py-2 text-[13px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            <span>Duplicate</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMenuRowId(null);
                              deleteWorkflow(wf.id);
                            }}
                            className="flex w-full items-center gap-2 rounded-[7px] px-3 py-2 text-[13px] text-[var(--error)] hover:bg-[var(--error-10)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer matching Figma */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="opero-btn-secondary flex h-9 w-9 items-center justify-center rounded-[10px] cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {[1, 2].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setPage(num)}
                className={`flex h-9 w-9 items-center justify-center rounded-[10px] text-[14px] font-medium cursor-pointer ${
                  page === num
                    ? "opero-btn-primary"
                    : "opero-btn-secondary text-[var(--text-heading)]"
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
                  page === num
                    ? "opero-btn-primary"
                    : "opero-btn-secondary text-[var(--text-heading)]"
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              className="opero-btn-secondary flex h-9 w-9 items-center justify-center rounded-[10px] cursor-pointer"
              aria-label="Next page"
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
      </div>
    </div>
  );
}
