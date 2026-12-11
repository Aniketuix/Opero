"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Box, CheckCircle2, ExternalLink, KeyRound, Plus, X } from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { IntegrationItem } from "@/types/opero";
import { OperoToggle, TryAiButton } from "../ui/OperoPrimitives";

export function IntegrationsView() {
  const { integrations, toggleIntegration, addIntegration, setAiOpen, addToast } = useOpero();

  const [addOpen, setAddOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [inspectItem, setInspectItem] = useState<IntegrationItem | null>(null);

  const [name, setName] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [desc, setDesc] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addIntegration(name.trim(), apiKey.trim(), desc.trim());
    setAddOpen(false);
    setSuccessOpen(true);
    setName("");
    setApiKey("");
    setDesc("");
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Topbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-medium leading-[1.4] tracking-[-0.72px] text-[var(--text-heading)]">
            Integrations
          </h1>
          <p className="mt-1 text-[14px] leading-[1.55] tracking-[-0.14px] text-[var(--text-secondary)]">
            Here’s a quick summary of your automation workflows today.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="opero-btn-primary flex h-[42px] items-center gap-2 rounded-[10px] px-4 text-[14px] font-medium tracking-[-0.14px] cursor-pointer"
          >
            <Plus className="h-[18px] w-[18px]" />
            <span>Add Integration</span>
          </button>
          <TryAiButton onClick={() => setAiOpen(true)} />
        </div>
      </div>

      {/* 3-Column Integrations Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {integrations.map((intg, idx) => (
          <motion.div
            key={intg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.24, delay: Math.min(idx * 0.03, 0.3) }}
            className="flex flex-col justify-between gap-4 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--text-muted)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2">
                <img
                  src={intg.logo}
                  alt={intg.name}
                  className="h-7 w-7 object-contain"
                />
              </div>
              <button
                type="button"
                onClick={() => setInspectItem(intg)}
                aria-label={`Configure ${intg.name}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-heading)] transition-colors cursor-pointer"
              >
                <ExternalLink className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[18px] font-medium leading-[1.35] text-[var(--text-heading)]">
                    {intg.name}
                  </p>
                  {intg.status === "Error" && (
                    <span className="rounded-full bg-[var(--error-10)] px-2 py-0.5 text-[11px] font-medium text-[var(--error-text)]">
                      Token expired
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-[13px] text-[var(--text-secondary)]">
                  {intg.description}
                </p>
              </div>
              <OperoToggle
                checked={intg.connected}
                onChange={() => toggleIntegration(intg.id)}
                ariaLabel={`Toggle ${intg.name}`}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add New Integration Modal (matching add_integration.png) */}
      <AnimatePresence>
        {addOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAddOpen(false)}
              className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
            />
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-[440px] rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-[18px] font-medium text-[var(--text-heading)]">
                  Add new integration
                </h3>
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-col gap-3.5">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                    Integration name
                  </label>
                  <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                    <Box className="h-4 w-4 text-[var(--text-secondary)]" />
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Input integration name"
                      className="w-full bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                    API Key
                  </label>
                  <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                    <KeyRound className="h-4 w-4 text-[var(--text-secondary)]" />
                    <input
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Input your API key"
                      className="w-full bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                    Description
                  </label>
                  <div className="rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3">
                    <textarea
                      rows={3}
                      value={desc}
                      onChange={(e) => setDesc(e.target.value.slice(0, 200))}
                      placeholder="Input a description"
                      className="w-full resize-none bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none"
                    />
                    <p className="text-right text-[11px] text-[var(--text-muted)]">
                      {desc.length}/200
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="opero-btn-secondary h-10 rounded-[10px] text-[14px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="opero-btn-primary h-10 rounded-[10px] text-[14px] font-medium cursor-pointer"
                >
                  Add integration
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Integration Added Success Modal */}
      <AnimatePresence>
        {successOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSuccessOpen(false)}
              className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative z-10 flex w-full max-w-[360px] flex-col items-center rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 text-center shadow-2xl"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success-10)] text-[var(--success)]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="text-[20px] font-medium text-[var(--text-heading)]">
                Integration Added!
              </h3>
              <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
                Your integration is authenticated and ready to use inside any workflow.
              </p>
              <button
                type="button"
                onClick={() => setSuccessOpen(false)}
                className="opero-btn-primary mt-5 h-10 w-full rounded-[10px] text-[14px] font-medium cursor-pointer"
              >
                Done
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Integration Config Inspector */}
      <AnimatePresence>
        {inspectItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInspectItem(null)}
              className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative z-10 w-full max-w-[420px] rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={inspectItem.logo}
                    alt={inspectItem.name}
                    className="h-8 w-8 object-contain"
                  />
                  <div>
                    <h3 className="text-[17px] font-medium text-[var(--text-heading)]">
                      {inspectItem.name} Settings
                    </h3>
                    <p className="text-[12px] text-[var(--text-secondary)]">
                      {inspectItem.category}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectItem(null)}
                  className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                {inspectItem.description}
              </p>
              <div className="mt-4 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 text-[13px]">
                <p className="text-[11px] uppercase tracking-wide text-[var(--text-muted)]">
                  Active Credential
                </p>
                <p className="mt-1 font-mono text-[var(--text-heading)]">
                  {inspectItem.apiKeyHint || "Not configured yet"}
                </p>
              </div>
              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    addToast("Connection Tested", `${inspectItem.name} responded in 92ms.`);
                    setInspectItem(null);
                  }}
                  className="opero-btn-primary h-10 rounded-[10px] px-4 text-[14px] font-medium cursor-pointer"
                >
                  Test Connection
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
