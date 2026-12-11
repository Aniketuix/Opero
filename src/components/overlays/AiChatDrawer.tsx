"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  GitBranch,
  Image as ImageIcon,
  Link2,
  Mic,
  Route,
  ScanLine,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function AiChatDrawer() {
  const {
    aiOpen,
    setAiOpen,
    openBuilderWithTemplate,
    reconnectIntegration,
    setActiveView,
    addToast,
  } = useOpero();

  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing]);

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setPrompt("");
    setTyping(true);

    setTimeout(() => {
      const lower = trimmed.toLowerCase();
      let reply =
        "I drafted a 5-step automation blueprint connecting your trigger to Slack, Notion, and Google Analytics with automatic retry logic.";
      let actionLabel = "Open in Workflow Builder";
      let onAction = () => {
        setAiOpen(false);
        openBuilderWithTemplate("Zap");
      };

      if (lower.includes("anomaly") || lower.includes("error") || lower.includes("drive")) {
        reply =
          "Anomaly detected: Google Drive OAuth token expired 1 hour ago, causing 3 failed runs in 'Transaction Verification Automation'. Restoring the connection will recover queued tasks.";
        actionLabel = "Reconnect Google Drive Now";
        onAction = () => {
          reconnectIntegration("google-drive");
          setAiOpen(false);
          setActiveView("integrations");
        };
      } else if (lower.includes("optimiz") || lower.includes("speed") || lower.includes("latency")) {
        reply =
          "Smart Optimization report: Batching Notion page updates and caching Slack channel lookups can reduce average execution time from 3.4s down to 1.8s (-47%).";
        actionLabel = "Inspect Execution Logs";
        onAction = () => {
          setAiOpen(false);
          setActiveView("logs");
        };
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: reply,
          actionLabel,
          onAction,
        },
      ]);
      setTyping(false);
    }, 750);
  };

  return (
    <AnimatePresence>
      {aiOpen && (
        <div className="fixed inset-0 z-50 flex justify-end p-2.5 sm:p-3">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setAiOpen(false)}
            className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
          />

          <motion.div
            initial={{ x: 64, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 64, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.3, 0, 0.4, 1] }}
            className="relative z-10 flex h-full w-full max-w-[710px] flex-col gap-5 rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-[0px_8px_24px_rgba(16,24,40,0.16)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-medium tracking-[-0.4px] text-[var(--text-heading)]">
                Flowaxon AI
              </h2>
              <button
                type="button"
                onClick={() => setAiOpen(false)}
                aria-label="Close Flowaxon AI"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-heading)] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Main Container */}
            <div className="flex min-h-0 flex-1 flex-col justify-between rounded-[12px] border border-[var(--border-default)] p-5">
              {messages.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-6 py-4">
                  {/* Glowing AI Cube */}
                  <motion.div
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="relative flex h-[100px] w-[100px] items-center justify-center overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-[var(--shadow-depth-outer)]"
                  >
                    <img
                      src="/assets/brand/bokeh-1.png"
                      alt=""
                      className="pointer-events-none absolute -bottom-16 -left-10 h-[140px] w-[140px] rotate-90 object-cover opacity-85"
                    />
                    <img
                      src="/assets/brand/bokeh-1.png"
                      alt=""
                      className="pointer-events-none absolute -top-8 left-4 h-[140px] w-[140px] object-cover opacity-85"
                    />
                    <div className="relative z-10 flex h-full w-full items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur-2xl dark:bg-[#14151d]/90">
                      <svg viewBox="0 0 24 24" className="h-11 w-11 fill-[var(--text-heading)]" aria-hidden="true">
                        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
                      </svg>
                    </div>
                  </motion.div>

                  <div className="text-center">
                    <h3 className="text-[32px] font-medium leading-[1.35] tracking-[-0.64px] text-[var(--text-heading)]">
                      Hi, There 👋
                    </h3>
                    <p className="mt-1 text-[16px] leading-[1.6] text-[var(--text-secondary)]">
                      Choose a prompt below or write your own
                      <br />
                      to start chatting with Flowaxon AI
                    </p>
                  </div>
                </div>
              ) : (
                <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto pr-1 py-2">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-[14px] px-4 py-3 text-[14px] leading-[1.6] ${
                          msg.role === "user"
                            ? "opero-btn-primary"
                            : "border border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-heading)]"
                        }`}
                      >
                        <p>{msg.text}</p>
                        {msg.actionLabel && msg.onAction && (
                          <button
                            type="button"
                            onClick={msg.onAction}
                            className="mt-3 inline-flex items-center gap-2 rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--text-heading)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>{msg.actionLabel}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {typing && (
                    <div className="flex items-center gap-2 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-4 py-3 w-fit text-[13px] text-[var(--text-secondary)]">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--text-secondary)]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--text-secondary)] [animation-delay:0.15s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--text-secondary)] [animation-delay:0.3s]" />
                      <span className="ml-1">Flowaxon AI is thinking...</span>
                    </div>
                  )}
                </div>
              )}

              {/* 3 Prompt Cards */}
              <div className="mt-4 flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() =>
                      sendPrompt("Build an AI workflow to route CRM leads to Slack and Notion")
                    }
                    className="group flex flex-col justify-between gap-3 rounded-[12px] border border-[#2c2c2d] bg-[#2c2c2d] p-4 text-left text-white transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[8px] border border-[#36394a] bg-white text-[#131313] shadow-sm">
                        <Route className="h-5 w-5" />
                      </div>
                      <p className="text-[16px] font-normal leading-[1.45] text-white">
                        AI Workflow Assistant
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[13px] text-white/90">
                      <span>Try now</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      sendPrompt("Run smart optimization on my active workflows to reduce latency")
                    }
                    className="group flex flex-col justify-between gap-3 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 text-left transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-heading)] shadow-[var(--shadow-icon)]">
                        <GitBranch className="h-5 w-5" />
                      </div>
                      <p className="text-[16px] font-normal leading-[1.45] text-[var(--text-heading)]">
                        Smart Optimization
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[13px] text-[var(--text-secondary)]">
                      <span>Try now</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      sendPrompt("Check anomaly detection across failed Google Drive and Slack runs")
                    }
                    className="group flex flex-col justify-between gap-3 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 text-left transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-heading)] shadow-[var(--shadow-icon)]">
                        <ScanLine className="h-5 w-5" />
                      </div>
                      <p className="text-[16px] font-normal leading-[1.45] text-[var(--text-heading)]">
                        Anomaly Detection
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[13px] text-[var(--text-secondary)]">
                      <span>Try now</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                </div>

                {/* Input Box */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendPrompt(prompt);
                  }}
                  className="flex h-[148px] flex-col justify-between rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                >
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value.slice(0, 200))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendPrompt(prompt);
                      }
                    }}
                    placeholder="Ask anything..."
                    className="w-full flex-1 resize-none bg-transparent text-[15px] text-[var(--text-heading)] placeholder:text-[var(--text-secondary)] focus:outline-none"
                  />
                  <div className="flex items-end justify-between gap-3">
                    <div className="flex flex-col gap-2">
                      <span className="text-[12px] font-light text-[var(--text-secondary)]">
                        {prompt.length}/200
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => addToast("Attachment Ready", "Drop a workflow JSON or screenshot.", "info")}
                          aria-label="Attach image"
                          className="opero-btn-secondary flex h-10 w-10 items-center justify-center rounded-[10px] cursor-pointer"
                        >
                          <ImageIcon className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPrompt("Connect webhook https://api.opero.io/leads to Slack")
                          }
                          aria-label="Attach link"
                          className="opero-btn-secondary flex h-10 w-10 items-center justify-center rounded-[10px] cursor-pointer"
                        >
                          <Link2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setPrompt("Optimize my Order Confirmation Email workflow speed")
                        }
                        aria-label="Voice prompt"
                        className="opero-btn-secondary flex h-10 w-10 items-center justify-center rounded-[10px] cursor-pointer"
                      >
                        <Mic className="h-4 w-4" />
                      </button>
                      <button
                        type="submit"
                        disabled={!prompt.trim() || typing}
                        className="opero-btn-primary flex h-10 items-center gap-2 rounded-[10px] px-4 text-[14px] font-medium disabled:opacity-50 cursor-pointer"
                      >
                        <span>Send</span>
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
