"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Box,
  CheckCircle2,
  Clock,
  Mail,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { TeamMember } from "@/types/opero";
import { OperoCheckbox, StatusBadge, TryAiButton } from "../ui/OperoPrimitives";

const AVATAR_CHOICES = [
  "/assets/avatars/jordan.png",
  "/assets/avatars/member-1.png",
  "/assets/avatars/member-2.png",
  "/assets/avatars/member-3.png",
  "/assets/avatars/member-4.png",
];

export function TeamAccessView() {
  const { team, inviteMember, updateMemberRole, removeMember, setAiOpen } = useOpero();

  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [menuId, setMenuId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamMember["role"]>("Admin");
  const [avatarIdx, setAvatarIdx] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    inviteMember(name.trim(), email.trim(), role, AVATAR_CHOICES[avatarIdx]);
    setAddOpen(false);
    setSuccessOpen(true);
    setName("");
    setEmail("");
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Topbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-medium leading-[1.4] tracking-[-0.72px] text-[var(--text-heading)]">
            Team Access
          </h1>
          <p className="mt-1 text-[14px] leading-[1.55] tracking-[-0.14px] text-[var(--text-secondary)]">
            Here’s a quick summary of your automation workflows today.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="opero-btn-primary flex h-[42px] items-center gap-2 rounded-[10px] px-4 text-[14px] font-medium cursor-pointer"
          >
            <Plus className="h-[18px] w-[18px]" />
            <span>Invite Member</span>
          </button>
          <TryAiButton onClick={() => setAiOpen(true)} />
        </div>
      </div>

      {/* Member Cards */}
      <div className="flex flex-col gap-3">
        {team.map((member, idx) => (
          <motion.div
            key={member.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: idx * 0.04 }}
            className="flex flex-wrap items-center gap-4 rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3.5 transition-colors hover:border-[var(--text-muted)]"
          >
            <OperoCheckbox
              checked={!!checked[member.id]}
              onChange={() =>
                setChecked((p) => ({ ...p, [member.id]: !p[member.id] }))
              }
            />

            {member.avatar ? (
              <img
                src={member.avatar}
                alt={member.name}
                className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-[var(--border-default)]"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFE4B5] text-[14px] font-semibold text-[#A77B2E]">
                {member.initials || "UG"}
              </div>
            )}

            <div className="min-w-[180px] flex-1">
              <p className="text-[15px] font-medium text-[var(--text-heading)]">
                {member.name}
              </p>
              <p className="text-[13px] text-[var(--text-secondary)]">{member.email}</p>
            </div>

            <div className="flex items-center gap-4">
              {member.status === "Invitation pending" && (
                <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--warning-text)]">
                  <Clock className="h-4 w-4" />
                  <span>Invitation pending</span>
                </span>
              )}

              <StatusBadge status={member.role} tone="success" />

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuId((c) => (c === member.id ? null : member.id))}
                  aria-label={`Manage ${member.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>

                {menuId === member.id && (
                  <div className="absolute right-0 top-9 z-30 w-44 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 shadow-xl">
                    {(["Admin", "Editor", "Viewer"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          updateMemberRole(member.id, r);
                          setMenuId(null);
                        }}
                        className="flex w-full items-center justify-between rounded-[7px] px-3 py-1.5 text-[13px] text-[var(--text-heading)] hover:bg-[var(--bg-muted)] cursor-pointer"
                      >
                        <span>Set as {r}</span>
                        {member.role === r && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
                        )}
                      </button>
                    ))}
                    {member.role !== "Owner" && (
                      <>
                        <div className="my-1 h-px bg-[var(--border-default)]" />
                        <button
                          type="button"
                          onClick={() => {
                            removeMember(member.id);
                            setMenuId(null);
                          }}
                          className="flex w-full items-center gap-2 rounded-[7px] px-3 py-1.5 text-[13px] text-[var(--error)] hover:bg-[var(--error-10)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove member</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Member Modal (matching add_member.png) */}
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
              className="relative z-10 w-full max-w-[420px] rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-[18px] font-medium text-[var(--text-heading)]">
                  Add member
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
                  <label className="mb-2 block text-[13px] font-medium text-[var(--text-heading)]">
                    Avatar
                  </label>
                  <div className="flex items-center gap-3">
                    <img
                      src={AVATAR_CHOICES[avatarIdx]}
                      alt="Selected avatar"
                      className="h-12 w-12 rounded-full object-cover ring-1 ring-[var(--border-default)]"
                    />
                    <button
                      type="button"
                      onClick={() => setAvatarIdx((i) => (i + 1) % AVATAR_CHOICES.length)}
                      className="opero-btn-secondary flex h-9 items-center gap-1.5 rounded-[9px] px-3 text-[13px] font-medium cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Change</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                    Full name
                  </label>
                  <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                    <User className="h-4 w-4 text-[var(--text-secondary)]" />
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                    Email
                  </label>
                  <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                    <Mail className="h-4 w-4 text-[var(--text-secondary)]" />
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@opero.io"
                      className="w-full bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                    Access
                  </label>
                  <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                    <Box className="h-4 w-4 text-[var(--text-secondary)]" />
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as TeamMember["role"])}
                      className="w-full bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none cursor-pointer"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Editor">Editor</option>
                      <option value="Viewer">Viewer</option>
                    </select>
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
                  Add member
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Invite Sent Modal */}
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
                Member Invited!
              </h3>
              <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
                An invitation email has been dispatched to join your Opero workspace.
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
    </div>
  );
}
