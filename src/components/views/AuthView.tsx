"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { useOpero } from "@/context/OperoContext";
import { OperoCheckbox } from "../ui/OperoPrimitives";

export function AuthView() {
  const {
    authMode,
    setAuthMode,
    signInDemo,
    darkMode,
    toggleDarkMode,
    updateProfile,
    addToast,
  } = useOpero();

  const [email, setEmail] = useState("fajar@gmail.com");
  const [password, setPassword] = useState("opero-demo-2026");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [fullName, setFullName] = useState("Jordan Lee");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // 6-digit OTP matching Figma Forgot Reset ("1 7 5 - - -")
  const [otp, setOtp] = useState<string[]>(["1", "7", "5", "", "", ""]);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [previewStep, setPreviewStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPreviewStep((s) => (s + 1) % 3);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || password.length < 4) {
      setErrorMsg("Invalid email or password. Please enter valid credentials.");
      return;
    }
    setErrorMsg("");
    if (authMode === "signup" && fullName.trim()) {
      updateProfile({ name: fullName.trim(), email: email.trim() });
    }
    signInDemo();
    addToast("Welcome back, " + (authMode === "signup" ? fullName : "Jordan Lee"), "Signed in to Opero workspace.");
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = clean;
    setOtp(next);
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleConfirmOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const filled = otp.every((d) => d !== "");
    if (!filled) {
      setErrorMsg("Please enter all 6 digits of the verification code.");
      return;
    }
    setErrorMsg("");
    setAuthMode("new-password");
  };

  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }
    setErrorMsg("");
    setAuthMode("success");
  };

  return (
    <div className="relative flex min-h-screen w-full bg-[var(--bg-surface)]">
      {/* Top-left subtle controls for theme & quick portfolio access */}
      <div className="absolute left-6 top-5 z-20 flex items-center gap-2 sm:left-12">
        <button
          type="button"
          onClick={toggleDarkMode}
          aria-label="Toggle theme"
          className="opero-btn-secondary flex h-9 w-9 items-center justify-center rounded-[10px] cursor-pointer"
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => {
            signInDemo();
            addToast("Quick Demo Login", "Entered Opero workspace as Jordan Lee.");
          }}
          className="opero-btn-secondary flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-medium text-[var(--text-heading)] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#38C6D9]" />
          <span>Quick Demo Login</span>
        </button>
      </div>

      {/* Left Auth Form Column */}
      <div className="flex w-full flex-col justify-center px-6 py-20 sm:px-12 lg:w-1/2 lg:px-14 xl:px-24">
        <div className="mx-auto w-full max-w-[440px]">
          <div className="mb-6">
            <img
              src="/assets/brand/opero-logo-dark.svg"
              alt="Opero"
              className="h-12 w-12 dark:invert"
            />
          </div>

          {/* 1. SIGN IN */}
          {authMode === "signin" && (
            <motion.form
              onSubmit={handleLogin}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-5"
            >
              <div>
                <h1 className="text-[30px] xl:text-[32px] font-medium leading-[1.3] tracking-[-0.64px] text-[var(--text-heading)]">
                  Hi, Welcome
                </h1>
                <p className="mt-1.5 text-[15px] xl:text-[16px] text-[var(--text-secondary)]">
                  Please login to your account
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-[10px] bg-[var(--error-10)] px-3.5 py-2.5 text-[13px] text-[var(--error-text)]">
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-col gap-3">
                <div>
                  <label className="mb-1.5 block text-[14px] font-medium text-[var(--text-heading)]">
                    Email
                  </label>
                  <div className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 focus-within:border-[var(--text-heading)]">
                    <Mail className="h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrorMsg("");
                      }}
                      placeholder="Input your email"
                      className="w-full bg-transparent text-[15px] text-[var(--text-heading)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[14px] font-medium text-[var(--text-heading)]">
                    Password
                  </label>
                  <div className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 focus-within:border-[var(--text-heading)]">
                    <Lock className="h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMsg("");
                      }}
                      placeholder="Input your password"
                      className="w-full bg-transparent text-[15px] text-[var(--text-heading)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="text-[var(--text-secondary)] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[14px]">
                <label className="flex items-center gap-2 text-[var(--text-secondary)] cursor-pointer">
                  <OperoCheckbox checked={remember} onChange={() => setRemember((r) => !r)} />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    setAuthMode("forgot");
                  }}
                  className="text-[var(--text-secondary)] underline hover:text-[var(--text-heading)] cursor-pointer"
                >
                  Forgot password ?
                </button>
              </div>

              <button
                type="submit"
                className="opero-btn-primary h-12 w-full rounded-[10px] text-[15px] font-medium cursor-pointer"
              >
                Login
              </button>

              <div className="flex items-center gap-3 text-[13px] text-[var(--text-secondary)]">
                <div className="h-px flex-1 bg-[var(--border-default)]" />
                <span>Or login with</span>
                <div className="h-px flex-1 bg-[var(--border-default)]" />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    signInDemo();
                    addToast("Signed in with Google", "Welcome back to Opero.");
                  }}
                  className="opero-btn-secondary flex h-12 items-center justify-center gap-2.5 rounded-[10px] text-[14px] font-medium text-[var(--text-heading)] cursor-pointer"
                >
                  <img src="/assets/logos/google.svg" alt="Google" className="h-5 w-5" />
                  <span>Sign in with Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    signInDemo();
                    addToast("Signed in with Apple", "Welcome back to Opero.");
                  }}
                  className="opero-btn-secondary flex h-12 items-center justify-center gap-2.5 rounded-[10px] text-[14px] font-medium text-[var(--text-heading)] cursor-pointer"
                >
                  <img src="/assets/logos/apple.svg" alt="Apple" className="h-5 w-5 dark:invert" />
                  <span>Sign in with Apple</span>
                </button>
              </div>

              <p className="text-center text-[14px] text-[var(--text-secondary)]">
                Don’t have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    setAuthMode("signup");
                  }}
                  className="font-medium text-[var(--text-heading)] underline cursor-pointer"
                >
                  Register
                </button>
              </p>
            </motion.form>
          )}

          {/* 2. SIGN UP */}
          {authMode === "signup" && (
            <motion.form
              onSubmit={handleLogin}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-5"
            >
              <div>
                <h1 className="text-[30px] xl:text-[32px] font-medium tracking-[-0.64px] text-[var(--text-heading)]">
                  Create Account
                </h1>
                <p className="mt-1.5 text-[15px] xl:text-[16px] text-[var(--text-secondary)]">
                  Start automating workflows with Opero
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-[10px] bg-[var(--error-10)] px-3.5 py-2.5 text-[13px] text-[var(--error-text)]">
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-col gap-3">
                <div>
                  <label className="mb-1.5 block text-[14px] font-medium text-[var(--text-heading)]">
                    Full Name
                  </label>
                  <div className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                    <User className="h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Input your full name"
                      className="w-full bg-transparent text-[15px] text-[var(--text-heading)] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-[14px] font-medium text-[var(--text-heading)]">
                    Email
                  </label>
                  <div className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                    <Mail className="h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Input your email"
                      className="w-full bg-transparent text-[15px] text-[var(--text-heading)] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-[14px] font-medium text-[var(--text-heading)]">
                    Password
                  </label>
                  <div className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                    <Lock className="h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Input your password"
                      className="w-full bg-transparent text-[15px] text-[var(--text-heading)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="text-[var(--text-secondary)] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>
              <button
                type="submit"
                className="opero-btn-primary h-12 w-full rounded-[10px] text-[15px] font-medium cursor-pointer"
              >
                Register
              </button>
              <p className="text-center text-[14px] text-[var(--text-secondary)]">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setAuthMode("signin")}
                  className="font-medium text-[var(--text-heading)] underline cursor-pointer"
                >
                  Login
                </button>
              </p>
            </motion.form>
          )}

          {/* 3. FORGOT PASSWORD (EMAIL) */}
          {authMode === "forgot" && (
            <motion.form
              onSubmit={(e) => {
                e.preventDefault();
                setErrorMsg("");
                setAuthMode("reset");
              }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-5"
            >
              <div>
                <h1 className="text-[30px] xl:text-[32px] font-medium tracking-[-0.64px] text-[var(--text-heading)]">
                  Forgot Password
                </h1>
                <p className="mt-1.5 text-[15px] xl:text-[16px] text-[var(--text-secondary)]">
                  Enter your email to receive a 6-digit verification code
                </p>
              </div>
              <div>
                <label className="mb-1.5 block text-[14px] font-medium text-[var(--text-heading)]">
                  Email
                </label>
                <div className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                  <Mail className="h-5 w-5 text-[var(--text-secondary)]" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent text-[15px] text-[var(--text-heading)] focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="opero-btn-primary h-12 w-full rounded-[10px] text-[15px] font-medium cursor-pointer"
              >
                Send Code
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("signin")}
                className="flex items-center justify-center gap-2 text-[14px] text-[var(--text-heading)] hover:underline cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            </motion.form>
          )}

          {/* 4. RESET PASSWORD (6-DIGIT OTP matching forgot_reset.png) */}
          {authMode === "reset" && (
            <motion.form
              onSubmit={handleConfirmOtp}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-5"
            >
              <div>
                <h1 className="text-[30px] xl:text-[32px] font-medium tracking-[-0.64px] text-[var(--text-heading)]">
                  Reset Password
                </h1>
                <p className="mt-1.5 text-[15px] text-[var(--text-secondary)]">
                  We sent a code to <strong className="text-[var(--text-heading)]">{email}</strong>
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-[10px] bg-[var(--error-10)] px-3.5 py-2.5 text-[13px] text-[var(--error-text)]">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-6 gap-2.5">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    placeholder="-"
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className={`h-13 w-full rounded-[10px] border bg-[var(--bg-subtle)] text-center text-[18px] font-medium text-[var(--text-heading)] focus:outline-none ${
                      digit
                        ? "border-[var(--text-heading)]"
                        : "border-[var(--border-default)]"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-[12px] text-[var(--text-secondary)]">
                <span>Demo verification code: 175824</span>
                <button
                  type="button"
                  onClick={() => {
                    setOtp(["1", "7", "5", "8", "2", "4"]);
                    setErrorMsg("");
                  }}
                  className="font-medium text-[var(--text-heading)] underline cursor-pointer"
                >
                  Auto-fill code
                </button>
              </div>

              <button
                type="submit"
                className="opero-btn-primary h-12 w-full rounded-[10px] text-[15px] font-medium cursor-pointer"
              >
                Confirm
              </button>

              <button
                type="button"
                onClick={() => setAuthMode("forgot")}
                className="flex items-center justify-center gap-2 text-[14px] text-[var(--text-heading)] hover:underline cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            </motion.form>
          )}

          {/* 5. SET NEW PASSWORD (matching set_new_password.png) */}
          {(authMode === "new-password" || authMode === "success") && (
            <motion.form
              onSubmit={handleSaveNewPassword}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-5"
            >
              <div>
                <h1 className="text-[30px] xl:text-[32px] font-medium tracking-[-0.64px] text-[var(--text-heading)]">
                  Reset Password
                </h1>
                <p className="mt-1.5 text-[15px] text-[var(--text-secondary)]">
                  We sent a code to <strong className="text-[var(--text-heading)]">{email}</strong>
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-[10px] bg-[var(--error-10)] px-3.5 py-2.5 text-[13px] text-[var(--error-text)]">
                  {errorMsg}
                </div>
              )}

              <div className="flex flex-col gap-3">
                <div>
                  <label className="mb-1.5 block text-[14px] font-medium text-[var(--text-heading)]">
                    Password
                  </label>
                  <div className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                    <Lock className="h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Input your password"
                      className="w-full bg-transparent text-[15px] text-[var(--text-heading)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="text-[var(--text-secondary)] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[14px] font-medium text-[var(--text-heading)]">
                    Password Confirm
                  </label>
                  <div className="flex h-12 items-center gap-2.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3">
                    <Lock className="h-5 w-5 text-[var(--text-secondary)]" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Input your password"
                      className="w-full bg-transparent text-[15px] text-[var(--text-heading)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="opero-btn-primary h-12 w-full rounded-[10px] text-[15px] font-medium cursor-pointer"
              >
                Create new password
              </button>

              <button
                type="button"
                onClick={() => setAuthMode("reset")}
                className="flex items-center justify-center gap-2 text-[14px] text-[var(--text-heading)] hover:underline cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            </motion.form>
          )}
        </div>
      </div>

      {/* Right Preview Pane (Laptop & Desktop responsive with live Figma-style motion) */}
      <div className="relative hidden overflow-hidden p-4 lg:flex lg:w-1/2 lg:p-5">
        <div className="relative flex w-full flex-col justify-center overflow-hidden rounded-[20px] border border-[var(--border-default)] bg-gradient-to-br from-[#e7eaef] via-[#f6f8fa] to-[#dfe4ec] p-6 xl:p-8 dark:from-[#14151d] dark:via-[#0d0d12] dark:to-[#1a1b25]">
          {/* Ambient drifting bokeh behind the framed app preview */}
          <motion.img
            src="/assets/brand/bokeh-1.png"
            alt=""
            animate={{ x: [0, 18, 0], y: [0, -14, 0], scale: [1, 1.08, 1] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full object-cover opacity-35 blur-2xl"
          />
          <motion.img
            src="/assets/brand/bokeh-2.png"
            alt=""
            animate={{ x: [0, -16, 0], y: [0, 16, 0], scale: [1, 1.06, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-16 -left-12 h-72 w-72 rounded-full object-cover opacity-30 blur-2xl"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-[540px] xl:h-[640px] w-full overflow-hidden rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="w-[175px] xl:w-[210px] shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#131313] p-1.5 shadow-sm">
                  <img src="/assets/brand/opero-logo-white.svg" alt="" className="h-5 w-5" />
                </div>
                <span className="text-[18px] font-medium text-[var(--text-heading)]">Opero</span>
              </div>
              <div className="mt-5 space-y-2 text-[13px] text-[var(--text-secondary)]">
                <div className="rounded-lg px-3 py-2">Dashboard</div>
                <motion.div
                  animate={{ boxShadow: ["0 2px 8px rgba(0,0,0,0.12)", "0 6px 16px rgba(0,0,0,0.22)", "0 2px 8px rgba(0,0,0,0.12)"] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="opero-btn-primary rounded-lg px-3 py-2 font-medium"
                >
                  Automations
                </motion.div>
                <div className="rounded-lg px-3 py-2">Integrations</div>
                <div className="rounded-lg px-3 py-2">Log Activity</div>
              </div>
            </div>

            <div className="opero-dot-grid relative flex flex-1 flex-col items-center justify-center overflow-hidden p-6">
              <div className="mb-4 flex w-full items-center justify-between text-[15px] font-medium text-[var(--text-heading)]">
                <div className="flex items-center gap-2">
                  <span>Automations</span>
                  <span className="text-[12px] font-normal text-[var(--text-secondary)]">
                    Testing mode
                  </span>
                  <span className="relative inline-flex h-4 w-7 items-center rounded-full bg-[#38C6D9] px-0.5">
                    <motion.span
                      animate={{ x: [11, 11] }}
                      className="h-3 w-3 rounded-full bg-white shadow-sm"
                    />
                  </span>
                </div>
                <motion.span
                  animate={{ opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-10)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--success-text)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
                  Live · 142ms
                </motion.span>
              </div>

              {/* Animated Trigger Card */}
              <motion.div
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10 w-[224px] rounded-[12px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-md"
              >
                <p className="text-[13px] font-medium text-[var(--text-heading)]">
                  How are task being added to this project?
                </p>
                <div className="mt-3 space-y-2 text-[12px]">
                  <motion.div
                    animate={{
                      borderColor: previewStep === 0 ? "#38C6D9" : "transparent",
                      scale: previewStep === 0 ? 1.02 : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center justify-between rounded-md border bg-[var(--bg-muted)] px-3 py-1.5 text-[var(--text-heading)]"
                  >
                    <span>Manually</span>
                    <span>→</span>
                  </motion.div>
                  <motion.div
                    animate={{
                      borderColor: previewStep === 1 ? "#38C6D9" : "transparent",
                      scale: previewStep === 1 ? 1.02 : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    className="flex items-center justify-between rounded-md border bg-[var(--bg-muted)] px-3 py-1.5 text-[var(--text-heading)]"
                  >
                    <span>Use Template</span>
                    <span>→</span>
                  </motion.div>
                </div>
              </motion.div>

              {/* Animated SVG Signal Connector */}
              <svg width="24" height="44" viewBox="0 0 24 44" fill="none" className="my-0.5">
                <line x1="12" y1="0" x2="12" y2="44" stroke="var(--border-default)" strokeWidth="1.6" />
                <motion.line
                  x1="12"
                  y1="0"
                  x2="12"
                  y2="44"
                  stroke="#38C6D9"
                  strokeWidth="2.4"
                  strokeDasharray="8 16"
                  animate={{ strokeDashoffset: [24, 0] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
                />
              </svg>

              {/* Animated Completed Tasks Pill */}
              <motion.div
                animate={{
                  scale: previewStep === 2 ? [1, 1.05, 1] : 1,
                  boxShadow:
                    previewStep === 2
                      ? "0 0 0 6px rgba(54,197,162,0.18)"
                      : "0 2px 6px rgba(0,0,0,0.08)",
                }}
                transition={{ duration: 0.5 }}
                className="flex items-center gap-2 rounded-[10px] bg-[#36C5A2] px-4 py-2 text-[12px] font-medium text-white shadow-sm"
              >
                <span>✓</span>
                <span>7 Completed tasks</span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 6. PASSWORD UPDATED SUCCESSFULLY MODAL (matching set_new_password_success.png) */}
      <AnimatePresence>
        {authMode === "success" && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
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
                onClick={() => setAuthMode("signin")}
                className="absolute right-4 top-4 rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--success-10)] text-[var(--success)]">
                <CheckCircle2 className="h-7 w-7" />
              </div>

              <h3 className="text-[22px] font-medium leading-[1.3] text-[var(--text-heading)]">
                Password updated successfully
              </h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[var(--text-secondary)]">
                Your password has been successfully updated, please log in first
              </p>

              <button
                type="button"
                onClick={() => {
                  setAuthMode("signin");
                  addToast("Password Reset", "You can now log in with your new password.");
                }}
                className="opero-btn-primary mt-6 h-11 w-full rounded-[10px] text-[14px] font-medium cursor-pointer"
              >
                Login now
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
