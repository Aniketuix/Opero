"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { TryAiButton } from "../ui/OperoPrimitives";

export function PricingView() {
  const { currentPlan, setCurrentPlan, setAiOpen, addToast } = useOpero();
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  const plans = [
    {
      name: "Starter" as const,
      desc: "Perfect for individuals or small teams just starting.",
      monthly: 12,
      yearly: 8,
      features: ["5 Workflows", "3 Integrations", "1,000 Runs", "Basic Support"],
      recommended: false,
    },
    {
      name: "Pro" as const,
      desc: "Advanced features for growing automation needs.",
      monthly: 29,
      yearly: 20,
      features: ["Unlimited Workflows", "10 Integrations", "10,000 Runs", "Priority Support"],
      recommended: true,
    },
    {
      name: "Enterprise" as const,
      desc: "Custom solutions for large-scale automation.",
      monthly: 59,
      yearly: 41,
      features: [
        "Unlimited Everything",
        "Dedicated Manager",
        "SLA",
        "Onboarding & Enterprise API",
      ],
      recommended: false,
    },
  ];

  const handleSelectPlan = (planName: "Starter" | "Pro" | "Enterprise") => {
    setCurrentPlan(planName);
    addToast("Plan Updated", `You are now on the ${planName} (${billing}) plan.`);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Topbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-medium leading-[1.4] tracking-[-0.72px] text-[var(--text-heading)]">
            Pricing
          </h1>
          <p className="mt-1 text-[14px] leading-[1.55] tracking-[-0.14px] text-[var(--text-secondary)]">
            Here’s a quick summary of your automation workflows today.
          </p>
        </div>
        <TryAiButton onClick={() => setAiOpen(true)} />
      </div>

      {/* Billing Cycle Switcher */}
      <div className="inline-flex w-fit items-center gap-1 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1">
        <button
          type="button"
          onClick={() => setBilling("monthly")}
          className={`rounded-[9px] px-4 py-2 text-[14px] font-medium transition-all cursor-pointer ${
            billing === "monthly"
              ? "opero-btn-primary"
              : "text-[var(--text-heading)] hover:bg-[var(--bg-muted)]"
          }`}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => setBilling("yearly")}
          className={`flex items-center gap-2 rounded-[9px] px-4 py-2 text-[14px] font-medium transition-all cursor-pointer ${
            billing === "yearly"
              ? "opero-btn-primary"
              : "text-[var(--text-heading)] hover:bg-[var(--bg-muted)]"
          }`}
        >
          <span>Yearly</span>
          <span className="rounded-full bg-[var(--success-10)] px-2.5 py-0.5 text-[12px] font-medium text-[var(--success-text)]">
            30% Off
          </span>
        </button>
      </div>

      {/* 3 Pricing Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-start">
        {plans.map((plan, idx) => {
          const price = billing === "monthly" ? plan.monthly : plan.yearly;
          const isCurrent = currentPlan === plan.name;

          const cardInner = (
            <div className="relative z-10 flex flex-col gap-5 rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-[22px] font-medium text-[var(--text-heading)]">
                    {plan.name}
                  </h2>
                  {plan.recommended && (
                    <span className="rounded-full bg-[var(--warning-10)] px-2.5 py-0.5 text-[12px] font-medium text-[var(--warning-text)]">
                      Recommended
                    </span>
                  )}
                </div>
                <p className="mt-1.5 min-h-[42px] text-[14px] leading-[1.5] text-[var(--text-secondary)]">
                  {plan.desc}
                </p>
              </div>

              <div className="flex items-baseline gap-1.5">
                <motion.span
                  key={`${plan.name}-${billing}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[40px] font-medium leading-none tracking-[-1px] text-[var(--text-heading)]"
                >
                  ${price}
                </motion.span>
                <span className="text-[14px] text-[var(--text-secondary)]">/ month</span>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan(plan.name)}
                className={`h-11 w-full rounded-[10px] text-[14px] font-medium cursor-pointer ${
                  plan.recommended ? "opero-btn-primary" : "opero-btn-secondary text-[var(--text-heading)]"
                }`}
              >
                {isCurrent ? "Current Plan" : "Get Started"}
              </button>

              <div className="flex flex-col gap-3 pt-1">
                <p className="text-[13px] text-[var(--text-secondary)]">Includes :</p>
                {plan.features.map((feat) => (
                  <div key={feat} className="flex items-center gap-2.5 text-[14px] text-[var(--text-heading)]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          );

          if (plan.recommended) {
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.28, delay: idx * 0.06 }}
                className="relative overflow-hidden rounded-[20px] bg-[var(--bg-muted)] p-2 shadow-[var(--shadow-depth-outer)]"
              >
                <motion.img
                  src="/assets/brand/bokeh-1.png"
                  alt=""
                  animate={{ x: [0, -8, 0], y: [0, 8, 0], scale: [1, 1.06, 1] }}
                  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 object-cover opacity-85"
                />
                <motion.img
                  src="/assets/brand/bokeh-2.png"
                  alt=""
                  animate={{ x: [0, 8, 0], y: [0, -8, 0], scale: [1, 1.06, 1] }}
                  transition={{ duration: 9.5, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 object-cover opacity-85"
                />
                {cardInner}
              </motion.div>
            );
          }

          return (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.06 }}
            >
              {cardInner}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
