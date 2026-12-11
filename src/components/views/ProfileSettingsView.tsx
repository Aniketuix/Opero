"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  Globe,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Moon,
  Pencil,
  Settings,
  Trash2,
  User,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { OperoToggle, TryAiButton } from "../ui/OperoPrimitives";

export function ProfileView() {
  const { profile, updateProfile, setAiOpen, setActiveView, setAuthMode, addToast } =
    useOpero();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [language, setLanguage] = useState(profile.language);
  const [region, setRegion] = useState(profile.region);
  const [avatar, setAvatar] = useState<string | null>(profile.avatar);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleSave = () => {
    updateProfile({ name, email, language, region, avatar });
    setEditing(false);
  };

  const handleCancel = () => {
    setName(profile.name);
    setEmail(profile.email);
    setLanguage(profile.language);
    setRegion(profile.region);
    setAvatar(profile.avatar);
    setEditing(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-medium leading-[1.4] tracking-[-0.72px] text-[var(--text-heading)]">
            Profile
          </h1>
          <p className="mt-1 text-[14px] leading-[1.55] tracking-[-0.14px] text-[var(--text-secondary)]">
            Here’s a quick summary of your automation workflows today.
          </p>
        </div>
        <TryAiButton onClick={() => setAiOpen(true)} />
      </div>

      <div className="flex flex-col gap-6 rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
        {/* Data Profile Section */}
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="w-full shrink-0 lg:w-[220px]">
            <h2 className="text-[17px] font-medium text-[var(--text-heading)]">
              Data Profile
            </h2>
            <p className="mt-1 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
              Your personal information and account security settings.
            </p>
          </div>

          <div className="flex flex-1 flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mb-2 text-[13px] font-medium text-[var(--text-heading)]">
                  Avatar
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 overflow-hidden rounded-full bg-[var(--bg-muted)] ring-1 ring-[var(--border-default)]">
                    {avatar ? (
                      <img src={avatar} alt={name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[16px] font-medium text-[var(--text-secondary)]">
                        {name
                          .split(" ")
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                    )}
                  </div>

                  {editing && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAvatar(null)}
                        className="flex h-9 items-center gap-1.5 rounded-[9px] bg-[var(--error-10)] px-3 text-[13px] font-medium text-[var(--error-text)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove photo</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAvatar(
                            avatar === "/assets/avatars/jordan.png"
                              ? "/assets/avatars/member-1.png"
                              : "/assets/avatars/jordan.png"
                          )
                        }
                        className="opero-btn-secondary flex h-9 items-center gap-1.5 rounded-[9px] px-3 text-[13px] font-medium cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Change</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {!editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="opero-btn-primary flex h-10 items-center gap-2 rounded-[10px] px-4 text-[14px] font-medium cursor-pointer"
                >
                  <Settings className="h-4 w-4" />
                  <span>Edit profile</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                  Full name
                </label>
                <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                  <User className="h-4 w-4 text-[var(--text-secondary)]" />
                  <input
                    disabled={!editing}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none disabled:opacity-90"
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
                    disabled={!editing}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none disabled:opacity-90"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                Password
              </label>
              <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                <Lock className="h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  disabled={!editing}
                  type="password"
                  defaultValue="password123"
                  className="w-full bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none disabled:opacity-90"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="h-px bg-[var(--border-default)]" />

        {/* Language & Region */}
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="w-full shrink-0 lg:w-[220px]">
            <h2 className="text-[17px] font-medium text-[var(--text-heading)]">
              Language & Region
            </h2>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              Customize your language and region.
            </p>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                Language
              </label>
              <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                <Globe className="h-4 w-4 text-[var(--text-secondary)]" />
                <select
                  disabled={!editing}
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none"
                >
                  <option>English</option>
                  <option>Indonesian</option>
                  <option>Japanese</option>
                  <option>German</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-heading)]">
                Timezone
              </label>
              <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                <MapPin className="h-4 w-4 text-[var(--text-secondary)]" />
                <select
                  disabled={!editing}
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full bg-transparent text-[14px] text-[var(--text-heading)] focus:outline-none"
                >
                  <option>Asia / Bandung</option>
                  <option>America / Los_Angeles</option>
                  <option>Europe / London</option>
                  <option>Asia / Tokyo</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="h-px bg-[var(--border-default)]" />

        {/* Danger Zone */}
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
            <div className="w-full shrink-0 lg:w-[220px]">
              <h2 className="text-[17px] font-medium text-[var(--text-heading)]">
                Danger zone
              </h2>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Proceed with caution.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="flex h-10 items-center gap-2 rounded-[10px] bg-[var(--error-10)] px-4 text-[14px] font-medium text-[var(--error-text)] hover:brightness-95 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete account</span>
            </button>
          </div>

          {editing && (
            <div className="flex items-center gap-3 self-end">
              <button
                type="button"
                onClick={handleCancel}
                className="opero-btn-secondary h-10 min-w-[120px] rounded-[10px] px-4 text-[14px] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="opero-btn-primary h-10 min-w-[120px] rounded-[10px] px-4 text-[14px] font-medium cursor-pointer"
              >
                Save
              </button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {deleteOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteOpen(false)}
              className="fixed inset-0 bg-[#1b1b1b]/50 backdrop-blur-[2.5px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-[380px] rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 text-center shadow-2xl"
            >
              <h3 className="text-[19px] font-medium text-[var(--text-heading)]">
                Delete workspace account?
              </h3>
              <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
                Demo safeguard: this will redirect to Sign In without erasing portfolio data.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteOpen(false)}
                  className="opero-btn-secondary h-10 rounded-[10px] text-[14px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteOpen(false);
                    setAuthMode("signin");
                    setActiveView("auth");
                    addToast("Demo Reset", "Viewing Sign In screen.", "info");
                  }}
                  className="h-10 rounded-[10px] bg-[var(--error)] text-[14px] font-medium text-white cursor-pointer"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SettingsView() {
  const { darkMode, toggleDarkMode, setAiOpen, addToast } = useOpero();
  const [autoRetry, setAutoRetry] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [webhookSigning, setWebhookSigning] = useState(true);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-medium leading-[1.4] tracking-[-0.72px] text-[var(--text-heading)]">
            Settings
          </h1>
          <p className="mt-1 text-[14px] leading-[1.55] tracking-[-0.14px] text-[var(--text-secondary)]">
            Configure workspace preferences, appearance, and webhook security.
          </p>
        </div>
        <TryAiButton onClick={() => setAiOpen(true)} />
      </div>

      <div className="flex flex-col gap-4 rounded-[14px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        {[
          {
            icon: <Moon className="h-5 w-5" />,
            title: "Dark Mode Theme",
            desc: "Switch between Flowaxon crisp Light and obsidian Dark themes.",
            checked: darkMode,
            onChange: toggleDarkMode,
          },
          {
            icon: <Bell className="h-5 w-5" />,
            title: "Failure Email Alerts",
            desc: "Send instant alerts when an integration token expires or fails.",
            checked: emailAlerts,
            onChange: () => {
              setEmailAlerts((v) => !v);
              addToast("Preference Saved", "Alert settings updated.", "info");
            },
          },
          {
            icon: <KeyRound className="h-5 w-5" />,
            title: "HMAC Webhook Signing",
            desc: "Sign outgoing HTTP workflow payloads with SHA-256 verification headers.",
            checked: webhookSigning,
            onChange: () => {
              setWebhookSigning((v) => !v);
              addToast("Security Updated", "Webhook signing preference saved.");
            },
          },
          {
            icon: <Settings className="h-5 w-5" />,
            title: "Automatic Exponential Retry",
            desc: "Retry failed automation steps up to 3 times before marking as Failed.",
            checked: autoRetry,
            onChange: () => {
              setAutoRetry((v) => !v);
              addToast("Retry Policy Updated", "Workflow retry configuration saved.");
            },
          },
        ].map((item) => (
          <div
            key={item.title}
            className="flex items-center justify-between gap-4 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-heading)]">
                {item.icon}
              </div>
              <div>
                <p className="text-[15px] font-medium text-[var(--text-heading)]">
                  {item.title}
                </p>
                <p className="text-[13px] text-[var(--text-secondary)]">{item.desc}</p>
              </div>
            </div>
            <OperoToggle checked={item.checked} onChange={item.onChange} />
          </div>
        ))}
      </div>
    </div>
  );
}
