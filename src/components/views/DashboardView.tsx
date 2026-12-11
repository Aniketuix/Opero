"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  BarChart2,
  ClipboardList,
  FileText,
  Flag,
  History,
  Mail,
  MoreHorizontal,
  PieChart,
  Plus,
  RefreshCw,
  Route,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { CHART_SERIES } from "@/data/seed";
import {
  CardIconBox,
  OperoCheckbox,
  StatusBadge,
  TryAiButton,
} from "../ui/OperoPrimitives";

function AnimatedNumber({
  target,
  decimals = 0,
  suffix = "",
  prefix = "",
}: {
  target: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}) {
  const [val, setVal] = useState(target);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 650;
    const from = Math.max(0, target * 0.72);
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(from + (target - from) * eased);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const formatted =
    decimals > 0
      ? val.toFixed(decimals)
      : Math.round(val).toLocaleString("en-US");

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/** Smooth Catmull-Rom spline path builder for SVG area chart */
function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export function DashboardView() {
  const {
    profile,
    setAiOpen,
    openBuilderWithTemplate,
    setActiveView,
    workflows,
    integrations,
    triggeredCount,
    reconnectIntegration,
  } = useOpero();

  const [seriesKey, setSeriesKey] = useState<"All" | "CRM" | "Ecommerce">("All");
  const [seriesMenuOpen, setSeriesMenuOpen] = useState(false);
  const [activeDayIdx, setActiveDayIdx] = useState(4); // Thursday ('T') highlighted by default like Figma
  const [hoveredSegment, setHoveredSegment] = useState<"Success" | "Delayed" | "Failed" | null>(null);
  const [checkedRows, setCheckedRows] = useState<Record<string, boolean>>({
    "wf-2": true,
  });

  const activeWorkflowsCount = useMemo(() => {
    const enabledCount = workflows.filter((w) => w.enabled).length;
    return 17 + enabledCount; // 23 initially when 6 are enabled
  }, [workflows]);

  const seriesPoints = CHART_SERIES[seriesKey];
  const chartW = 540;
  const chartH = 210;

  const svgPoints = useMemo(() => {
    return seriesPoints.map((pt, idx) => ({
      x: 16 + (idx / (seriesPoints.length - 1)) * (chartW - 32),
      y: chartH - 18 - (pt.yNorm / 100) * (chartH - 34),
      ...pt,
    }));
  }, [seriesPoints]);

  const linePath = useMemo(() => buildSmoothPath(svgPoints), [svgPoints]);
  const areaPath = useMemo(() => {
    if (!linePath || svgPoints.length === 0) return "";
    const last = svgPoints[svgPoints.length - 1];
    const first = svgPoints[0];
    return `${linePath} L ${last.x.toFixed(2)} ${chartH} L ${first.x.toFixed(2)} ${chartH} Z`;
  }, [linePath, svgPoints]);

  const activePoint = svgPoints[activeDayIdx] || svgPoints[4];

  const featuredIntegrations = useMemo(() => {
    const names = ["Slack", "Notion", "Google Drive"];
    return names
      .map((name) => integrations.find((i) => i.name === name))
      .filter(Boolean);
  }, [integrations]);

  const recentWorkflows = workflows.slice(0, 4);

  const toggleRow = (id: string) => {
    setCheckedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const kpis = [
    {
      title: "Active Workflows",
      value: <AnimatedNumber target={activeWorkflowsCount} />,
      trend: "12%",
      up: true,
      delta: "+7",
      sub: "from last month",
      icon: <RefreshCw className="h-5 w-5" />,
      onClick: () => setActiveView("automations"),
    },
    {
      title: "Automation Triggered",
      value: <AnimatedNumber target={triggeredCount} />,
      trend: "12%",
      up: true,
      delta: "+107",
      sub: "from last month",
      icon: <Flag className="h-5 w-5" />,
      onClick: () => setActiveView("logs"),
    },
    {
      title: "Avg Execution Time",
      value: <AnimatedNumber target={3.4} decimals={1} suffix="s" />,
      trend: "12%",
      up: false,
      delta: "-0.5s",
      sub: "from last month",
      icon: <History className="h-5 w-5" />,
      onClick: () => setActiveView("logs"),
    },
    {
      title: "Success Rate",
      value: <AnimatedNumber target={98.5} decimals={1} suffix="%" />,
      trend: "4%",
      up: true,
      delta: "+9.6%",
      sub: "from last month",
      icon: <ShieldCheck className="h-5 w-5" />,
      onClick: () => setActiveView("logs"),
    },
  ];

  // Donut segments (circumference for r=86 is 540.35)
  const r = 84;
  const circ = 2 * Math.PI * r;
  const segments: {
    key: "Success" | "Delayed" | "Failed";
    pct: number;
    offset: number;
    color: string;
    readout: string;
  }[] = [
    { key: "Success", pct: 0.56, offset: 0.14 * circ, color: "var(--primary-solid)", readout: "96.3%" },
    { key: "Delayed", pct: 0.21, offset: -0.45 * circ, color: "#ffbe4c", readout: "2.4%" },
    { key: "Failed", pct: 0.16, offset: -0.69 * circ, color: "#808081", readout: "1.3%" },
  ];

  const activeDonutText = hoveredSegment
    ? segments.find((s) => s.key === hoveredSegment)?.readout || "96.3%"
    : "96.3%";

  return (
    <div className="flex flex-col gap-5">
      {/* Topbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-medium leading-[1.4] tracking-[-0.72px] text-[var(--text-heading)]">
            Welcome back, {profile.name} 👋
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

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:gap-5">
        {kpis.map((kpi, i) => (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            onClick={kpi.onClick}
            className="group flex cursor-pointer flex-col gap-3 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5 xl:p-4 transition-all hover:-translate-y-0.5 hover:border-[var(--text-muted)]"
          >
            <div className="flex items-center justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] xl:text-[15px] leading-[1.5] tracking-[-0.16px] text-[var(--text-secondary)]">
                  {kpi.title}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[26px] xl:text-[32px] font-medium leading-[1.25] tracking-[-0.96px] text-[var(--text-heading)]">
                    {kpi.value}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[12px] tracking-[-0.12px] ${
                      kpi.up
                        ? "bg-[var(--success-10)] text-[var(--success)]"
                        : "bg-[var(--error-10)] text-[var(--error)]"
                    }`}
                  >
                    {kpi.up ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : (
                      <TrendingDown className="h-3.5 w-3.5" />
                    )}
                    {kpi.trend}
                  </span>
                </div>
              </div>
              <CardIconBox size="lg">{kpi.icon}</CardIconBox>
            </div>

            <div className="h-px w-full bg-[var(--border-default)]" />

            <div className="flex items-center gap-2 text-[14px] tracking-[-0.14px]">
              <span className="font-normal text-[var(--text-heading)]">{kpi.delta}</span>
              <span className="flex-1 text-[var(--text-secondary)]">{kpi.sub}</span>
              <ArrowRight className="h-[18px] w-[18px] text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="flex flex-col gap-4 xl:gap-5 lg:flex-row">
        {/* Workflow Activity Trend */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12 }}
          className="flex min-w-0 flex-1 flex-col justify-between gap-3 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 min-h-[340px] xl:h-[400px]"
        >
          <div className="relative flex items-center gap-3">
            <CardIconBox>
              <BarChart2 className="h-[18px] w-[18px]" />
            </CardIconBox>
            <p className="flex-1 text-[16px] tracking-[-0.32px] text-[var(--text-heading)]">
              Workflow Activity Trend
            </p>
            <button
              type="button"
              onClick={() => setSeriesMenuOpen((o) => !o)}
              aria-label="Chart filter options"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>

            {seriesMenuOpen && (
              <div className="absolute right-0 top-10 z-20 w-40 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 shadow-lg">
                {(["All", "CRM", "Ecommerce"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setSeriesKey(k);
                      setSeriesMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-[7px] px-3 py-1.5 text-[13px] cursor-pointer ${
                      seriesKey === k
                        ? "bg-[var(--bg-muted)] font-medium text-[var(--text-heading)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <span>{k === "All" ? "All Workflows" : k}</span>
                    {seriesKey === k && <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-heading)]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Chart Body */}
          <div className="relative flex flex-1 items-stretch gap-5 pt-2">
            {/* Y-Axis */}
            <div className="flex w-7 shrink-0 flex-col justify-between pb-8 pt-2 text-right text-[13px] font-medium text-[var(--text-secondary)]">
              <span>100</span>
              <span>75</span>
              <span>50</span>
              <span>25</span>
              <span>0</span>
            </div>

            {/* Interactive SVG Spline */}
            <div className="relative flex flex-1 flex-col justify-between overflow-hidden">
              <div className="relative h-[240px] w-full">
                {/* Dashed Horizontal Gridlines */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between py-3">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <div
                      key={line}
                      className="h-px w-full border-b border-dashed border-[var(--border-default)]/80"
                    />
                  ))}
                </div>

                {/* SVG Curve + Area */}
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  preserveAspectRatio="none"
                  className="h-full w-full overflow-visible"
                >
                  <defs>
                    <linearGradient id="operoAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary-solid)" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="var(--primary-solid)" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  <motion.path
                    key={`area-${seriesKey}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    d={areaPath}
                    fill="url(#operoAreaGrad)"
                  />

                  <motion.path
                    key={`line-${seriesKey}`}
                    initial={{ pathLength: 0.05, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.0, ease: [0.32, 0, 0.4, 1] }}
                    d={linePath}
                    fill="none"
                    stroke="var(--primary-solid)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Active Indicative Line + Floating Tooltip */}
                {activePoint && (
                  <motion.div
                    animate={{
                      left: `${(activePoint.x / chartW) * 100}%`,
                    }}
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="pointer-events-none absolute bottom-0 top-0 -translate-x-1/2"
                  >
                    {/* Vertical Stem */}
                    <div
                      style={{ top: `${(activePoint.y / chartH) * 100}%` }}
                      className="absolute bottom-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-[var(--text-heading)]"
                    />
                    {/* Active Dot with subtle pulse */}
                    <div
                      style={{ top: `${(activePoint.y / chartH) * 100}%` }}
                      className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
                    >
                      <motion.span
                        animate={{ scale: [1, 1.9, 1], opacity: [0.45, 0, 0.45] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute inset-0 rounded-full bg-[var(--text-heading)]"
                      />
                      <span className="relative block h-3.5 w-3.5 rounded-full border-[3px] border-[var(--bg-surface)] bg-[var(--text-heading)] shadow-md" />
                    </div>
                    {/* Tooltip Card */}
                    <div
                      style={{
                        top: `calc(${(activePoint.y / chartH) * 100}% - 76px)`,
                      }}
                      className="absolute left-1/2 -translate-x-1/2 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 shadow-[0px_4px_14px_rgba(16,24,40,0.08)]"
                    >
                      <p className="text-[12px] text-[var(--text-secondary)]">
                        {activePoint.label}
                      </p>
                      <div className="mt-0.5 flex items-center gap-3 whitespace-nowrap">
                        <span className="flex items-center gap-1.5 text-[15px] font-medium text-[var(--text-heading)]">
                          <span className="h-3.5 w-3.5 rounded-[3px] bg-[var(--primary-solid)]" />
                          {activePoint.value}
                        </span>
                        <span className="flex items-center gap-1 text-[12px] font-medium text-[var(--success)]">
                          <TrendingUp className="h-3.5 w-3.5" />
                          {activePoint.delta}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Invisible Hit Targets for Scrubbing */}
                <div className="absolute inset-0 grid grid-cols-7">
                  {svgPoints.map((pt, idx) => (
                    <button
                      key={`${pt.day}-${idx}`}
                      type="button"
                      onMouseEnter={() => setActiveDayIdx(idx)}
                      onClick={() => setActiveDayIdx(idx)}
                      aria-label={`Inspect ${pt.day} (${pt.value})`}
                      className="h-full w-full cursor-pointer focus:outline-none"
                    />
                  ))}
                </div>
              </div>

              {/* X-Labels */}
              <div className="grid grid-cols-7 gap-2 pt-1">
                {svgPoints.map((pt, idx) => {
                  const selected = idx === activeDayIdx;
                  return (
                    <button
                      key={`${pt.day}-${idx}`}
                      type="button"
                      onClick={() => setActiveDayIdx(idx)}
                      className={`flex h-8 items-center justify-center rounded-[10px] text-[14px] transition-colors cursor-pointer ${
                        selected
                          ? "bg-[var(--primary-10)] font-medium text-[var(--text-heading)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-heading)]"
                      }`}
                    >
                      {pt.day}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Execution Health Donut */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18 }}
          className="flex w-full shrink-0 flex-col justify-between gap-3 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 lg:w-[325px] xl:h-[400px] xl:w-[390px]"
        >
          <div className="flex items-center gap-3">
            <CardIconBox>
              <PieChart className="h-[18px] w-[18px]" />
            </CardIconBox>
            <p className="flex-1 text-[16px] tracking-[-0.32px] text-[var(--text-heading)]">
              Execution Health
            </p>
            <button
              type="button"
              onClick={() => setActiveView("logs")}
              aria-label="View execution logs"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          {/* Donut Ring */}
          <div className="relative mx-auto flex h-[220px] w-[220px] items-center justify-center">
            <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
              {segments.map((seg, idx) => {
                const dash = seg.pct * circ;
                const isActive = hoveredSegment === seg.key;
                return (
                  <motion.circle
                    key={seg.key}
                    cx="110"
                    cy="110"
                    r={r}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isActive ? 29 : 25}
                    strokeLinecap="round"
                    strokeDashoffset={seg.offset}
                    initial={{ strokeDasharray: `0 ${circ}`, opacity: 0.25 }}
                    animate={{ strokeDasharray: `${dash} ${circ}`, opacity: 1 }}
                    transition={{
                      strokeDasharray: { duration: 0.75, delay: 0.1 + idx * 0.12, ease: [0.22, 1, 0.36, 1] },
                      opacity: { duration: 0.35, delay: 0.1 + idx * 0.1 },
                    }}
                    onMouseEnter={() => setHoveredSegment(seg.key)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    className="cursor-pointer transition-all duration-200"
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1">
              <span className="text-[32px] font-medium leading-[1.2] tracking-[-0.64px] text-[var(--text-heading)]">
                {activeDonutText}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--success-10)] px-2.5 py-0.5 text-[12px] text-[var(--success)]">
                <TrendingUp className="h-3.5 w-3.5" />
                {hoveredSegment || "12%"}
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Success" as const, color: "bg-[var(--primary-solid)]" },
              { label: "Delayed" as const, color: "bg-[#ffbe4c]" },
              { label: "Failed" as const, color: "bg-[#808081]" },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onMouseEnter={() => setHoveredSegment(item.label)}
                onMouseLeave={() => setHoveredSegment(null)}
                className="flex items-center justify-center gap-2 rounded-lg py-1 text-[14px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
              >
                <span className={`h-3.5 w-3.5 rounded-[4px] ${item.color}`} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="h-px w-full bg-[var(--border-default)]" />
          <p className="text-[13px] tracking-[-0.14px] text-[var(--text-secondary)]">
            Health is calculated based on the past 7 days execution
          </p>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="flex flex-col gap-4 xl:gap-5 lg:flex-row">
        {/* Integration Status */}
        <div className="flex w-full shrink-0 flex-col gap-3 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 lg:w-[325px] xl:w-[390px]">
          <div className="flex items-center gap-3">
            <CardIconBox>
              <PieChart className="h-[18px] w-[18px]" />
            </CardIconBox>
            <p className="flex-1 text-[16px] tracking-[-0.32px] text-[var(--text-heading)]">
              Integration Status
            </p>
            <button
              type="button"
              onClick={() => setActiveView("integrations")}
              aria-label="Open all integrations"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {featuredIntegrations.map((intg) => {
              if (!intg) return null;
              return (
                <div
                  key={intg.id}
                  onClick={() =>
                    intg.status === "Error"
                      ? reconnectIntegration(intg.id)
                      : setActiveView("integrations")
                  }
                  title={
                    intg.status === "Error"
                      ? "Click to reconnect OAuth"
                      : "Manage integration"
                  }
                  className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 transition-colors hover:border-[var(--border-default)] hover:bg-[var(--bg-subtle)]"
                >
                  <img
                    src={intg.logo}
                    alt={intg.name}
                    className="h-7 w-7 shrink-0 object-contain"
                  />
                  <span className="flex-1 text-[15px] font-medium text-[var(--text-heading)]">
                    {intg.name}
                  </span>
                  <StatusBadge status={intg.status} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Workflows Table */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center gap-3">
            <CardIconBox>
              <ClipboardList className="h-[18px] w-[18px]" />
            </CardIconBox>
            <p className="flex-1 text-[16px] tracking-[-0.32px] text-[var(--text-heading)]">
              Recent Workflows
            </p>
            <button
              type="button"
              onClick={() => setActiveView("automations")}
              aria-label="View all workflows"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          <div className="overflow-x-auto rounded-[12px] border border-[var(--border-default)]">
            <table className="w-full min-w-[540px] border-collapse text-left">
              <thead>
                <tr className="h-8 border-b border-[var(--border-default)] bg-[var(--bg-muted)] text-[13px] text-[var(--text-secondary)]">
                  <th className="w-10 px-3 py-1.5">
                    <OperoCheckbox
                      checked={
                        recentWorkflows.length > 0 &&
                        recentWorkflows.every((r) => checkedRows[r.id])
                      }
                      onChange={() => {
                        const allChecked = recentWorkflows.every((r) => checkedRows[r.id]);
                        const next: Record<string, boolean> = {};
                        recentWorkflows.forEach((r) => {
                          next[r.id] = !allChecked;
                        });
                        setCheckedRows(next);
                      }}
                    />
                  </th>
                  <th className="px-3 py-1.5 font-normal">Name</th>
                  <th className="px-3 py-1.5 font-normal">Triggered at</th>
                  <th className="px-3 py-1.5 font-normal">Status</th>
                  <th className="px-3 py-1.5 font-normal">Duration</th>
                </tr>
              </thead>
              <tbody>
                {recentWorkflows.map((wf) => {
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
                          onChange={() => toggleRow(wf.id)}
                        />
                      </td>
                      <td className="px-3">
                        <div className="flex items-center gap-2 text-[14px] text-[var(--text-heading)]">
                          {wf.icon === "file" ? (
                            <FileText className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                          ) : wf.icon === "mail" ? (
                            <Mail className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                          ) : (
                            <Route className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                          )}
                          <span className="truncate max-w-[190px]">{wf.name}</span>
                        </div>
                      </td>
                      <td className="px-3 text-[14px] text-[var(--text-heading)] whitespace-nowrap">
                        {wf.triggeredAt}
                      </td>
                      <td className="px-3">
                        <StatusBadge status={wf.status} />
                      </td>
                      <td className="px-3 text-[14px] text-[var(--text-heading)] whitespace-nowrap">
                        {wf.duration}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
