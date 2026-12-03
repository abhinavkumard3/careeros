import React, { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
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
          : "Google sign-in popup could not complete. Please allow popups or use Local Browser Account."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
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
      setError(err instanceof Error ? err.message : "Could not create profile account.");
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
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      await recoverPasswordWithRecoveryCode({
        email,
        recoveryCode: recoveryCodeInput,
        newPassword: password,
      });
      setSuccessMsg("Password updated cleanly. You can now sign in with your new password.");
      setPanel("signin");
      setPassword("");
      setRecoveryCodeInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password recovery failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Clean single-row top bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 via-violet-600 to-cyan-500 flex items-center justify-center shrink-0 shadow-sm">
            <svg viewBox="0 0 64 64" className="w-5 h-5" fill="none" aria-hidden="true">
              <path
                d="M44.5 21.2C41.4 17.7 36.9 15.5 31.8 15.5C22.4 15.5 15 22.9 15 32C15 41.1 22.4 48.5 31.8 48.5C37 48.5 41.6 46.2 44.7 42.6"
                stroke="#FFFFFF"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </svg>
          </div>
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

              {/* Three Primary Actions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setPanel("register");
                  }}
                  className="text-left p-6 rounded-xl bg-blue-600 hover:bg-blue-500 hover:-translate-y-0.5 text-white transition-all flex flex-col justify-between gap-6 border border-blue-500"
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
                      Start with a blank slate, complete the 8-step personal onboarding, and build your real profile.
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
                      Resume your saved profile, marks, skill gaps, coding stats, and AI performance reports.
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
                      Preview CareerPilot AI with an isolated sample student. Never touches your real account data.
                    </p>
                  </div>
                </button>
              </div>

              {/* Honest Architecture & Privacy Notice */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="leading-relaxed">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Firebase Cloud Sync &amp; Privacy Isolation:
                  </span>{" "}
                  Sign in with Google via Firebase Authentication to sync your profile, academic marks, coding stats, and career plans securely in Cloud Firestore across sessions. Demo Mode runs in an isolated sandbox and never modifies real student data.
                </div>
              </div>
            </motion.div>
          )}

          {panel === "register" && (
            <form
              onSubmit={handleRegister}
              className="max-w-md mx-auto p-6 sm:p-8 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 space-y-5"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Create Your Student Account
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Your private profile starts completely blank before personal onboarding.
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleAuth}
                className="w-full py-2.5 px-4 rounded-lg bg-slate-950 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 disabled:opacity-60 text-xs font-semibold flex items-center justify-center gap-2 transition-opacity"
              >
                Continue with Google (Cloud Sync)
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink mx-3 text-[11px] text-slate-400">
                  or create local browser account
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
                  Password (minimum 8 characters) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                />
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
                  {loading ? "Creating..." : "Continue to Onboarding"}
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
                Because CareerPilot AI is running in Local Prototype Storage mode without cloud email delivery, keep this recovery code safe if you ever need to reset your password in this browser.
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
                I Saved My Code — Start 8-Step Onboarding
              </button>
            </div>
          )}

          {panel === "signin" && (
            <form
              onSubmit={handleSignIn}
              className="max-w-md mx-auto p-6 sm:p-8 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 space-y-5"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Sign In to Your Profile
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Resume your synced cloud workspace or local browser workspace.
                </p>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleAuth}
                className="w-full py-2.5 px-4 rounded-lg bg-slate-950 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 disabled:opacity-60 text-xs font-semibold flex items-center justify-center gap-2 transition-opacity"
              >
                Continue with Google (Cloud Sync)
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink mx-3 text-[11px] text-slate-400">
                  or sign in with local account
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
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
                />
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
                  Forgot password? Use recovery code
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
              className="max-w-md mx-auto p-6 sm:p-8 rounded-xl bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 space-y-5"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                  Password Recovery
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Enter your account email and the personal recovery code generated at registration.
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
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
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
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-mono-num text-slate-900 dark:text-slate-100"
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
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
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
