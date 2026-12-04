import React, { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserPlus,
} from "lucide-react";
import { ThemeMode } from "../types/career";
import {
  listLocalAccountEmails,
  recoverPasswordWithRecoveryCode,
  registerLocalStudentAccount,
  signInLocalStudentAccount,
} from "../services/authService";
import { BrandLogo } from "./ui/BrandLogo";
import { CareerOSSection } from "./CareerOSSection";

interface WelcomeScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onGoogleSignIn: () => Promise<void>;
  onAccountAuthenticated: (account: {
    id: string;
    email: string;
    fullName: string;
    isNewAccount: boolean;
  }) => void;
  onEnterDemoMode: () => void;
}

type AuthPanelMode = "landing" | "register" | "signin" | "recover" | "recovery-code";

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  theme,
  onToggleTheme,
  onGoogleSignIn,
  onAccountAuthenticated,
  onEnterDemoMode,
}) => {
  const [panel, setPanel] = useState<AuthPanelMode>("landing");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [recoveryCodeInput, setRecoveryCodeInput] = useState("");
  const [issuedRecoveryCode, setIssuedRecoveryCode] = useState("");
  const [pendingAccount, setPendingAccount] = useState<{
    id: string;
    email: string;
    fullName: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const savedEmails = listLocalAccountEmails();

  const handleGoogleAuth = async () => {
    setError(null);
    setLoading(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google sign-in popup could not complete. Please allow popups or use local student accounts."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    try {
      const result = await registerLocalStudentAccount({ fullName, email, password });
      setPendingAccount({
        id: result.account.id,
        email: result.account.email,
        fullName: result.account.fullName,
      });
      setIssuedRecoveryCode(result.recoveryCode);
      setPanel("recovery-code");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create student account.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const account = await signInLocalStudentAccount({ email, password });
      onAccountAuthenticated({
        id: account.id,
        email: account.email,
        fullName: account.fullName,
        isNewAccount: false,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed. Check email and password.");
    } finally {
      setLoading(false);
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (password !== confirmPassword && confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await recoverPasswordWithRecoveryCode({
        email,
        recoveryCode: recoveryCodeInput,
        newPassword: password,
      });
      setSuccessMsg("Password updated successfully. You can now sign in.");
      setPanel("signin");
      setPassword("");
      setConfirmPassword("");
      setRecoveryCodeInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password recovery failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <BrandLogo size="md" />
          <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap">
            CareerPilot AI
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              Light Mode
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              Dark Mode
            </>
          )}
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-4xl">
          {panel === "landing" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              <div className="max-w-3xl space-y-4">
                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 dark:text-white headline-balance leading-[1.15]">
                  Welcome to CareerPilot AI.
                  <br />
                  Your personal career journey starts here.
                </h1>
                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Understand your strengths, discover your potential, track your performance and build a career path designed around YOU.
                </p>
              </div>

              {/* Three Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setPanel("register");
                  }}
                  className="text-left p-6 rounded-xl bg-blue-600 hover:bg-blue-500 hover:-translate-y-0.5 text-white transition-all flex flex-col justify-between gap-6 border border-blue-500 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center">
                    <UserPlus className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-display text-lg font-semibold flex items-center justify-between gap-2">
                      Create My Profile
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </div>
                    <p className="text-xs text-blue-100 mt-1.5 leading-relaxed">
                      Register your multi-user student account, complete the 9-step onboarding, and build your personalized workspace.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    if (savedEmails.length > 0 && !email) {
                      setEmail(savedEmails[0]);
                    }
                    setPanel("signin");
                  }}
                  className="text-left p-6 rounded-xl bg-white dark:bg-[#0D1424] hover:border-blue-500/60 border border-slate-200 dark:border-slate-800 transition-colors flex flex-col justify-between gap-6"
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-blue-600 dark:text-cyan-300">
                    <LogIn className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center justify-between gap-2">
                      Sign In
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      Log in securely with your credentials or Google account to restore your individual student profile.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onEnterDemoMode}
                  className="text-left p-6 rounded-xl bg-white dark:bg-[#0D1424] hover:border-violet-500/60 border border-slate-200 dark:border-slate-800 transition-colors flex flex-col justify-between gap-6"
                >
                  <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-300">
                    <Sparkles className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center justify-between gap-2">
                      Explore Demo Mode
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      Preview CareerPilot AI with sample 1st-year BTech CSE data in an isolated sandbox.
                    </p>
                  </div>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="leading-relaxed">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Strict Multi-User Data Isolation:
                  </span>{" "}
                  Every registered student account has a completely separate profile associated with their unique UID. One student&apos;s information is never visible to another student.
                </div>
              </div>

              <CareerOSSection compact />
            </motion.div>
          )}

          {panel === "register" && (
            <form
              onSubmit={handleRegister}
              className="max-w-md mx-auto p-6 sm:p-8 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Create Your Student Account
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Register with your email and password or continue with Google.
                </p>
              </div>

              {/* Continue with Google Button with official Google G logo */}
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleAuth}
                className="w-full py-2.5 px-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-slate-900 dark:text-white disabled:opacity-60 text-xs font-semibold flex items-center justify-center gap-2.5 transition-all shadow-xs"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.15 21.32 7.23 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.24c-.25-.72-.39-1.49-.39-2.24s.14-1.52.39-2.24V6.61H1.18C.43 8.13 0 9.87 0 12s.43 3.87 1.18 5.39l4.09-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.15 2.68 1.18 6.61l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                Continue with Google
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink mx-3 text-[11px] text-slate-400">
                  or register with email
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              {error && (
                <div role="alert" className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your real name"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Password (min 8 characters) *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Confirm Password *
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setPanel("signin")}
                  className="text-blue-600 dark:text-cyan-400 hover:underline"
                >
                  Already have an account? Sign In
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPanel("landing")}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white inline-flex items-center gap-2"
                >
                  {loading ? "Creating..." : "Create Account & Start Onboarding"}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          {panel === "recovery-code" && pendingAccount && (
            <div className="max-w-md mx-auto p-6 sm:p-8 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 space-y-5">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-amber-500" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                  Save Your Personal Recovery Code
                </h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Keep this personal recovery code safe in case you ever need to reset your password.
              </p>
              <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-center font-mono-num text-base font-bold tracking-wider text-slate-900 dark:text-cyan-300 select-all">
                {issuedRecoveryCode}
              </div>
              <button
                type="button"
                onClick={() =>
                  onAccountAuthenticated({
                    id: pendingAccount.id,
                    email: pendingAccount.email,
                    fullName: pendingAccount.fullName,
                    isNewAccount: true,
                  })
                }
                className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
              >
                I Saved My Code — Start 9-Step Onboarding
              </button>
            </div>
          )}

          {panel === "signin" && (
            <form
              onSubmit={handleSignIn}
              className="max-w-md mx-auto p-6 sm:p-8 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Sign In to Your Profile
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Access your individual student profile and workspace.
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleAuth}
                className="w-full py-2.5 px-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-slate-900 dark:text-white disabled:opacity-60 text-xs font-semibold flex items-center justify-center gap-2.5 transition-all shadow-xs"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.15 21.32 7.23 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.24c-.25-.72-.39-1.49-.39-2.24s.14-1.52.39-2.24V6.61H1.18C.43 8.13 0 9.87 0 12s.43 3.87 1.18 5.39l4.09-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.15 2.68 1.18 6.61l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                Continue with Google
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink mx-3 text-[11px] text-slate-400">
                  or sign in with email
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              {error && (
                <div role="alert" className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
                  {error}
                </div>
              )}
              {successMsg && (
                <div role="status" className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/40 text-xs text-emerald-700 dark:text-emerald-200">
                  {successMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setPassword("");
                    setPanel("recover");
                  }}
                  className="text-blue-600 dark:text-cyan-400 hover:underline font-medium"
                >
                  Forgot password?
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setPanel("register");
                  }}
                  className="text-slate-600 dark:text-slate-400 hover:underline"
                >
                  Create account
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPanel("landing")}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white"
                >
                  {loading ? "Verifying..." : "Sign In"}
                </button>
              </div>
            </form>
          )}

          {panel === "recover" && (
            <form
              onSubmit={handleRecover}
              className="max-w-md mx-auto p-6 sm:p-8 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Password Recovery
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Enter your account email and your personal recovery code.
                </p>
              </div>

              {error && (
                <div role="alert" className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Account Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Recovery Code
                </label>
                <input
                  type="text"
                  required
                  value={recoveryCodeInput}
                  onChange={(e) => setRecoveryCodeInput(e.target.value)}
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-sm font-mono-num text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPanel("signin")}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Back to Sign In
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
                >
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};
